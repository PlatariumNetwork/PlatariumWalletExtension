import { createWalletCore, defaultRpc } from './wallet-core.js';
import { createChromeStorage } from './storage/chrome-storage.js';
import { armIncomingWatch } from './background/incoming-alarm.js';

/** Pending messenger / web origin confirmation (maps auth id → Promise handlers). */
/** @type {Map<string, { resolve: (v: unknown) => void, reject: (e: Error) => void, timer: ReturnType<typeof setTimeout>, origin: string, senderOrigin?: string }>} */
const pendingMessengerSiteAuth = new Map();
/** Origin → wallet the user just approved for messenger sign-in. */
/** @type {Map<string, { walletId: string, until: number }>} */
const messengerSecretGrants = new Map();

const SITE_AUTH_TIMEOUT_MS = 5 * 60 * 1000;
const MESSENGER_SECRET_GRANT_MS = 2 * 60 * 1000;

function senderPageOrigin(sender) {
  const raw = sender?.url || sender?.origin || '';
  try {
    return new URL(raw).origin;
  } catch {
    return '';
  }
}

async function rememberMessengerGrant(origin, walletId) {
  if (!origin || !walletId) return;
  const row = { walletId, until: Date.now() + MESSENGER_SECRET_GRANT_MS };
  messengerSecretGrants.set(origin, row);
  const stored = await chrome.storage.session.get('messengerSecretGrants');
  const prev =
    stored?.messengerSecretGrants && typeof stored.messengerSecretGrants === 'object'
      ? stored.messengerSecretGrants
      : {};
  await chrome.storage.session.set({
    messengerSecretGrants: { ...prev, [origin]: row },
  });
}

async function readMessengerGrant(origin) {
  if (!origin) return null;
  const mem = messengerSecretGrants.get(origin);
  if (mem && mem.until >= Date.now()) return mem;
  const stored = await chrome.storage.session.get('messengerSecretGrants');
  const row = stored?.messengerSecretGrants?.[origin];
  if (!row || typeof row.walletId !== 'string' || row.until < Date.now()) return null;
  messengerSecretGrants.set(origin, row);
  return row;
}

const storage = createChromeStorage({
  onWalletsChanged: () => registerSidePanelBehavior(),
});

const core = createWalletCore(storage);
const SESSION_PASSWORD_KEY = 'platariumSessionPassword';

async function rememberSessionPassword(password) {
  if (!password) return;
  await chrome.storage.session.set({ [SESSION_PASSWORD_KEY]: password });
}

async function clearSessionPassword() {
  await chrome.storage.session.remove(SESSION_PASSWORD_KEY);
}

async function restoreSessionPassword() {
  if (core.isUnlocked()) return;
  await reloadUnlockedVault();
}

/** Re-decrypt wallets from the session PIN. Use when the memory vault was dropped. */
async function reloadUnlockedVault() {
  const stored = await chrome.storage.session.get(SESSION_PASSWORD_KEY);
  const password = stored?.[SESSION_PASSWORD_KEY];
  if (!password) return false;
  try {
    await core.handleApi({ method: 'unlock', params: { password } });
    return true;
  } catch {
    await clearSessionPassword();
    return false;
  }
}

async function readApprovedWalletSecrets(walletId) {
  const read = () =>
    core.handleApi({
      method: 'getWalletSecretsForMessenger',
      params: { walletId },
    });
  try {
    return await read();
  } catch (e) {
    const msg = e?.message || String(e);
    if (!msg.includes('not unlocked') && !msg.includes('locked')) throw e;
    const reloaded = await reloadUnlockedVault();
    if (!reloaded) throw e;
    return read();
  }
}

/** Invoke sidePanel.open before any await so the click that started this message still counts. */
function openWalletPanelNow(sender, params = {}) {
  if (typeof chrome.sidePanel?.open !== 'function') return;
  const tabId = params.tabId ?? sender?.tab?.id;
  const windowId = params.windowId ?? sender?.tab?.windowId;
  const tryOpen = (opts) => {
    try {
      const pending = chrome.sidePanel.open(opts);
      if (pending && typeof pending.catch === 'function') pending.catch(() => {});
    } catch {
      /* gesture or panel state */
    }
  };
  if (windowId != null) tryOpen({ windowId });
  else if (tabId != null) tryOpen({ tabId });
}

