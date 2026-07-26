import {
  deriveKeyPair,
  generateMnemonicPair,
  validateMnemonicPhrase,
  signWithBothKeys,
  signGatewayTransaction,
  signLegacyTransferMessage,
  verifySignature,
} from './crypto/platarium-crypto.js';

function bufToB64(buf) {
  let s = '';
  for (const b of buf) s += String.fromCharCode(b);
  return btoa(s);
}

function b64ToBuf(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveKeyFromPassword(password, salt) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey'],
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 210_000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

async function encryptJson(obj, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKeyFromPassword(password, salt);
  const pt = new TextEncoder().encode(JSON.stringify(obj));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, pt);
  return {
    salt: bufToB64(salt),
    iv: bufToB64(iv),
    data: bufToB64(new Uint8Array(ct)),
  };
}

async function decryptJson(blob, password) {
  const salt = b64ToBuf(blob.salt);
  const iv = b64ToBuf(blob.iv);
  const data = b64ToBuf(blob.data);
  const key = await deriveKeyFromPassword(password, salt);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
  return JSON.parse(new TextDecoder().decode(pt));
}

let sessionPassword = null;
/** @type {Map<string, { mnemonic: string, alphanumeric: string }>} */
const unlockedVault = new Map();

/** Pending messenger / web origin confirmation (maps auth id → Promise handlers). */
/** @type {Map<string, { resolve: (v: unknown) => void, reject: (e: Error) => void, timer: ReturnType<typeof setTimeout> }>} */
const pendingMessengerSiteAuth = new Map();

const SITE_AUTH_TIMEOUT_MS = 5 * 60 * 1000;

async function loadState() {
  const { wallets = [], settings = {} } = await chrome.storage.local.get([
    'wallets',
    'settings',
  ]);
  return { wallets, settings };
}

async function saveWallets(wallets) {
  await chrome.storage.local.set({ wallets });
  await registerSidePanelBehavior();
}

async function hasSavedWallets() {
  const { wallets = [] } = await chrome.storage.local.get('wallets');
  return Array.isArray(wallets) && wallets.length > 0;
}

async function getSettings() {
  const { settings = {} } = await chrome.storage.local.get('settings');
  return settings;
}

async function setRpcUrl(url) {
  const s = await getSettings();
  s.rpcBaseUrl = url;
  await chrome.storage.local.set({ settings: s });
}

const VALID_LOCALES = ['en', 'uk', 'ru', 'de', 'pl'];

async function setLocale(locale) {
  const s = await getSettings();
  s.locale = VALID_LOCALES.includes(locale) ? locale : 'en';
  await chrome.storage.local.set({ settings: s });
  return s.locale;
}

function requireUnlock() {
  if (!sessionPassword) throw new Error('Wallet locked - enter password');
}

function sameSeed(a, b) {
  return a.mnemonic === b.mnemonic && a.alphanumeric === b.alphanumeric;
}

function secretsForWallet(walletId) {
  const sec = unlockedVault.get(walletId);
  if (!sec) throw new Error('Wallet locked - enter password');
  return sec;
}

async function nextSeedIndexForSource(wallets, sourceWalletId) {
  const source = wallets.find((w) => w.id === sourceWalletId);
  if (!source) throw new Error('No source wallet');
  const sourceSec = secretsForWallet(sourceWalletId);
  let maxIdx = -1;
  for (const w of wallets) {
    const sec = unlockedVault.get(w.id);
    if (!sec || !sameSeed(sec, sourceSec)) continue;
    const idx =
      typeof w.seedIndex === 'number'
        ? w.seedIndex
        : typeof sec.seedIndex === 'number'
          ? sec.seedIndex
          : 0;
    maxIdx = Math.max(maxIdx, idx);
  }
  return maxIdx + 1;
}

async function unlockAll(password) {
  const { wallets } = await loadState();
  unlockedVault.clear();
  sessionPassword = password;
  if (wallets.length === 0) return;
  for (const w of wallets) {
    if (!w.vault) continue;
    try {
      const secrets = await decryptJson(w.vault, password);
      unlockedVault.set(w.id, {
        mnemonic: secrets.mnemonic,
        alphanumeric: secrets.alphanumeric,
        seedIndex: secrets.seedIndex ?? 0,
      });
    } catch {
      sessionPassword = null;
      unlockedVault.clear();
      throw new Error('Wrong password');
    }
  }
}

function lock() {
  sessionPassword = null;
  unlockedVault.clear();
}

function defaultRpc() {
  return 'https://rpc-melancholy-testnet.platarium.network';
}

