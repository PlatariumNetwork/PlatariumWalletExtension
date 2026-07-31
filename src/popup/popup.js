import { t, getLocale, setLocale, LOCALES, LANGUAGE_LABELS } from '../i18n/index.js';
import { formatUplpAsPlp } from '../lib/units.js';
import {
  mountMnemonicWordInputs,
  readMnemonicFromWordInputs,
  clearMnemonicWordInputs,
} from '../mnemonic-input.js';
import {
  buildChartPoints,
  filterAssetTransactions,
  formatTxAge,
  parseBalanceValue,
  renderBalanceChart,
  renderReceiveQr,
  shortHash,
  txDirection,
} from './asset-page.js';
import {
  compute24hChange,
  getSparklinePoints,
  initialsFromName,
  renderHomeActivity,
  renderSparkline,
  shortAddress,
  collectWalletAssets,
  renderAssetsList,
  renderActivityList,
} from './wallet-home.js';
import {
  initAccountPicker,
  openAccountPicker,
  closeAccountPicker,
  preparePickerCreateForm,
  suggestNextAccountName,
} from './account-picker.js';

function api(payload) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({ type: 'platarium_api', payload }, (r) => {
      const err = chrome.runtime.lastError;
      if (err) {
        reject(new Error(err.message));
        return;
      }
      if (r?.ok) resolve(r.result);
      else reject(new Error(r?.error || 'Unknown error'));
    });
  });
}

const ZERO_BALANCE = '0';

async function fetchAddressProfile(address) {
  const [balRes, txRes] = await Promise.all([
    api({
      method: 'rpc',
      params: { path: `/pg-bal/${encodeURIComponent(address)}` },
    }).catch(() => null),
    api({
      method: 'rpc',
      params: { path: `/pg-alltx/${encodeURIComponent(address)}` },
    }).catch(() => null),
  ]);

  const balanceRaw =
    balRes && typeof balRes === 'object' && balRes !== null && 'balance' in balRes
      ? balRes.balance
      : balRes;
  const balance = parseBalanceValue(balanceRaw);
  const txArr = Array.isArray(txRes) ? txRes : txRes?.transactions;
  const transactions = Array.isArray(txArr) ? txArr : [];

  return { address, balance, transactions };
}

async function fetchAccountQuery(address) {
  const balRes = await api({
    method: 'rpc',
    params: { path: `/pg-bal/${encodeURIComponent(address)}` },
  }).catch(() => null);

  let nonce = 0;
  let feeSpendable = 0;
  if (balRes && typeof balRes === 'object' && balRes !== null) {
    const n = Number(balRes.nonce);
    if (Number.isFinite(n) && n >= 0) nonce = n;
    const feeField = Number(balRes.fee_spendable_uplp);
    if (Number.isFinite(feeField) && feeField >= 0) {
      feeSpendable = feeField;
    } else {
      const plp = Number(balRes.balance);
      const uplp = Number(balRes.uplp_balance);
      const b = Number.isFinite(plp) && plp >= 0 ? plp : 0;
      const u = Number.isFinite(uplp) && uplp >= 0 ? uplp : 0;
      feeSpendable = b + u;
    }
  }
  return { nonce, feeSpendable };
}

async function syncSendAccountState(address) {
  const nonceEl = $('tx-nonce');
  const feeEl = $('send-fee-available');
  if (!address) return { nonce: 0, feeSpendable: 0 };
  try {
    const { nonce, feeSpendable } = await fetchAccountQuery(address);
    if (nonceEl) nonceEl.value = String(nonce);
    if (feeEl) {
      feeEl.textContent = t('send.feeAvailable', { amount: String(feeSpendable) });
    }
    return { nonce, feeSpendable };
  } catch {
    if (nonceEl) nonceEl.value = '0';
    if (feeEl) feeEl.textContent = t('send.feeAvailable', { amount: '0' });
    return { nonce: 0, feeSpendable: 0 };
  }
}

const SELECT_KEY = 'selectedWalletId';
const ONBOARDING_OPENED_KEY = 'platarium_onboarding_tab_opened_v1';
const CREATE_BACKUP_SESSION_KEY = 'platarium_popup_create_backup_v1';

const MEMO_WRITE_PREFIX = 'memo:';

function assetSupportsMemoTag(asset) {
  const a = String(asset || 'PLP').trim();
  return a === 'PLP' || a.startsWith('Token:');
}

function memoToWrites(memo) {
  const m = String(memo || '').trim();
  if (!m) return [];
  return [`${MEMO_WRITE_PREFIX}${m}`];
}

function extractMemoFromWrites(writes) {
  const list = Array.isArray(writes) ? writes : [];
  for (const entry of list) {
    const s = String(entry);
    if (s.toLowerCase().startsWith(MEMO_WRITE_PREFIX)) {
      return s.slice(MEMO_WRITE_PREFIX.length);
    }
  }
  return null;
}

function updateMemoFieldVisibility() {
  const wrap = $('tx-memo-wrap');
  if (!wrap) return;
  wrap.classList.toggle('hidden', !assetSupportsMemoTag($('tx-asset')?.value));
}

function formatTxStatus(response) {
  if (response == null) return t('send.statusSubmitted');
  if (typeof response === 'object') {
    if (response.error) return String(response.error);
    if (response.status) return String(response.status);
    if (response.ok === false) return t('send.statusFailed');
    if (response.ok === true || response.hash || response.tx_hash) return t('send.statusConfirmed');
  }
  return t('send.statusSubmitted');
}

function renderSendTransactionDetails(signed, response) {
  const panel = $('send-tx-details');
  if (!panel) return;

  const set = (id, text) => {
    const el = $(id);
    if (el) el.textContent = text ?? '-';
  };

  set('send-tx-from', signed.from);
  set('send-tx-to', signed.to);
  set(
    'send-tx-amount',
    signed.amount != null
      ? `${formatUplpAsPlp(signed.amount, 8)} PLP (${signed.amount} μPLP)`
      : '-',
  );
  set('send-tx-asset', signed.asset);
  set('send-tx-fee', signed.fee_uplp != null ? `${signed.fee_uplp} μPLP` : '-');
  set('send-tx-nonce', String(signed.nonce ?? '-'));
  set('send-tx-hash', signed.hash);
  set('send-tx-status', formatTxStatus(response));

  const memo = extractMemoFromWrites(signed.writes);
  const memoRow = $('send-tx-memo-row');
  const memoCopied = $('send-tx-memo-copied');
  if (memo && memoRow) {
    memoRow.classList.remove('hidden');
    set('send-tx-memo-value', memo);
  } else if (memoRow) {
    memoRow.classList.add('hidden');
  }
  memoCopied?.classList.add('hidden');

  const raw = $('send-out');
  if (raw) raw.textContent = JSON.stringify({ signed, response }, null, 2);
  panel.classList.remove('hidden');
}