async function hasSavedWallets() {
  const { wallets = [] } = await storage.getState();
  return Array.isArray(wallets) && wallets.length > 0;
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

  if (method === 'lock') {
    await clearSessionPassword();
  } else if (method === 'unlock') {
    const result = await core.handleApi(payload);
    if (params.password) await rememberSessionPassword(params.password);
    return result;
  } else {
    await restoreSessionPassword();
  }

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
        pendingMessengerSiteAuth.set(id, {
          resolve,
          reject,
          timer,
          origin: parsed.origin,
          senderOrigin: senderPageOrigin(sender),
        });
      });
    }
    case 'respondMessengerSiteAuth': {
      const { id, approved } = params;
      if (!id || typeof id !== 'string') throw new Error('id required');
      const entry = pendingMessengerSiteAuth.get(id);
      if (!entry) throw new Error('No pending site authorization');
      await chrome.storage.session.remove('messengerSiteAuthPrompt').catch(() => {});
      if (approved) {
        const wallet = await core.handleApi({
          method: 'getSelectedWallet',
          params: { walletId: typeof params.walletId === 'string' ? params.walletId : '' },
        });
        if (!wallet?.id || !wallet?.address) {
          rejectPendingSiteAuth(id, new Error('No wallet selected'));
          return { ok: false };
        }
        const secrets = await readApprovedWalletSecrets(wallet.id);
        const approvedWallet = {
          ...wallet,
          seedIndex:
            typeof secrets?.seedIndex === 'number' ? secrets.seedIndex : wallet.seedIndex,
        };
        await rememberMessengerGrant(entry.origin, wallet.id);
        if (entry.senderOrigin && entry.senderOrigin !== entry.origin) {
          await rememberMessengerGrant(entry.senderOrigin, wallet.id);
        }
        resolvePendingSiteAuth(id, {
          approved: true,
          wallet: approvedWallet,
          secrets: {
            mnemonic: secrets.mnemonic,
            alphanumeric: secrets.alphanumeric,
            seedIndex: secrets.seedIndex ?? 0,
          },
        });
      } else {
        rejectPendingSiteAuth(id, new Error('Site authorization denied'));
      }
      return { ok: true };
    }
    case 'getWalletSecrets':
    case 'getWalletSecretsForMessenger': {
      const origin = senderPageOrigin(sender);
      let nextPayload = payload;
      if (origin.startsWith('http://') || origin.startsWith('https://')) {
        const grant = await readMessengerGrant(origin);
        if (!grant) {
          throw new Error('This site is not authorized for that wallet');
        }
        nextPayload = {
          method,
          params: { ...params, walletId: grant.walletId },
        };
      }
      return readApprovedWalletSecrets(nextPayload.params.walletId);
    }
    default:
      return core.handleApi(payload);
  }
}

function onPlatariumApiMessage(msg, sender, sendResponse) {
  if (msg?.type !== 'platarium_api') return undefined;
  const method = msg.payload?.method;
  if (method === 'openWalletPanel' || method === 'authorizeMessengerSite') {
    openWalletPanelNow(sender, msg.payload?.params || {});
  }
  handleApi(msg.payload, sender)
    .then((r) => sendResponse({ ok: true, result: r }))
    .catch((e) =>
      sendResponse({ ok: false, error: e.message || String(e) }),
    );
  return true;
}

chrome.runtime.onMessage.addListener(onPlatariumApiMessage);
chrome.runtime.onMessageExternal.addListener(onPlatariumApiMessage);

chrome.runtime.onInstalled.addListener(async (details) => {
  const s = await storage.getSettings();
  if (!s.rpcBaseUrl) {
    s.rpcBaseUrl = defaultRpc();
    await storage.setSettings(s);
  }
  await registerSidePanelBehavior();
  armIncomingWatch();
  if (details.reason === 'install') {
    const { wallets = [] } = await storage.getState();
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

armIncomingWatch();
chrome.runtime.onStartup.addListener(() => armIncomingWatch());