function onboardingPageUrl(hash = '#/onboarding') {
  const h = hash.startsWith('#') ? hash : `#${hash}`;
  return chrome.runtime.getURL(`home.html${h}`);
}

/** Open or focus the full-page onboarding tab (Trust Wallet–style home.html#/onboarding). */
async function openOnboardingTab(hash = '#/onboarding', sender = null) {
  if (await hasSavedWallets()) {
    return openWalletSidePanel(sender ?? {}, {});
  }

  const url = onboardingPageUrl(hash);
  const pattern = chrome.runtime.getURL('home.html*');
  const tabs = await chrome.tabs.query({ url: pattern });
  if (tabs.length > 0) {
    const tab = tabs[0];
    await chrome.tabs.update(tab.id, { url, active: true });
    if (tab.windowId != null) {
      await chrome.windows.update(tab.windowId, { focused: true }).catch(() => {});
    }
    return { opened: true, tabId: tab.id, reused: true, kind: 'onboarding' };
  }
  const tab = await chrome.tabs.create({ url, active: true });
  return { opened: true, tabId: tab.id, reused: false, kind: 'onboarding' };
}

/**
 * Opens Platarium Multi Pass in the Chrome Side Panel for the tab that sent the message.
 * Called from the messenger / dApp page so the user does not have to find the toolbar icon first.
 */