async function copyMemoTag() {
  const text = $('send-tx-memo-value')?.textContent?.trim();
  if (!text) return;
  const toast = $('send-tx-memo-copied');
  const btn = $('btn-copy-memo');
  try {
    await navigator.clipboard.writeText(text);
    toast?.classList.remove('hidden');
    if (btn) {
      const prev = btn.textContent;
      btn.textContent = t('wallet.copied');
      setTimeout(() => {
        btn.textContent = prev;
        toast?.classList.add('hidden');
      }, 2000);
    }
  } catch {
    if (toast) {
      toast.textContent = t('settings.copyFailed');
      toast.classList.remove('hidden');
    }
  }
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderMnemonicWordLists(mnemonic, listAId, listBId) {
  const words = String(mnemonic).trim().split(/\s+/).filter(Boolean);
  const listA = $(listAId);
  const listB = $(listBId);
  if (!listA || !listB) return;
  listA.innerHTML = '';
  listB.innerHTML = '';
  const first = words.slice(0, 12);
  const second = words.slice(12, 24);
  for (let i = 0; i < first.length; i++) {
    const li = document.createElement('li');
    li.innerHTML = `<span class="mnemonic-index">${i + 1}</span><span class="mnemonic-word">${escapeHtml(first[i])}</span>`;
    listA.appendChild(li);
  }
  for (let i = 0; i < second.length; i++) {
    const li = document.createElement('li');
    li.innerHTML = `<span class="mnemonic-index">${i + 13}</span><span class="mnemonic-word">${escapeHtml(second[i])}</span>`;
    listB.appendChild(li);
  }
}

async function saveCreateBackup(wallet) {
  if (!wallet?.mnemonic) return;
  await chrome.storage.session.set({
    [CREATE_BACKUP_SESSION_KEY]: {
      name: wallet.name,
      address: wallet.address,
      mnemonic: wallet.mnemonic,
      alphanumeric: wallet.alphanumeric,
      createdAt: Date.now(),
    },
  });
}

async function loadCreateBackup() {
  const { [CREATE_BACKUP_SESSION_KEY]: data } = await chrome.storage.session.get(
    CREATE_BACKUP_SESSION_KEY,
  );
  return data && typeof data === 'object' && data.mnemonic ? data : null;
}

async function clearCreateBackup() {
  await chrome.storage.session.remove(CREATE_BACKUP_SESSION_KEY);
  renderCreateBackupPanel(null);
}

function renderCreateBackupPanel(data) {
  const empty = $('create-backup-empty');
  const content = $('create-backup-content');
  if (!data?.mnemonic) {
    empty?.classList.remove('hidden');
    content?.classList.add('hidden');
    $('create-backup-mnemonic-a').innerHTML = '';
    $('create-backup-mnemonic-b').innerHTML = '';
    const alpha = $('create-backup-alpha');
    if (alpha) alpha.textContent = '';
    const addr = $('create-backup-address');
    if (addr) addr.textContent = '';
    return;
  }
  empty?.classList.add('hidden');
  content?.classList.remove('hidden');
  renderMnemonicWordLists(
    data.mnemonic,
    'create-backup-mnemonic-a',
    'create-backup-mnemonic-b',
  );
  const alpha = $('create-backup-alpha');
  if (alpha) alpha.textContent = data.alphanumeric || '';
  const addr = $('create-backup-address');
  if (addr) addr.textContent = data.address || '';
}

async function refreshCreateBackupPanel() {
  renderCreateBackupPanel(await loadCreateBackup());
}

let revealedWalletSecrets = null;

function hideSeedReveal() {
  revealedWalletSecrets = null;
  $('seed-reveal-content')?.classList.add('hidden');
  $('seed-reveal-gate')?.classList.remove('hidden');
  $('seed-reveal-pass').value = '';
  $('seed-reveal-err').textContent = '';
  $('seed-reveal-copied')?.classList.add('hidden');
  $('seed-reveal-mnemonic-a').innerHTML = '';
  $('seed-reveal-mnemonic-b').innerHTML = '';
  const alpha = $('seed-reveal-alpha');
  if (alpha) alpha.textContent = '';
  const btn = $('btn-reveal-seed');
  if (btn) {
    btn.disabled = false;
    btn.textContent = t('settings.showSeed');
  }
}

async function refreshSeedRevealGate() {
  const hint = $('seed-reveal-hint');
  const passField = $('seed-reveal-pass');
  const passLabel = $('seed-reveal-pass-label');
  if (!hint) return;

  let unlocked = false;
  try {
    const r = await api({ method: 'isUnlocked' });
    unlocked = !!r.unlocked;
  } catch {
    unlocked = false;
  }

  hint.textContent = unlocked ? t('settings.seedUnlockedHint') : t('settings.seedConfirmHint');
  passLabel?.classList.toggle('hidden', unlocked);
  passField?.classList.toggle('hidden', unlocked);
  if (unlocked && passField) passField.value = '';
}

function showSeedCopyToast(message) {
  const toast = $('seed-reveal-copied');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 2500);
}

async function copySeedRevealText(text, successMessage) {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    showSeedCopyToast(successMessage);
  } catch {
    showSeedCopyToast(t('settings.copyFailed'));
  }
}

async function revealSeedPhrase() {
  const errEl = $('seed-reveal-err');
  const btn = $('btn-reveal-seed');
  if (errEl) errEl.textContent = '';

  const wid = $('wallet-select').value;
  if (!wid) {
    if (errEl) errEl.textContent = t('settings.selectAccount');
    return;
  }

  const password = $('seed-reveal-pass')?.value || '';
  const prevBtnText = btn?.textContent || t('settings.showSeed');

  try {
    if (btn) {
      btn.disabled = true;
      btn.textContent = t('settings.seedRevealLoading');
    }

    if (password) {
      await api({ method: 'unlock', params: { password } });
      await rememberUnlockPassword(password);
      $('seed-reveal-pass').value = '';
    } else {
      await ensureUnlocked();
    }

    const secrets = await api({
      method: 'getWalletSecrets',
      params: { walletId: wid },
    });

    revealedWalletSecrets = {
      mnemonic: String(secrets.mnemonic || '').trim(),
      alphanumeric: String(secrets.alphanumeric || '').trim(),
    };

    renderMnemonicWordLists(
      revealedWalletSecrets.mnemonic,
      'seed-reveal-mnemonic-a',
      'seed-reveal-mnemonic-b',
    );
    const alphaEl = $('seed-reveal-alpha');
    if (alphaEl) alphaEl.textContent = revealedWalletSecrets.alphanumeric;
    $('seed-reveal-gate')?.classList.add('hidden');
    $('seed-reveal-content')?.classList.remove('hidden');
    $('seed-reveal-copied')?.classList.add('hidden');
  } catch (e) {
    const msg = String(e.message || '');
    if (errEl) {
      if (msg.includes('Wallet locked')) {
        errEl.textContent = t('settings.walletLocked');
      } else if (msg.includes('Wrong password')) {
        errEl.textContent = t('settings.authFailed');
      } else {
        errEl.textContent = msg || t('settings.authFailed');
      }
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = prevBtnText;
    }
  }
}

function onboardingPageUrl(hash = '#/onboarding') {
  const h = hash.startsWith('#') ? hash : `#${hash}`;
  return chrome.runtime.getURL(`home.html${h}`);
}

/** Open full-page onboarding without relying on a fresh service worker. */
async function openOnboardingTab(hash = '#/onboarding') {
  const list = await api({ method: 'listWallets' }).catch(() => []);
  if (list.length > 0) {
    await api({ method: 'openWalletPanel', params: {} });
    return;
  }

  const url = onboardingPageUrl(hash);
  try {
    const base = chrome.runtime.getURL('home.html');
    const tabs = await chrome.tabs.query({ url: `${base}*` });
    if (tabs.length > 0) {
      const tab = tabs[0];
      await chrome.tabs.update(tab.id, { url, active: true });
      if (tab.windowId != null) {
        await chrome.windows.update(tab.windowId, { focused: true }).catch(() => {});
      }
      return;
    }
    await chrome.tabs.create({ url, active: true });
  } catch (e) {
    try {
      await api({ method: 'openOnboarding', params: { hash } });
    } catch {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }
}

const PANEL_IDS = [
  'panel-setup-required',
  'panel-unlock',
  'panel-main',
];

function showPanel(id) {
  for (const panelId of PANEL_IDS) {
    const el = $(panelId);
    if (el) el.classList.toggle('hidden', panelId !== id);
  }
}

/** PIN unlock - same UX pattern as MessengerPinGate + PinKeypad */
const PIN_MIN = 4;
const PIN_MAX = 12;
const LOCKOUT_KEY = 'platarium_wallet_pin_lockout_v1';
const FAILS_BEFORE_LOCK = 3;
const BASE_LOCK_SEC = 60;

function shuffleDigits(seed) {
  const a = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  let s = seed >>> 0;
  if (s === 0) s = 0x9e3779b9;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function randomLayoutSeed() {
  const u = new Uint32Array(1);
  crypto.getRandomValues(u);
  return u[0] >>> 0;
}

async function readLockout() {
  const { [LOCKOUT_KEY]: raw } = await chrome.storage.local.get(LOCKOUT_KEY);
  if (!raw || typeof raw !== 'object') {
    return { failCount: 0, lockUntil: 0, backoffExp: 0 };
  }
  const o = raw;
  return {
    failCount: typeof o.failCount === 'number' && o.failCount >= 0 ? o.failCount : 0,
    lockUntil: typeof o.lockUntil === 'number' && o.lockUntil >= 0 ? o.lockUntil : 0,
    backoffExp: typeof o.backoffExp === 'number' && o.backoffExp >= 0 ? o.backoffExp : 0,
  };
}

async function pinLockoutRemainingMs() {
  const s = await readLockout();
  return Math.max(0, s.lockUntil - Date.now());
}

async function pinLockoutRecordSuccess() {
  await chrome.storage.local.set({
    [LOCKOUT_KEY]: { failCount: 0, lockUntil: 0, backoffExp: 0 },
  });
}

async function pinLockoutRecordFailure() {
  const now = Date.now();
  let s = await readLockout();
  if (now < s.lockUntil) {
    return {
      lockedNow: false,
      lockDurationSec: Math.ceil((s.lockUntil - now) / 1000),
    };
  }
  s = { ...s, failCount: s.failCount + 1 };
  if (s.failCount < FAILS_BEFORE_LOCK) {
    await chrome.storage.local.set({ [LOCKOUT_KEY]: s });
    return { lockedNow: false, lockDurationSec: 0 };
  }
  const lockDurationSec = BASE_LOCK_SEC * 2 ** s.backoffExp;
  await chrome.storage.local.set({
    [LOCKOUT_KEY]: {
      failCount: 0,
      lockUntil: now + lockDurationSec * 1000,
      backoffExp: s.backoffExp + 1,
    },
  });
  return { lockedNow: true, lockDurationSec };
}

let pinValue = '';
let cachedUnlockPassword = null;

async function rememberUnlockPassword(password) {
  if (password) cachedUnlockPassword = password;
}

async function ensureUnlocked() {
  const r = await api({ method: 'isUnlocked' });
  if (r.unlocked) return;

  if (cachedUnlockPassword) {
    try {
      await api({ method: 'unlock', params: { password: cachedUnlockPassword } });
      const again = await api({ method: 'isUnlocked' });
      if (again.unlocked) return;
    } catch {
      cachedUnlockPassword = null;
    }
  }

  closeAccountPicker();
  await refreshUnlockState();
  throw new Error(t('settings.walletLocked'));
}
let layoutKey = randomLayoutSeed();
let pinBusy = false;
let pinAttemptGen = 0;

function $(id) {
  return document.getElementById(id);
}

function setUnlockFeedback(kind, text) {
  const el = $('unlock-feedback');
  el.textContent = text;
  el.className = 'unlock-feedback';
  if (kind === 'warn') el.classList.add('unlock-feedback--warn');
  else if (kind === 'err') el.classList.add('unlock-feedback--err');
}

function updatePinDots() {
  const el = $('pin-dots');
  if (!el) return;
  if (pinValue.length === 0) {
    el.textContent = '· · · ·';
    el.classList.add('pin-dots--empty');
  } else {
    el.classList.remove('pin-dots--empty');
    el.textContent = '\u2022'.repeat(pinValue.length);
  }
}

function updateKeypadDisabled() {
  const busy = pinBusy;
  const mount = $('pin-keypad');
  if (!mount) return;
  mount.querySelectorAll('.pin-key').forEach((btn) => {
    btn.disabled = busy;
  });
}

function renderPinKeypad() {
  const mount = $('pin-keypad');
  if (!mount) return;
  mount.innerHTML = '';
  const order = shuffleDigits(layoutKey);
  const first9 = order.slice(0, 9);
  const last = order[9];

  const grid = document.createElement('div');
  grid.className = 'pin-keypad-grid';
  for (const d of first9) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pin-key';
    btn.textContent = String(d);
    btn.addEventListener('click', () => appendPinDigit(d));
    grid.appendChild(btn);
  }

  const rowLast = document.createElement('div');
  rowLast.className = 'pin-keypad-row-last';
  const sp1 = document.createElement('span');
  sp1.className = 'pin-keypad-spacer';
  sp1.setAttribute('aria-hidden', 'true');
  const mid = document.createElement('button');
  mid.type = 'button';
  mid.className = 'pin-key';
  mid.textContent = String(last);
  mid.addEventListener('click', () => appendPinDigit(last));
  const sp2 = document.createElement('span');
  sp2.className = 'pin-keypad-spacer';
  sp2.setAttribute('aria-hidden', 'true');
  rowLast.appendChild(sp1);
  rowLast.appendChild(mid);
  rowLast.appendChild(sp2);

  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'pin-key pin-key-back';
  back.textContent = t('pin.delete');
  back.addEventListener('click', backspacePin);

  mount.appendChild(grid);
  mount.appendChild(rowLast);
  mount.appendChild(back);
  updateKeypadDisabled();
}

function appendPinDigit(d) {
  if (pinBusy) return;
  void (async () => {
    const rem = await pinLockoutRemainingMs();
    if (rem > 0) return;
    if (pinValue.length >= PIN_MAX) return;
    pinValue += String(d);
    updatePinDots();
    await maybeAttemptPinUnlock();
  })();
}

function backspacePin() {
  if (pinBusy) return;
  if (pinValue.length === 0) return;
  pinValue = pinValue.slice(0, -1);
  updatePinDots();
}

async function maybeAttemptPinUnlock() {
  if (pinValue.length < PIN_MIN) return;

  const rem = await pinLockoutRemainingMs();
  if (rem > 0) {
    const sec = Math.ceil(rem / 1000);
    setUnlockFeedback(
      'warn',
      `Try again in ${Math.floor(sec / 60)} min ${sec % 60} sec`,
    );
    pinValue = '';
    updatePinDots();
    return;
  }

  const gen = ++pinAttemptGen;
  pinBusy = true;
  updateKeypadDisabled();
  setUnlockFeedback('', '');

  try {
    const pwd = pinValue;
    await api({ method: 'unlock', params: { password: pwd } });
    await rememberUnlockPassword(pwd);
    if (gen !== pinAttemptGen) return;
    await pinLockoutRecordSuccess();
    pinValue = '';
    await refreshUnlockState();
  } catch (e) {
    if (gen !== pinAttemptGen) return;
    const fail = await pinLockoutRecordFailure();
    if (fail.lockedNow) {
      const s = fail.lockDurationSec;
      setUnlockFeedback(
        'warn',
        `Too many attempts. Wait ${Math.floor(s / 60)} min ${s % 60} sec`,
      );
    } else {
      setUnlockFeedback('err', e.message || 'Wrong PIN');
    }
    pinValue = '';
    layoutKey = randomLayoutSeed();
    renderPinKeypad();
    updatePinDots();
  } finally {
    if (gen === pinAttemptGen) {
      pinBusy = false;
      updateKeypadDisabled();
    }
  }
}

async function readSiteAuthPrompt() {
  const { messengerSiteAuthPrompt } = await chrome.storage.session.get(
    'messengerSiteAuthPrompt',
  );
  return messengerSiteAuthPrompt &&
    typeof messengerSiteAuthPrompt === 'object' &&
    messengerSiteAuthPrompt.id
    ? messengerSiteAuthPrompt
    : null;
}

async function maybeShowSiteAuthOverlay() {
  const overlay = $('site-auth-overlay');
  const originEl = $('site-auth-origin');
  if (!overlay || !originEl) return;
  const p = await readSiteAuthPrompt();
  if (!p?.id) {
    overlay.classList.add('hidden');
    return;
  }
  try {
    const r = await api({ method: 'isUnlocked' });
    if (!r.unlocked) {
      overlay.classList.add('hidden');
      return;
    }
    const list = await api({ method: 'listWallets' });
    if (list.length > 0 && $('panel-main')?.classList.contains('hidden')) {
      showPanel('panel-main');
    }
    originEl.textContent = String(p.origin || p.hostname || '');
    overlay.classList.remove('hidden');
  } catch {
    overlay.classList.add('hidden');
  }
}

async function updateUnlockSubtitle() {
  const sub = $('unlock-subtitle');
  if (!sub) return;
  const pending = await readSiteAuthPrompt();
  let pendingHint = '';
  if (pending?.origin) {
    pendingHint = t('unlock.pendingSite', {
      site: pending.hostname || pending.origin,
    });
  }
  sub.textContent = pendingHint + t('unlock.enterPin');
}

async function refreshLockoutBanner() {
  if ($('panel-unlock').classList.contains('hidden')) return;
  const rem = await pinLockoutRemainingMs();
  if (rem > 0) {
    const sec = Math.ceil(rem / 1000);
    setUnlockFeedback(
      'warn',
      `Try again in ${Math.floor(sec / 60)} min ${sec % 60} sec`,
    );
  } else {
    const el = $('unlock-feedback');
    if (el.classList.contains('unlock-feedback--warn')) {
      setUnlockFeedback('', '');
    }
  }
}

function initPinGate() {
  pinValue = '';
  pinBusy = false;
  pinAttemptGen += 1;
  layoutKey = randomLayoutSeed();
  setUnlockFeedback('', '');
  renderPinKeypad();
  updatePinDots();
  void updateUnlockSubtitle();
}

async function getSelectedId() {
  const { [SELECT_KEY]: id } = await chrome.storage.local.get(SELECT_KEY);
  return id || null;
}

async function setSelectedId(id) {
  await chrome.storage.local.set({ [SELECT_KEY]: id });
}

function showMain(on) {
  showPanel(on ? 'panel-main' : 'panel-unlock');
}

function shortHost(url) {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, '');
  } catch {
    return 'Custom RPC';
  }
}

function updateNetworkPill() {
  const rpc = $('rpc-url').value.trim();
  $('network-label').textContent = rpc ? shortHost(rpc) : t('wallet.network');
}

async function refreshHeroBalance() {
  await refreshHomePage();
}

function formatBalanceDisplay(raw) {
  const plp = formatUplpAsPlp(parseBalanceValue(raw), 8);
  return plp === '0' || plp ? plp : ZERO_BALANCE;
}

function showSetupRequired() {
  showPanel('panel-setup-required');
  const hint = $('onboarding-url-hint');
  if (hint) {
    hint.textContent = `${chrome.runtime.getURL('home.html')}#/onboarding`;
  }
}

async function refreshUnlockState() {
  try {
    const r = await api({ method: 'isUnlocked' });
    const list = await api({ method: 'listWallets' });
    const hasWallets = list.length > 0;

    if (!hasWallets) {
      showSetupRequired();
      await maybeShowSiteAuthOverlay();
      return;
    }

    if (r.unlocked) {
      showPanel('panel-main');
      await loadRpcField();
      updateNetworkPill();
      await refreshWallets();
      await refreshHeroBalance();
    } else {
      hideSeedReveal();
      showPanel('panel-unlock');
      initPinGate();
    }
    await maybeShowSiteAuthOverlay();
  } catch (e) {
    console.error('Platarium: refreshUnlockState failed', e);
    hideSeedReveal();
    showPanel('panel-unlock');
    initPinGate();
  }
}

async function loadRpcField() {
  const s = await api({ method: 'getSettings' });
  $('rpc-url').value = s.rpcBaseUrl || '';
}