async function openWalletSidePanel(sender, params = {}) {
  if (typeof chrome.sidePanel?.open !== 'function') {
    return { opened: false, reason: 'side_panel_unavailable' };
  }

  let tabId = params.tabId ?? sender?.tab?.id;
  let windowId = params.windowId ?? sender?.tab?.windowId;
  const extPrefix = chrome.runtime.getURL('');
  const senderUrl = sender?.tab?.url || sender?.url || '';
  const fromExtensionPage = senderUrl.startsWith(extPrefix);

  if ((tabId == null || windowId == null) && !sender?.tab) {
    try {
      const [activeTab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      if (activeTab) {
        tabId ??= activeTab.id;
        windowId ??= activeTab.windowId;
      }
    } catch {
      /* ignore */
    }
  }

  if (windowId == null && tabId != null) {
    try {
      const tab = await chrome.tabs.get(tabId);
      windowId = tab.windowId;
    } catch {
      /* ignore */
    }
  }

  if (tabId != null) {
    try {
      await chrome.sidePanel.setOptions({
        tabId,
        path: 'popup/popup.html',
        enabled: true,
      });
    } catch {
      /* ignore */
    }
  }

  /** windowId is more reliable than tabId for extension pages (home.html after onboarding). */
  const attempts = [];
  if (fromExtensionPage && windowId != null) attempts.push({ windowId });
  if (windowId != null) attempts.push({ windowId });
  if (tabId != null) attempts.push({ tabId });

  const seen = new Set();
  for (const opts of attempts) {
    const key = 'windowId' in opts ? `w:${opts.windowId}` : `t:${opts.tabId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    try {
      await chrome.sidePanel.open(opts);
      return { opened: true, kind: 'wallet' };
    } catch {
      /* try next */
    }
  }

  return { opened: false, reason: 'open_failed' };
}

function rejectPendingSiteAuth(id, err) {
  const entry = pendingMessengerSiteAuth.get(id);
  if (!entry) return;
  clearTimeout(entry.timer);
  pendingMessengerSiteAuth.delete(id);
  entry.reject(err);
}

function resolvePendingSiteAuth(id, value) {
  const entry = pendingMessengerSiteAuth.get(id);
  if (!entry) return;
  clearTimeout(entry.timer);
  pendingMessengerSiteAuth.delete(id);
  entry.resolve(value);
}

const NOTIFICATION_ICON = chrome.runtime.getURL('assets/platarium-wallet-logo.png');

/** Wake open side-panel / popup UI so the auth dialog can show while wallet stays unlocked. */
function notifySiteAuthUi() {
  try {
    chrome.runtime.sendMessage({ type: 'platarium_site_auth_pending' }).catch(() => {});
  } catch {
    /* ignore */
  }
}

/** OS toast so the user notices site authorization even when the side panel is behind other windows. */
async function notifySiteAuthRequested(hostname) {
  try {
    if (!chrome.notifications?.create) return;
    const site = hostname && String(hostname).trim() ? String(hostname).trim() : 'this site';
    await chrome.notifications.create(`platarium-site-auth-${crypto.randomUUID()}`, {
      type: 'basic',
      iconUrl: NOTIFICATION_ICON,
      title: 'Platarium Multi Pass',
      message: `Site access requested: ${site}. Open the wallet panel to approve or decline.`,
      priority: 2,
    });
  } catch (e) {
    console.warn('notifySiteAuthRequested', e);
  }
}

async function notifySiteAuthBusy() {
  try {
    if (!chrome.notifications?.create) return;
    await chrome.notifications.create(`platarium-site-auth-busy-${crypto.randomUUID()}`, {
      type: 'basic',
      iconUrl: NOTIFICATION_ICON,
      title: 'Platarium Multi Pass',
      message:
        'Another site is already waiting for approval. Open the wallet panel, finish or decline it, then try again.',
      priority: 2,
    });
  } catch (e) {
    console.warn('notifySiteAuthBusy', e);
  }
}

async function handleApi(payload, sender) {
  const { method, params = {} } = payload;

  switch (method) {
    case 'openWalletPanel':
      return openWalletSidePanel(sender, params);
    case 'openOnboarding':
      return openOnboardingTab(params.hash || '#/onboarding', sender);
    case 'authorizeMessengerSite': {
      const origin = params.origin;
      if (!origin || typeof origin !== 'string') {
        throw new Error('origin required');
      }
      let parsed;
      try {
        parsed = new URL(origin);
      } catch {
        throw new Error('Invalid origin');
      }
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        throw new Error('Invalid origin');
      }
      const { messengerSiteAuthPrompt: storedPrompt } =
        await chrome.storage.session.get('messengerSiteAuthPrompt');

      // Orphan session prompt (e.g. service worker restarted) - clear so a new auth can start.
      if (pendingMessengerSiteAuth.size === 0 && storedPrompt?.id) {
        await chrome.storage.session.remove('messengerSiteAuthPrompt').catch(() => {});
      }

      if (pendingMessengerSiteAuth.size > 0) {
        if (!storedPrompt?.id) {
          for (const id of [...pendingMessengerSiteAuth.keys()]) {
            rejectPendingSiteAuth(
              id,
              new Error('Site authorization reset (wallet restarted)'),
            );
          }
        } else if (storedPrompt.origin === origin) {
          // Same site clicked "Continue" again - replace the stuck in-flight request.
          rejectPendingSiteAuth(storedPrompt.id, new Error('Site authorization restarted'));
          await chrome.storage.session.remove('messengerSiteAuthPrompt').catch(() => {});
        } else {
          void notifySiteAuthBusy();
          throw new Error('Another site authorization is already in progress');
        }
      }
      const id = crypto.randomUUID();
      const hostname = parsed.hostname;
      await chrome.storage.session.set({
        messengerSiteAuthPrompt: { id, origin, hostname },
      });
      notifySiteAuthUi();
      await openWalletSidePanel(sender, params);
      void notifySiteAuthRequested(hostname);
      return await new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          const entry = pendingMessengerSiteAuth.get(id);
          if (!entry) return;
          pendingMessengerSiteAuth.delete(id);
          chrome.storage.session.remove('messengerSiteAuthPrompt').catch(() => {});
          entry.reject(new Error('Site authorization timed out'));
        }, SITE_AUTH_TIMEOUT_MS);
        pendingMessengerSiteAuth.set(id, { resolve, reject, timer });
      });
    }
    case 'respondMessengerSiteAuth': {
      const { id, approved } = params;
      if (!id || typeof id !== 'string') throw new Error('id required');
      const entry = pendingMessengerSiteAuth.get(id);
      if (!entry) throw new Error('No pending site authorization');
      await chrome.storage.session.remove('messengerSiteAuthPrompt').catch(() => {});
      if (approved) {
        resolvePendingSiteAuth(id, { approved: true });
      } else {
        rejectPendingSiteAuth(id, new Error('Site authorization denied'));
      }
      return { ok: true };
    }
    case 'getSettings':
      return getSettings();
    case 'setRpcUrl':
      await setRpcUrl(params.rpcBaseUrl);
      return { ok: true };
    case 'setLocale':
      return { locale: await setLocale(params.locale) };
    case 'lock':
      lock();
      return { ok: true };
    case 'unlock':
      await unlockAll(params.password);
      return { ok: true, walletCount: unlockedVault.size };
    case 'isUnlocked':
      return { unlocked: !!sessionPassword };
    case 'listWallets': {
      const { wallets } = await loadState();
      return wallets.map((w) => ({
        id: w.id,
        name: w.name,
        address: w.address,
        createdAt: w.createdAt,
        seedIndex: typeof w.seedIndex === 'number' ? w.seedIndex : undefined,
      }));
    }
    case 'getNextSeedIndex': {
      requireUnlock();
      const { wallets } = await loadState();
      if (!wallets.length) return { seedIndex: 0 };
      const sourceWalletId = params.sourceWalletId || wallets[0].id;
      const seedIndex = await nextSeedIndexForSource(wallets, sourceWalletId);
      return { seedIndex };
    }
    case 'createWallet': {
      requireUnlock();
      const { name, seedIndex = 0 } = params;
      const pair = generateMnemonicPair();
      const keys = deriveKeyPair(pair.mnemonic, pair.alphanumeric, seedIndex);
      const id = crypto.randomUUID();
      const vault = await encryptJson(
        {
          mnemonic: pair.mnemonic,
          alphanumeric: pair.alphanumeric,
          seedIndex,
        },
        sessionPassword,
      );
      const entry = {
        id,
        name,
        address: keys.publicKey,
        createdAt: new Date().toISOString(),
        seedIndex,
        vault,
      };
      const { wallets } = await loadState();
      wallets.push(entry);
      await saveWallets(wallets);
      unlockedVault.set(id, {
        mnemonic: pair.mnemonic,
        alphanumeric: pair.alphanumeric,
        seedIndex,
      });
      return {
        wallet: {
          id,
          name,
          address: keys.publicKey,
          mnemonic: pair.mnemonic,
          alphanumeric: pair.alphanumeric,
          derivationPath: keys.derivationPaths.mainPath,
        },
      };
    }
    case 'addAccount': {
      requireUnlock();
      const { name, seedIndex, sourceWalletId } = params;
      const { wallets } = await loadState();
      if (!wallets.length) throw new Error('No existing wallet');
      const sourceId = sourceWalletId || wallets[0].id;
      const sourceSec = secretsForWallet(sourceId);
      const index =
        typeof seedIndex === 'number' && Number.isFinite(seedIndex)
          ? seedIndex
          : await nextSeedIndexForSource(wallets, sourceId);
      const keys = deriveKeyPair(sourceSec.mnemonic, sourceSec.alphanumeric, index);
      if (wallets.some((w) => w.address === keys.publicKey)) {
        throw new Error('Account already exists at this index');
      }
      const id = crypto.randomUUID();
      const vault = await encryptJson(
        {
          mnemonic: sourceSec.mnemonic,
          alphanumeric: sourceSec.alphanumeric,
          seedIndex: index,
        },
        sessionPassword,
      );
      const entry = {
        id,
        name,
        address: keys.publicKey,
        createdAt: new Date().toISOString(),
        seedIndex: index,
        vault,
      };
      wallets.push(entry);
      await saveWallets(wallets);
      unlockedVault.set(id, {
        mnemonic: sourceSec.mnemonic,
        alphanumeric: sourceSec.alphanumeric,
        seedIndex: index,
      });
      return {
        wallet: {
          id,
          name,
          address: keys.publicKey,
          derivationPath: keys.derivationPaths.mainPath,
        },
      };
    }
    case 'restoreWallet': {
      requireUnlock();
      const { name, mnemonic, alphanumeric, seedIndex = 0 } = params;
      if (!validateMnemonicPhrase(mnemonic)) {
        throw new Error('Invalid mnemonic');
      }
      const keys = deriveKeyPair(mnemonic, alphanumeric, seedIndex);
      const id = crypto.randomUUID();
      const vault = await encryptJson(
        { mnemonic, alphanumeric, seedIndex },
        sessionPassword,
      );
      const entry = {
        id,
        name,
        address: keys.publicKey,
        createdAt: new Date().toISOString(),
        seedIndex,
        vault,
      };
      const { wallets } = await loadState();
      wallets.push(entry);
      await saveWallets(wallets);
      unlockedVault.set(id, { mnemonic, alphanumeric, seedIndex });
      return {
        wallet: {
          id,
          name,
          address: keys.publicKey,
          derivationPath: keys.derivationPaths.mainPath,
        },
      };
    }
    case 'deleteWallet': {
      const { id } = params;
      const { wallets } = await loadState();
      await saveWallets(wallets.filter((w) => w.id !== id));
      unlockedVault.delete(id);
      return { ok: true };
    }
    case 'signCanonicalMessage': {
      requireUnlock();
      const { walletId, message } = params;
      const sec = unlockedVault.get(walletId);
      if (!sec) throw new Error('Wallet not unlocked');
      return signWithBothKeys(message, sec.mnemonic, sec.alphanumeric);
    }
    case 'signGatewayTx': {
      requireUnlock();
      const { walletId, tx } = params;
      const sec = unlockedVault.get(walletId);
      if (!sec) throw new Error('Wallet not unlocked');
      return signGatewayTransaction(tx, sec.mnemonic, sec.alphanumeric);
    }
    case 'signLegacyTransfer': {
      requireUnlock();
      const { walletId, tx } = params;
      const sec = unlockedVault.get(walletId);
      if (!sec) throw new Error('Wallet not unlocked');
      return signLegacyTransferMessage(tx, sec.mnemonic, sec.alphanumeric);
    }
    case 'verifySignature': {
      const { message, signature, pubkey } = params;
      return {
        valid: verifySignature(
          message,
          signature.replace(/^0x/, ''),
          pubkey,
        ),
      };
    }
    case 'getWalletSecrets':
    case 'getWalletSecretsForMessenger': {
      requireUnlock();
      const { walletId } = params;
      const sec = unlockedVault.get(walletId);
      if (!sec) throw new Error('Wallet not unlocked');
      return {
        mnemonic: sec.mnemonic,
        alphanumeric: sec.alphanumeric,
        seedIndex: sec.seedIndex ?? 0,
      };
    }
    case 'rpc': {
      const settings = await getSettings();
      const base = params.baseUrl || settings.rpcBaseUrl || defaultRpc();
      const path = params.path;
      const init = {
        method: params.method || 'GET',
        headers: { 'Content-Type': 'application/json', ...params.headers },
      };
      if (params.body !== undefined) init.body = JSON.stringify(params.body);
      const res = await fetch(`${base.replace(/\/$/, '')}${path}`, init);
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
      if (!res.ok) {
        throw new Error(typeof data === 'string' ? data : JSON.stringify(data));
      }
      return data;
    }
    default:
      throw new Error(`Unknown method: ${method}`);
  }
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === 'platarium_api') {
    handleApi(msg.payload, sender)
      .then((r) => sendResponse({ ok: true, result: r }))
      .catch((e) =>
        sendResponse({ ok: false, error: e.message || String(e) }),
      );
    return true;
  }
  return undefined;
});

chrome.runtime.onInstalled.addListener(async (details) => {
  const s = await getSettings();
  if (!s.rpcBaseUrl) {
    s.rpcBaseUrl = defaultRpc();
    await chrome.storage.local.set({ settings: s });
  }
  await registerSidePanelBehavior();
  if (details.reason === 'install') {
    const { wallets = [] } = await chrome.storage.local.get('wallets');
    if (wallets.length === 0) {
      await openOnboardingTab('#/onboarding');
    }
  }
});

/**
 * Side Panel API - https://developer.chrome.com/docs/extensions/reference/api/sidePanel
 * - When wallets exist: openPanelOnActionClick=true so the toolbar icon always opens the panel
 *   (programmatic sidePanel.open from the service worker is unreliable without a page gesture).
 * - When no wallets: openPanelOnActionClick=false; action.onClicked opens full-page onboarding.
 */
async function registerSidePanelBehavior() {
  const hasWallets = await hasSavedWallets();

  try {
    await chrome.action.setPopup({ popup: '' });
  } catch {
    /* ignore */
  }

  try {
    await chrome.sidePanel.setOptions({
      path: 'popup/popup.html',
      enabled: true,
    });
  } catch {
    /* ignore */
  }

  const canProgrammaticOpen = typeof chrome.sidePanel?.open === 'function';

  try {
    if (canProgrammaticOpen) {
      await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: hasWallets });
    } else {
      await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
    }
  } catch {
    /* Chrome 114+ */
  }
}

chrome.runtime.onStartup.addListener(() => registerSidePanelBehavior());
registerSidePanelBehavior();

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.wallets) {
    void registerSidePanelBehavior();
  }
});

if (!globalThis.__platariumSidePanelActionHook) {
  globalThis.__platariumSidePanelActionHook = true;
  chrome.action.onClicked.addListener(async (tab) => {
    if (await hasSavedWallets()) {
      const result = await openWalletSidePanel(
        { tab },
        { windowId: tab?.windowId, tabId: tab?.id },
      );
      if (!result?.opened) {
        try {
          await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
          if (tab?.windowId != null) {
            await chrome.sidePanel.open({ windowId: tab.windowId });
          } else if (tab?.id != null) {
            await chrome.sidePanel.open({ tabId: tab.id });
          }
        } catch {
          /* panel may still open on the next toolbar click */
        }
      }
      return;
    }
    await openOnboardingTab('#/onboarding', { tab });
  });
}