async function refreshWallets() {
  const list = await api({ method: 'listWallets' });
  const sel = $('wallet-select');
  sel.innerHTML = '';
  let cur = await getSelectedId();
  if (cur && !list.some((w) => w.id === cur)) cur = null;
  for (const w of list) {
    const o = document.createElement('option');
    o.value = w.id;
    o.textContent = `${w.name}`;
    if (w.id === cur) o.selected = true;
    sel.appendChild(o);
  }
  if (list.length && !sel.value) {
    await setSelectedId(list[0].id);
    sel.value = list[0].id;
  }
  const wid = sel.value;
  const w = list.find((x) => x.id === wid);
  updateHomeProfile(w);
}

function updateHomeProfile(wallet) {
  const avatar = $('home-avatar');
  const nameEl = $('home-account-name');
  const addrShort = $('home-addr-short');
  if (avatar) avatar.textContent = initialsFromName(wallet?.name);
  if (nameEl) nameEl.textContent = wallet?.name || t('wallet.noAccountSelected');
  if (addrShort) {
    addrShort.textContent = wallet?.address ? shortAddress(wallet.address) : '-';
  }
}

function renderHomePage(data, walletName) {
  homePageData = data;
  const balText = formatBalanceDisplay(data.balance);
  $('balance-display').textContent = balText;
  const mir = $('dash-asset-native-bal');
  if (mir) mir.textContent = balText;

  const change = compute24hChange(data.balance, data.transactions, data.address, 'PLP');
  const changeEl = $('home-balance-change');
  if (changeEl) {
    changeEl.classList.toggle('home-change-pill--down', !change.positive);
    const sign = change.positive ? '+' : '−';
    changeEl.textContent = `${sign}${change.label}% ${t('home.last24h')}`;
  }

  const plpChange = $('home-plp-change');
  if (plpChange) {
    const sign = change.positive ? '+' : '−';
    plpChange.textContent = `${sign}${change.label}%`;
    plpChange.classList.toggle('home-asset-change--up', change.positive);
    plpChange.classList.toggle('home-asset-change--down', !change.positive);
  }

  renderSparkline($('home-spark-plp'), getSparklinePoints(data.balance, data.transactions, data.address, 'PLP'));
  renderHomeActivity($('home-activity-list'), data.address, data.transactions, 'PLP', t);
  updateHomeProfile({ name: walletName, address: data.address });
  if (currentView === 'assets') {
    const assets = collectWalletAssets(data.address, data.balance, data.transactions);
    renderAssetsList($('assets-list'), assets, t);
  }
  if (currentView === 'activity') {
    renderActivityList($('activity-tx-list'), data.address, data.transactions, t, getLocale());
  }
}

async function refreshHomePage() {
  const wid = $('wallet-select').value;
  const wallets = await api({ method: 'listWallets' });
  const w = wallets.find((x) => x.id === wid);
  if (!w) {
    renderHomePage({ address: '', balance: ZERO_BALANCE, transactions: [] }, '');
    return;
  }
  try {
    const profile = await fetchAddressProfile(w.address);
    renderHomePage(profile, w.name);
  } catch {
    renderHomePage({ address: w.address, balance: ZERO_BALANCE, transactions: [] }, w.name);
  }
}

const SETTINGS_STEPS = ['list', 'security', 'language', 'appearance', 'accounts', 'network'];
let settingsStep = 'list';
let selectedAsset = null;
let currentView = 'wallet';

const ASSET_SEND_MS = 440;
const NAV_TRANSITION_MS = 440;
let slideTransitioning = false;
let slideTransitionTimer = null;

function cleanupSlideTransitionClasses() {
  for (const container of document.querySelectorAll(
    '.scroll-region, .preferences-slide-stage, .asset-send-flow-stage, .asset-hero-stage',
  )) {
    container.classList.remove(
      'slide-transition',
      'slide-transition--left',
      'slide-transition--right',
      'slide-transition--active',
    );
  }
  for (const el of document.querySelectorAll(
    '.slide-panel--outgoing, .slide-panel--incoming, .main-nav-panel--outgoing, .main-nav-panel--incoming',
  )) {
    el.classList.remove(
      'slide-panel--outgoing',
      'slide-panel--incoming',
      'main-nav-panel--outgoing',
      'main-nav-panel--incoming',
    );
  }
}

function cancelSlideTransition() {
  if (slideTransitionTimer !== null) {
    clearTimeout(slideTransitionTimer);
    slideTransitionTimer = null;
  }
  cleanupSlideTransitionClasses();
  slideTransitioning = false;
}

function resetReceivePanelState() {
  receivePanelOpen = false;
  $('asset-hero-slider')?.classList.remove('asset-hero-slider--receive');
  $('asset-page-follow')?.classList.remove('asset-page-follow--receive');
  $('btn-asset-receive')?.classList.remove('home-quick-btn--active');
  $('btn-asset-receive')?.setAttribute('aria-pressed', 'false');
}

function resetAssetFlowState() {
  resetReceivePanelState();
  $('send-err').textContent = '';
  resetSendFlowVisual();
  $('tab-send')?.classList.add('hidden');
}

function primeAssetFlowShell(view, { forInnerTransition = false } = {}) {
  if (!isAssetFlowView(view)) return;
  const flow = assetSendFlowEl();
  const assetPanel = $('tab-asset');
  const sendPanel = $('tab-send');
  if (!flow || !assetPanel || !sendPanel) return;

  flow.classList.remove('hidden');
  resetSendFlowVisual();

  if (forInnerTransition) {
    assetPanel.classList.remove('hidden');
    sendPanel.classList.remove('hidden');
    return;
  }

  if (view === 'send') {
    assetPanel.classList.add('hidden');
    sendPanel.classList.remove('hidden');
    return;
  }

  sendPanel.classList.add('hidden');
  assetPanel.classList.remove('hidden');
}

const VIEW_RANK = {
  wallet: 0,
  activity: 0,
  assets: 1,
  settings: 1,
  asset: 2,
  receive: 2,
  send: 3,
};

const SETTINGS_STEP_RANK = {
  list: 0,
  security: 1,
  language: 1,
  appearance: 1,
  accounts: 1,
  network: 1,
};

function assetSendFlowEl() {
  return $('asset-send-flow');
}

function resetSendFlowVisual() {
  assetSendFlowEl()?.classList.remove('asset-send-flow--send');
}

function getNavIndex(view) {
  if (view === 'assets') return 1;
  if (view === 'settings') return 2;
  return 0;
}

function getSlideDirectionFromTrigger(triggerEl) {
  if (!triggerEl || typeof triggerEl.getBoundingClientRect !== 'function') return null;
  const rect = triggerEl.getBoundingClientRect();
  if (!rect.width && !rect.height) return null;
  const centerX = rect.left + rect.width / 2;
  return centerX < window.innerWidth / 2 ? 'left' : 'right';
}

function getSlideDirection(fromView, toView, triggerEl) {
  const fromTrigger = getSlideDirectionFromTrigger(triggerEl);
  if (fromTrigger) return fromTrigger;

  const fromNav = getNavIndex(fromView);
  const toNav = getNavIndex(toView);
  if (fromNav !== toNav) return toNav > fromNav ? 'right' : 'left';

  const fromRank = VIEW_RANK[fromView] ?? 0;
  const toRank = VIEW_RANK[toView] ?? 0;
  if (fromRank !== toRank) return toRank > fromRank ? 'right' : 'left';

  return null;
}

function getSettingsSlideDirection(prevStep, nextStep, triggerEl) {
  const fromTrigger = getSlideDirectionFromTrigger(triggerEl);
  if (fromTrigger) return fromTrigger;
  const fromRank = SETTINGS_STEP_RANK[prevStep] ?? 0;
  const toRank = SETTINGS_STEP_RANK[nextStep] ?? 0;
  if (fromRank === toRank) return null;
  return toRank > fromRank ? 'right' : 'left';
}

function isAssetFlowView(view) {
  return view === 'asset' || view === 'send';
}

function resolveViewPanelEl(view) {
  switch (view) {
    case 'send':
      return $('tab-send');
    case 'asset':
      return $('tab-asset');
    case 'activity':
      return $('tab-activity');
    case 'assets':
      return $('tab-assets');
    case 'settings':
      return $('tab-settings');
    default:
      return $('tab-wallet');
  }
}

function resolveOuterPanelEl(view) {
  return isAssetFlowView(view) ? $('asset-send-flow') : resolveViewPanelEl(view);
}

function settingsScreenEl(step) {
  return $(`settings-screen-${step}`);
}

function applyViewMeta(view) {
  currentView = view;
  $('panel-main')?.classList.toggle(
    'panel-main--home',
    view === 'wallet' || view === 'assets' || view === 'activity' || view === 'asset' || view === 'send' || view === 'settings',
  );
  if (view !== 'settings' && settingsStep !== 'list') {
    if (settingsStep === 'security') hideSeedReveal();
    settingsStep = 'list';
    $('settings-screen-list')?.classList.remove('hidden');
    for (const id of ['security', 'language', 'appearance', 'accounts', 'network']) {
      $(`settings-screen-${id}`)?.classList.add('hidden');
    }
  }
  const navTab = view === 'send' || view === 'asset' || view === 'activity' ? 'wallet' : view;
  document.querySelectorAll('.nav-item').forEach((b) => {
    const active = b.dataset.tab === navTab;
    b.classList.toggle('active', active);
    b.setAttribute('aria-current', active ? 'page' : 'false');
  });
}

function hideAllMainPanels() {
  document.querySelectorAll('.scroll-region > .tab-panel, #asset-send-flow').forEach((el) => {
    el.classList.add('hidden');
  });
}

function finalizePanelVisibility(view) {
  hideAllMainPanels();

  if (isAssetFlowView(view)) {
    showAssetSendFlow(view);
  } else if (view === 'activity') {
    $('tab-activity')?.classList.remove('hidden');
  } else {
    resetSendFlowVisual();
    $(`tab-${view}`)?.classList.remove('hidden');
  }

  document.querySelector('.scroll-region')?.scrollTo({ top: 0, behavior: 'instant' });
}

function runSlideTransition(containerEl, outgoingEl, incomingEl, direction, onComplete) {
  if (!containerEl || !outgoingEl || !incomingEl || !direction) {
    onComplete?.();
    return;
  }
  if (slideTransitioning) {
    cancelSlideTransition();
  }

  slideTransitioning = true;
  outgoingEl.classList.remove('hidden');
  incomingEl.classList.remove('hidden');
  outgoingEl.classList.add('slide-panel--outgoing');
  incomingEl.classList.add('slide-panel--incoming');
  containerEl.classList.add('slide-transition', `slide-transition--${direction}`);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      containerEl.classList.add('slide-transition--active');
    });
  });

  slideTransitionTimer = window.setTimeout(() => {
    slideTransitionTimer = null;
    outgoingEl.classList.remove('slide-panel--outgoing');
    incomingEl.classList.remove('slide-panel--incoming');
    containerEl.classList.remove(
      'slide-transition',
      'slide-transition--left',
      'slide-transition--right',
      'slide-transition--active',
    );
    slideTransitioning = false;
    onComplete?.();
  }, NAV_TRANSITION_MS);
}

function hideAssetSendFlow() {
  const flow = assetSendFlowEl();
  flow?.classList.add('hidden');
  resetSendFlowVisual();
  $('tab-asset')?.classList.add('hidden');
  $('tab-send')?.classList.add('hidden');
}

function showAssetSendFlow(view) {
  const flow = assetSendFlowEl();
  const assetPanel = $('tab-asset');
  const sendPanel = $('tab-send');
  if (!flow || !assetPanel || !sendPanel) return;

  flow.classList.remove('hidden');
  resetSendFlowVisual();

  if (view === 'send') {
    assetPanel.classList.add('hidden');
    sendPanel.classList.remove('hidden');
    return;
  }

  sendPanel.classList.add('hidden');
  assetPanel.classList.remove('hidden');
}
let chartRange = '7d';
let receivePanelOpen = false;
let assetPageData = null;
let homePageData = null;

function showSettingsStep(step, { trigger = null } = {}) {
  if (!SETTINGS_STEPS.includes(step)) step = 'list';
  const prev = settingsStep;
  if (prev === step) return;

  const outgoing = settingsScreenEl(prev);
  const incoming = settingsScreenEl(step);
  const container = document.querySelector('.preferences-slide-stage');
  const direction = getSettingsSlideDirection(prev, step, trigger);

  const finish = () => {
    settingsStep = step;
    $('settings-screen-list')?.classList.toggle('hidden', step !== 'list');
    for (const id of ['security', 'language', 'appearance', 'accounts', 'network']) {
      $(`settings-screen-${id}`)?.classList.toggle('hidden', step !== id);
    }
    if (prev === 'security' && step !== 'security') hideSeedReveal();
    if (step === 'security') void refreshSeedRevealGate();
    if (step !== 'language') setLocaleDropdownOpen(false);
    if (step === 'accounts') void prepareSettingsCreateForm();
    document.querySelector('.scroll-region')?.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (direction && outgoing && incoming && container) {
    runSlideTransition(container, outgoing, incoming, direction, finish);
    return;
  }

  finish();
}

function initSettingsNavigation() {
  document.querySelectorAll('[data-settings-step]').forEach((btn) => {
    btn.addEventListener('click', () => showSettingsStep(btn.dataset.settingsStep, { trigger: btn }));
  });
  document.querySelectorAll('[data-settings-back]').forEach((btn) => {
    btn.addEventListener('click', () => showSettingsStep('list', { trigger: btn }));
  });
}

function selectAsset(asset) {
  selectedAsset = asset || null;
  document.querySelectorAll('.home-asset-card, .asset-row-btn').forEach((btn) => {
    const isSelected = !!asset && btn.dataset.asset === asset;
    btn.classList.toggle('asset-row--selected', isSelected);
    btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
  });
}

function setChartRange(range) {
  chartRange = range;
  document.querySelectorAll('.chart-range-btn').forEach((btn) => {
    const active = btn.dataset.range === range;
    btn.classList.toggle('active', active);
    if (btn.classList.contains('home-asset-tab')) {
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    }
  });
  if (assetPageData && selectedAsset) {
    renderAssetChart(assetPageData);
  }
}

function renderAssetChart(data) {
  const svg = $('asset-chart-svg');
  if (!svg || !data || !selectedAsset) return;
  const points = buildChartPoints(
    data.balance,
    data.transactions,
    data.address,
    selectedAsset,
    chartRange,
    getLocale(),
  );
  renderBalanceChart(svg, points, {
    asset: selectedAsset,
    tooltipEl: $('asset-chart-tooltip'),
    hitsEl: $('asset-chart-hits'),
  });
}

function renderAssetTransactions(data) {
  const list = $('asset-tx-list');
  const countEl = $('asset-tx-count');
  if (!list || !data || !selectedAsset) return;

  const rows = filterAssetTransactions(data.transactions, selectedAsset);
  if (countEl) countEl.textContent = String(rows.length);

  if (!rows.length) {
    list.innerHTML = `<p class="home-watch-empty">${t('asset.noTransactions')}</p>`;
    return;
  }

  list.innerHTML = '';
  for (const tx of rows.slice(0, 30)) {
    const dir = txDirection(data.address, tx);
    const sign = dir === 'in' ? '+' : dir === 'out' ? '−' : '';
    const changeClass = dir === 'in' ? 'up' : dir === 'out' ? 'down' : 'flat';
    const row = document.createElement('div');
    row.className = 'home-watch-row';
    row.innerHTML = `
      <div class="home-watch-icon">
        <img src="https://prevedere.platarium.com/logo/PlatariumWalletCLI.png" alt="" width="22" height="22" />
      </div>
      <div class="home-watch-main">
        <span class="home-watch-name mono" title="${tx.hash || ''}">${shortHash(tx.hash)}</span>
        <span class="home-watch-sub">${formatTxAge(tx.timestamp, t)}</span>
      </div>
      <div class="home-watch-right">
        <span class="home-watch-price">${sign}${formatUplpAsPlp(tx.value ?? ZERO_BALANCE, 8)} ${selectedAsset}</span>
        <span class="home-watch-change home-watch-change--${changeClass}">${
          dir === 'in' ? t('asset.received') : dir === 'out' ? t('asset.sent') : t('asset.self')
        }</span>
      </div>
    `;
    list.appendChild(row);
  }
}

function renderAssetPage(data) {
  assetPageData = data;
  if (!selectedAsset) return;

  const balEl = $('asset-page-balance');
  const symEl = $('asset-page-symbol');
  const titleEl = $('asset-page-title');
  if (symEl) symEl.textContent = selectedAsset;
  if (titleEl) titleEl.textContent = selectedAsset;
  if (balEl) balEl.textContent = formatBalanceDisplay(data.balance);

  const change = compute24hChange(data.balance, data.transactions, data.address, selectedAsset);
  const changeEl = $('asset-page-change');
  if (changeEl) {
    changeEl.classList.toggle('home-change-pill--down', !change.positive);
    const sign = change.positive ? '+' : '−';
    changeEl.textContent = `${sign}${change.label}% ${t('home.last24h')}`;
  }

  renderAssetChart(data);
  renderAssetTransactions(data);

  const addrEl = $('asset-receive-address');
  if (addrEl) addrEl.textContent = data.address;
  if (receivePanelOpen) {
    renderReceiveQr($('asset-receive-qr'), data.address);
  }

  requestAnimationFrame(() => {
    syncAssetHeroHeight({ animate: receivePanelOpen });
  });
}

function getActiveAssetHeroPanel() {
  const stage = $('asset-hero-slider')?.querySelector('.asset-hero-stage');
  if (!stage) return null;
  return receivePanelOpen
    ? stage.querySelector('.asset-hero-panel--receive')
    : stage.querySelector('.asset-hero-panel--chart');
}

function syncAssetHeroHeight({ animate = true } = {}) {
  const slider = $('asset-hero-slider');
  const panel = getActiveAssetHeroPanel();
  if (!slider || !panel) return;

  if (!animate) {
    slider.style.transition = 'none';
  }

  slider.style.height = `${panel.scrollHeight}px`;

  if (!animate) {
    slider.offsetHeight;
    slider.style.transition = '';
  }
}

function setReceivePanel(open, trigger = null) {
  const stage = document.querySelector('.asset-hero-stage');
  const chartPanel = stage?.querySelector('.asset-hero-panel--chart');
  const receivePanel = stage?.querySelector('.asset-hero-panel--receive');
  const slider = $('asset-hero-slider');
  const follow = $('asset-page-follow');
  const receiveBtn = $('btn-asset-receive');

  if (open === receivePanelOpen) return;

  const direction =
    getSlideDirection(open ? 'asset' : 'receive', open ? 'receive' : 'asset', trigger) ?? 'left';

  const finish = () => {
    receivePanelOpen = open;
    slider?.classList.toggle('asset-hero-slider--receive', open);
    follow?.classList.toggle('asset-page-follow--receive', open);
    receiveBtn?.classList.toggle('home-quick-btn--active', open);
    receiveBtn?.setAttribute('aria-pressed', open ? 'true' : 'false');
    if (open && assetPageData?.address) {
      renderReceiveQr($('asset-receive-qr'), assetPageData.address);
    }
    $('asset-receive-copied')?.classList.add('hidden');
    requestAnimationFrame(() => {
      syncAssetHeroHeight({ animate: true });
    });
  };

  if (stage && chartPanel && receivePanel && direction) {
    const outgoing = open ? chartPanel : receivePanel;
    const incoming = open ? receivePanel : chartPanel;
    runSlideTransition(stage, outgoing, incoming, direction, finish);
    return;
  }

  finish();
}

async function refreshAssetsPage() {
  const listEl = $('assets-list');
  if (!listEl) return;

  let data = homePageData;
  if (!data?.address) {
    const wid = $('wallet-select').value;
    const wallets = await api({ method: 'listWallets' });
    const w = wallets.find((x) => x.id === wid);
    if (!w) {
      renderAssetsList(listEl, [], t);
      return;
    }
    try {
      data = await fetchAddressProfile(w.address);
      homePageData = data;
    } catch {
      data = { address: w.address, balance: ZERO_BALANCE, transactions: [] };
    }
  }

  const assets = collectWalletAssets(data.address, data.balance, data.transactions);
  renderAssetsList(listEl, assets, t);
}

async function refreshActivityPage() {
  const listEl = $('activity-tx-list');
  if (!listEl) return;

  let data = homePageData;
  if (!data?.address) {
    const wid = $('wallet-select').value;
    const wallets = await api({ method: 'listWallets' });
    const w = wallets.find((x) => x.id === wid);
    if (!w) {
      renderActivityList(listEl, '', [], t, getLocale());
      return;
    }
    try {
      data = await fetchAddressProfile(w.address);
      homePageData = data;
    } catch {
      data = { address: w.address, balance: ZERO_BALANCE, transactions: [] };
    }
  }

  renderActivityList(listEl, data.address, data.transactions, t, getLocale());
}

async function openAssetsPage(trigger = null) {
  switchView('assets', { trigger });
  await refreshAssetsPage();
}

function closeAssetsPage(trigger = null) {
  switchView('wallet', { trigger: trigger ?? $('btn-assets-back') });
}

async function openActivityPage(trigger = null) {
  switchView('activity', { trigger: trigger ?? $('btn-home-see-activity') });
  await refreshActivityPage();
}

function closeActivityPage(trigger = null) {
  switchView('wallet', { trigger: trigger ?? $('btn-activity-back') });
}

async function openAssetPage(asset, { openReceive = false, openSend = false, trigger = null } = {}) {
  selectAsset(asset);
  resetAssetFlowState();

  if (openSend) {
    const txAsset = $('tx-asset');
    if (txAsset) txAsset.value = asset;
    const display = $('send-asset-display');
    if (display) display.textContent = asset;
    updateMemoFieldVisibility();
    const wid = $('wallet-select').value;
    const wallets = await api({ method: 'listWallets' });
    const w = wallets.find((x) => x.id === wid);
    if (w) await syncSendAccountState(w.address);
  }

  const targetView = openSend ? 'send' : 'asset';

  if (openReceive && homePageData?.address) {
    renderAssetPage(homePageData);
  } else {
    const balEl = $('asset-page-balance');
    if (balEl) balEl.textContent = '…';
    const txList = $('asset-tx-list');
    if (txList) txList.innerHTML = `<p class="home-watch-empty">${t('asset.loading')}</p>`;
  }

  await switchViewSettled(targetView, { trigger });

  if (openReceive) {
    setReceivePanel(true, trigger);
  }

  const wid = $('wallet-select').value;
  const wallets = await api({ method: 'listWallets' });
  const w = wallets.find((x) => x.id === wid);
  if (!w) {
    renderAssetPage({ address: '', balance: ZERO_BALANCE, transactions: [] });
    if (openReceive && !receivePanelOpen) setReceivePanel(true, trigger);
    return;
  }

  try {
    const profile = await fetchAddressProfile(w.address);
    renderAssetPage(profile);
    if (!openReceive) syncAssetHeroHeight({ animate: false });
    if (asset === 'PLP') renderHomePage(profile, w.name);
  } catch {
    renderAssetPage({ address: w.address, balance: ZERO_BALANCE, transactions: [] });
    if (!openReceive) syncAssetHeroHeight({ animate: false });
  }
}

function closeAssetPage(trigger = null) {
  selectAsset(null);
  resetAssetFlowState();
  assetPageData = null;
  $('asset-hero-slider')?.style.removeProperty('height');
  switchView('wallet', { trigger: trigger ?? $('btn-asset-back') });
  void refreshHomePage();
}

function exitSendToWallet(trigger = null) {
  resetAssetFlowState();
  selectAsset(null);
  assetPageData = null;
  $('asset-hero-slider')?.style.removeProperty('height');
  switchView('wallet', { trigger: trigger ?? document.querySelector('.nav-item[data-tab="wallet"]') });
  void refreshHomePage();
}

async function openSendFlow(trigger = null) {
  if (!selectedAsset) return;
  if (receivePanelOpen) resetReceivePanelState();
  const txAsset = $('tx-asset');
  if (txAsset) txAsset.value = selectedAsset;
  const display = $('send-asset-display');
  if (display) display.textContent = selectedAsset;
  updateMemoFieldVisibility();
  const wid = $('wallet-select').value;
  const wallets = await api({ method: 'listWallets' });
  const w = wallets.find((x) => x.id === wid);
  if (w) await syncSendAccountState(w.address);
  switchView('send', { trigger: trigger ?? $('btn-asset-send') });
}

function closeSendFlow(trigger = null) {
  exitSendToWallet(trigger);
}

function switchView(view, options = {}) {
  const { trigger = null, slideDirection: explicitDirection = null, onSettled = null } = options;
  if (!['wallet', 'assets', 'activity', 'asset', 'send', 'settings'].includes(view)) view = 'wallet';

  const prevView = currentView;
  const settle = () => {
    finalizePanelVisibility(view);
    onSettled?.();
  };

  if (prevView === view) {
    settle();
    return;
  }

  const slideDirection = explicitDirection ?? getSlideDirection(prevView, view, trigger);

  applyViewMeta(view);

  if (isAssetFlowView(prevView) && isAssetFlowView(view) && slideDirection) {
    primeAssetFlowShell(view, { forInnerTransition: true });
    const stage = document.querySelector('.asset-send-flow-stage');
    runSlideTransition(
      stage,
      resolveViewPanelEl(prevView),
      resolveViewPanelEl(view),
      slideDirection,
      settle,
    );
    return;
  }

  if (isAssetFlowView(view)) {
    primeAssetFlowShell(view);
  }

  const outgoing = resolveOuterPanelEl(prevView);
  const incoming = resolveOuterPanelEl(view);

  if (slideDirection && outgoing && incoming && outgoing !== incoming) {
    runSlideTransition(
      document.querySelector('.scroll-region'),
      outgoing,
      incoming,
      slideDirection,
      settle,
    );
    return;
  }

  settle();
}

function switchViewSettled(view, options = {}) {
  return new Promise((resolve) => {
    switchView(view, { ...options, onSettled: resolve });
  });
}

function switchTab(tab, trigger = null) {
  const overlayView = currentView === 'send' || currentView === 'asset';
  const listView = currentView === 'assets' || currentView === 'activity';

  if (tab === 'assets') {
    if (currentView === 'assets') {
      void refreshAssetsPage();
      return;
    }
    if (overlayView) {
      resetAssetFlowState();
      selectAsset(null);
      assetPageData = null;
      $('asset-hero-slider')?.style.removeProperty('height');
    }
    void openAssetsPage(trigger);
    return;
  }

  if (tab === 'wallet' && (overlayView || listView)) {
    if (currentView === 'send') {
      closeSendFlow(trigger);
    } else if (currentView === 'asset') {
      closeAssetPage(trigger);
    } else if (currentView === 'assets') {
      closeAssetsPage(trigger);
    } else {
      closeActivityPage(trigger);
    }
    return;
  }

  if (overlayView && tab !== 'wallet') {
    resetAssetFlowState();
    selectAsset(null);
    assetPageData = null;
    $('asset-hero-slider')?.style.removeProperty('height');
    switchView(tab, { trigger });
    return;
  }

  switchView(tab, { trigger });
  if (tab === 'wallet') void refreshHomePage();
}

$('btn-unlock').onclick = async () => {
  setUnlockFeedback('', '');
  try {
    const password = $('unlock-pass').value;
    await api({
      method: 'unlock',
      params: { password },
    });
    await rememberUnlockPassword(password);
    await pinLockoutRecordSuccess();
    $('unlock-pass').value = '';
    await refreshUnlockState();
  } catch (e) {
    setUnlockFeedback('err', e.message || 'Wrong password');
  }
};

$('btn-lock').onclick = async () => {
  hideSeedReveal();
  await clearCreateBackup();
  cachedUnlockPassword = null;
  await api({ method: 'lock' });
  $('balance-display').textContent = ZERO_BALANCE;
  const mir = $('dash-asset-native-bal');
  if (mir) mir.textContent = ZERO_BALANCE;
  assetPageData = null;
  selectedAsset = null;
  await refreshUnlockState();
};

$('btn-save-rpc').onclick = async () => {
  await api({
    method: 'setRpcUrl',
    params: { rpcBaseUrl: $('rpc-url').value.trim() },
  });
  updateNetworkPill();
};

$('rpc-url').addEventListener('change', updateNetworkPill);
$('rpc-url').addEventListener('input', updateNetworkPill);

$('wallet-select').onchange = async () => {
  await setSelectedId($('wallet-select').value);
  await refreshWallets();
  await refreshHomePage();
  if (currentView === 'asset' && selectedAsset) {
    await openAssetPage(selectedAsset);
  }
  if (currentView === 'send') {
    const wid = $('wallet-select').value;
    const wallets = await api({ method: 'listWallets' });
    const w = wallets.find((x) => x.id === wid);
    if (w) await syncSendAccountState(w.address);
  }
};

$('btn-home-account')?.addEventListener('click', (e) => {
  e.stopPropagation();
  void openAccountPickerWithDefaults();
});

$('home-profile-main')?.addEventListener('click', (e) => {
  if (e.target.closest('#btn-home-copy-addr')) return;
  void openAccountPickerWithDefaults();
});

async function openAccountPickerWithDefaults() {
  await openAccountPicker();
}

async function prepareSettingsCreateForm() {
  const nameInput = $('new-name');
  if (nameInput && !nameInput.value.trim()) {
    nameInput.value = await suggestNextAccountName();
  }
  const seedInput = $('new-seed');
  if (!seedInput) return;
  try {
    await ensureUnlocked();
    const wallets = await api({ method: 'listWallets' });
    if (!wallets.length) {
      seedInput.value = '0';
      return;
    }
    const sourceWalletId = (await getSelectedId()) || wallets[0].id;
    const r = await api({ method: 'getNextSeedIndex', params: { sourceWalletId } });
    seedInput.value = String(r.seedIndex);
  } catch {
    const wallets = await api({ method: 'listWallets' }).catch(() => []);
    seedInput.value = String(wallets.length);
  }
}

async function onAccountSwitched() {
  if (currentView === 'asset' && selectedAsset) {
    await openAssetPage(selectedAsset);
  }
}

$('btn-home-copy-addr')?.addEventListener('click', async () => {
  const wid = $('wallet-select').value;
  const wallets = await api({ method: 'listWallets' });
  const w = wallets.find((x) => x.id === wid);
  const text = w?.address;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    const chip = $('btn-home-copy-addr');
    const prev = $('home-addr-short')?.textContent;
    if ($('home-addr-short')) $('home-addr-short').textContent = t('wallet.copied');
    setTimeout(() => {
      if ($('home-addr-short') && prev) $('home-addr-short').textContent = prev;
    }, 1600);
    void chip;
  } catch {
    /* ignore */
  }
});

$('btn-home-refresh')?.addEventListener('click', () => void refreshHomePage());
$('btn-home-receive')?.addEventListener('click', (e) =>
  void openAssetPage('PLP', { openReceive: true, trigger: e.currentTarget }),
);
$('btn-home-send')?.addEventListener('click', (e) => {
  void openAssetPage('PLP', { openSend: true, trigger: e.currentTarget });
});
$('btn-home-more')?.addEventListener('click', (e) => switchTab('settings', e.currentTarget));
$('btn-home-qr')?.addEventListener('click', (e) =>
  void openAssetPage('PLP', { openReceive: true, trigger: e.currentTarget }),
);
$('btn-home-see-assets')?.addEventListener('click', (e) => void openAssetsPage(e.currentTarget));
$('btn-home-see-activity')?.addEventListener('click', (e) => void openActivityPage(e.currentTarget));
$('btn-activity-back')?.addEventListener('click', (e) => closeActivityPage(e.currentTarget));
$('btn-assets-back')?.addEventListener('click', (e) => closeAssetsPage(e.currentTarget));
$('assets-list')?.addEventListener('click', (e) => {
  const row = e.target.closest('[data-asset]');
  if (!row?.dataset.asset) return;
  void openAssetPage(row.dataset.asset, { trigger: row });
});

$('btn-delete').onclick = async () => {
  const id = $('wallet-select').value;
  if (
    !id ||
    !confirm(t('settings.removeConfirm'))
  ) {
    return;
  }
  await api({ method: 'deleteWallet', params: { id } });
  await setSelectedId(null);
  await refreshWallets();
  await refreshHeroBalance();
};

$('btn-create').onclick = async () => {
  const errEl = $('create-err');
  if (errEl) errEl.textContent = '';
  try {
    await ensureUnlocked();
    const name = $('new-name').value.trim() || 'Account';
    const wallets = await api({ method: 'listWallets' });
    const sourceWalletId = (await getSelectedId()) || wallets[0]?.id;
    const seedIndex = Number($('new-seed').value);
    const params = {
      name,
      seedIndex: Number.isFinite(seedIndex) ? seedIndex : undefined,
      sourceWalletId,
    };
    const r =
      wallets.length > 0
        ? await api({ method: 'addAccount', params })
        : await api({
            method: 'createWallet',
            params: { name, seedIndex: params.seedIndex ?? 0 },
          });
    if (wallets.length === 0) {
      await saveCreateBackup(r.wallet);
      const details = $('create-backup-details');
      if (details) details.open = true;
    }
    await setSelectedId(r.wallet.id);
    $('wallet-select').value = r.wallet.id;
    await refreshCreateBackupPanel();
    $('new-name').value = '';
    await prepareSettingsCreateForm();
    await refreshWallets();
    await refreshHeroBalance();
  } catch (e) {
    if (errEl) errEl.textContent = e.message;
  }
};

$('create-backup-details')?.addEventListener('toggle', (e) => {
  if (e.currentTarget.open) void refreshCreateBackupPanel();
});

$('btn-restore').onclick = async () => {
  $('restore-err').textContent = '';
  try {
    await ensureUnlocked();
    const r = await api({
      method: 'restoreWallet',
      params: {
        name: $('rest-name').value.trim() || 'Imported',
        mnemonic: readMnemonicFromWordInputs('rest-mnemonic-a', 'rest-mnemonic-b'),
        alphanumeric: $('rest-alpha').value.trim(),
        seedIndex: Number($('rest-seed').value) || 0,
      },
    });
    clearMnemonicWordInputs('rest-mnemonic-a', 'rest-mnemonic-b');
    $('rest-alpha').value = '';
    await setSelectedId(r.wallet.id);
    $('wallet-select').value = r.wallet.id;
    await refreshWallets();
    await refreshHeroBalance();
  } catch (e) {
    $('restore-err').textContent = e.message;
  }
};

async function runDiagnosticsOutput(run) {
  const el = $('network-out');
  if (!el) return;
  const isFirstShow = el.classList.contains('hidden');
  if (!isFirstShow) {
    el.classList.add('code-block--loading');
    el.setAttribute('aria-busy', 'true');
  }
  try {
    el.textContent = await run();
    el.classList.remove('hidden');
  } catch (e) {
    el.textContent = e.message || String(e);
    el.classList.remove('hidden');
  } finally {
    el.classList.remove('code-block--loading');
    el.setAttribute('aria-busy', 'false');
  }
}

$('btn-balance').onclick = async () => {
  await runDiagnosticsOutput(async () => {
    const wid = $('wallet-select').value;
    const wallets = await api({ method: 'listWallets' });
    const w = wallets.find((x) => x.id === wid);
    if (!w) return t('settings.diagSelectAccount');
    const bal = await api({
      method: 'rpc',
      params: { path: `/pg-bal/${encodeURIComponent(w.address)}` },
    });
    return JSON.stringify(bal, null, 2);
  });
};

$('btn-status').onclick = async () => {
  await runDiagnosticsOutput(async () => {
    const st = await api({
      method: 'rpc',
      params: { path: '/rpc/status' },
    });
    return JSON.stringify(st, null, 2);
  });
};

$('btn-sign-send').onclick = async () => {
  $('send-err').textContent = '';
  $('send-tx-details')?.classList.add('hidden');
  const wid = $('wallet-select').value;
  const wallets = await api({ method: 'listWallets' });
  const w = wallets.find((x) => x.id === wid);
  if (!w) {
    $('send-err').textContent = t('send.selectAccount');
    return;
  }
  const to = $('tx-to').value.trim();
  if (!to) {
    $('send-err').textContent = t('send.recipientRequired');
    return;
  }
  const asset = $('tx-asset').value.trim() || 'PLP';
  const memoInput = $('tx-memo')?.value?.trim() || '';
  const writes = assetSupportsMemoTag(asset) ? memoToWrites(memoInput) : [];
  try {
    const { feeSpendable } = await syncSendAccountState(w.address);
    const nonce = Number($('tx-nonce').value);
    if (!Number.isFinite(nonce) || nonce < 0) {
      $('send-err').textContent = t('send.invalidNonce');
      return;
    }
    const feeUplp = Number($('tx-fee').value.trim());
    if (!Number.isFinite(feeUplp) || feeUplp < 1) {
      $('send-err').textContent = t('send.invalidFee');
      return;
    }
    if (feeUplp > feeSpendable) {
      $('send-err').textContent = t('send.insufficientFee', {
        required: String(feeUplp),
        available: String(feeSpendable),
      });
      return;
    }
    const signed = await api({
      method: 'signGatewayTx',
      params: {
        walletId: wid,
        tx: {
          from: w.address,
          to,
          asset,
          amount: $('tx-amount').value.trim(),
          amountIsPlp: !asset || asset === 'PLP' || !String(asset).startsWith('Token:'),
          fee_uplp: $('tx-fee').value.trim(),
          nonce,
          reads: [],
          writes,
        },
      },
    });
    const body = { ...signed };
    delete body._dual;
    const out = await api({
      method: 'rpc',
      params: {
        path: '/pg-sendtx',
        method: 'POST',
        body,
      },
    });
    renderSendTransactionDetails(body, out);
    await refreshHeroBalance();
    if (currentView === 'send' && selectedAsset && assetPageData) {
      try {
        const wid2 = $('wallet-select').value;
        const wallets2 = await api({ method: 'listWallets' });
        const w2 = wallets2.find((x) => x.id === wid2);
        if (w2) {
          const profile = await fetchAddressProfile(w2.address);
          renderAssetPage(profile);
        }
      } catch {
        /* ignore refresh errors */
      }
    }
  } catch (e) {
    $('send-err').textContent = e.message;
  }
};

$('btn-copy-memo')?.addEventListener('click', () => void copyMemoTag());
$('btn-reveal-seed')?.addEventListener('click', () => void revealSeedPhrase());
$('btn-hide-seed')?.addEventListener('click', hideSeedReveal);
$('btn-copy-seed')?.addEventListener('click', () => {
  void copySeedRevealText(revealedWalletSecrets?.mnemonic || '', t('settings.phraseCopied'));
});
$('btn-copy-alpha')?.addEventListener('click', () => {
  void copySeedRevealText(revealedWalletSecrets?.alphanumeric || '', t('settings.alphaCopied'));
});
$('seed-reveal-pass')?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') void revealSeedPhrase();
});
$('tx-asset')?.addEventListener('input', updateMemoFieldVisibility);
$('tx-asset')?.addEventListener('change', updateMemoFieldVisibility);
updateMemoFieldVisibility();

document.querySelectorAll('.home-asset-card, .asset-row-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const asset = btn.dataset.asset;
    if (!asset) return;
    void openAssetPage(asset, { trigger: btn });
  });
});

$('btn-asset-back')?.addEventListener('click', (e) => closeAssetPage(e.currentTarget));
$('btn-asset-send')?.addEventListener('click', (e) => openSendFlow(e.currentTarget));
$('btn-asset-receive')?.addEventListener('click', (e) =>
  setReceivePanel(!receivePanelOpen, e.currentTarget),
);
$('btn-receive-close')?.addEventListener('click', (e) => setReceivePanel(false, e.currentTarget));
$('btn-asset-copy-addr')?.addEventListener('click', async () => {
  const text = assetPageData?.address || $('asset-receive-address')?.textContent?.trim();
  if (!text) return;
  const toast = $('asset-receive-copied');
  try {
    await navigator.clipboard.writeText(text);
    if (toast) {
      toast.textContent = t('wallet.copied');
      toast.classList.remove('hidden');
      requestAnimationFrame(() => syncAssetHeroHeight({ animate: true }));
      setTimeout(() => {
        toast.classList.add('hidden');
        requestAnimationFrame(() => syncAssetHeroHeight({ animate: true }));
      }, 2000);
    }
  } catch {
    if (toast) {
      toast.textContent = t('settings.copyFailed');
      toast.classList.remove('hidden');
      requestAnimationFrame(() => syncAssetHeroHeight({ animate: true }));
      setTimeout(() => {
        toast.textContent = t('wallet.copied');
        toast.classList.add('hidden');
        requestAnimationFrame(() => syncAssetHeroHeight({ animate: true }));
      }, 2600);
    }
  }
});

document.querySelectorAll('.chart-range-btn').forEach((btn) => {
  btn.addEventListener('click', () => setChartRange(btn.dataset.range || '7d'));
});

$('btn-send-back')?.addEventListener('click', (e) => closeSendFlow(e.currentTarget));

document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.onclick = () => switchTab(btn.dataset.tab, btn);
});

initSettingsNavigation();

initAccountPicker({
  $,
  t,
  api,
  setSelectedId,
  refreshWallets,
  refreshHomePage,
  getSelectedId,
  saveCreateBackup,
  ensureUnlocked,
  updateHomeProfile,
  onAccountChanged: onAccountSwitched,
});

mountMnemonicWordInputs('rest-mnemonic-a', 'rest-mnemonic-b');

const siteAuthAllow = $('site-auth-allow');
const siteAuthDeny = $('site-auth-deny');
if (siteAuthAllow) {
  siteAuthAllow.onclick = async () => {
    const p = await readSiteAuthPrompt();
    if (!p?.id) return;
    try {
      await api({
        method: 'respondMessengerSiteAuth',
        params: { id: p.id, approved: true },
      });
    } catch (e) {
      console.error(e);
    }
    $('site-auth-overlay')?.classList.add('hidden');
  };
}
if (siteAuthDeny) {
  siteAuthDeny.onclick = async () => {
    const p = await readSiteAuthPrompt();
    if (!p?.id) return;
    try {
      await api({
        method: 'respondMessengerSiteAuth',
        params: { id: p.id, approved: false },
      });
    } catch (e) {
      console.error(e);
    }
    $('site-auth-overlay')?.classList.add('hidden');
  };
}

chrome.storage.session.onChanged.addListener((changes, area) => {
  if (area !== 'session') return;
  if (changes.messengerSiteAuthPrompt) {
    void maybeShowSiteAuthOverlay();
    void updateUnlockSubtitle();
  }
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === 'platarium_site_auth_pending') {
    void maybeShowSiteAuthOverlay();
  }
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    void refreshUnlockState();
    void maybeShowSiteAuthOverlay();
  }
});

window.addEventListener('focus', () => void maybeShowSiteAuthOverlay());

window.setInterval(() => void refreshLockoutBanner(), 500);

$('btn-open-onboarding')?.addEventListener('click', () => {
  void openOnboardingTab('#/onboarding');
});

function setLocaleDropdownOpen(open) {
  const trigger = $('locale-select-trigger');
  const list = $('locale-list');
  if (!trigger || !list) return;
  trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
  list.classList.toggle('hidden', !open);
}

function syncLocaleListSelection(locale) {
  const list = $('locale-list');
  const valueEl = $('locale-select-value');
  if (valueEl) valueEl.textContent = LANGUAGE_LABELS[locale] ?? locale;
  if (!list) return;
  for (const btn of list.querySelectorAll('.locale-option')) {
    const active = btn.dataset.locale === locale;
    btn.classList.toggle('locale-option--active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  }
}

function renderLocaleList() {
  const list = $('locale-list');
  if (!list) return;
  list.replaceChildren();
  for (const code of LOCALES) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'locale-option';
    btn.dataset.locale = code;
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', 'false');

    const label = document.createElement('span');
    label.className = 'locale-option-label';
    label.textContent = LANGUAGE_LABELS[code] ?? code;

    btn.append(label);
    btn.addEventListener('click', () => void selectLocale(code));
    li.appendChild(btn);
    list.appendChild(li);
  }
}

async function selectLocale(locale) {
  if (locale === getLocale()) {
    setLocaleDropdownOpen(false);
    return;
  }
  await api({ method: 'setLocale', params: { locale } });
  setLocale(locale);
  syncLocaleListSelection(locale);
  setLocaleDropdownOpen(false);
  void updateUnlockSubtitle();
  updateNetworkPill();
  if (!$('panel-unlock').classList.contains('hidden')) {
    renderPinKeypad();
  }
}

async function initLocale() {
  renderLocaleList();
  const s = await api({ method: 'getSettings' });
  setLocale(s.locale || 'en');
  syncLocaleListSelection(getLocale());
}

$('locale-select-trigger')?.addEventListener('click', (e) => {
  e.stopPropagation();
  const trigger = $('locale-select-trigger');
  const open = trigger?.getAttribute('aria-expanded') === 'true';
  setLocaleDropdownOpen(!open);
});

document.addEventListener('click', (e) => {
  const root = $('locale-select');
  if (!root || root.contains(e.target)) return;
  setLocaleDropdownOpen(false);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setLocaleDropdownOpen(false);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !changes.wallets) return;
  const newWallets = changes.wallets.newValue;
  if (Array.isArray(newWallets) && newWallets.length > 0) {
    chrome.storage.session.remove(ONBOARDING_OPENED_KEY).catch(() => {});
  }
  void refreshUnlockState();
});

void initLocale().then(() => refreshUnlockState());
