/** Idle lock. The stay button keeps the open session. Missing it locks the wallet. */
import { t } from '../i18n/index.js';
import { api } from './api.js';
import { $ } from './dom.js';
import { session } from './session.js';

const IDLE_MS = 60000;
const STAY_MS = 5000;

let lastActivity = 0;
let promptAt = 0;
let promptOpen = false;
let locking = false;
let timer = 0;
let listening = false;

function walletOpen() {
  const main = $('panel-main');
  return Boolean(main && !main.classList.contains('hidden'));
}

function siteAuthOpen() {
  const auth = $('site-auth-overlay');
  return Boolean(auth && !auth.classList.contains('hidden'));
}

function hidePrompt() {
  promptOpen = false;
  promptAt = 0;
  $('stay-lock')?.classList.add('hidden');
}

function paintPrompt() {
  const title = $('stay-lock-title');
  const body = $('stay-lock-body');
  const count = $('stay-lock-count');
  const button = $('btn-stay-lock');
  if (title) title.textContent = t('autoLock.title');
  if (body) body.textContent = t('autoLock.body');
  if (button) button.textContent = t('autoLock.stay');
  const left = Math.max(0, STAY_MS - (Date.now() - promptAt));
  const seconds = Math.max(1, Math.ceil(left / 1000));
  const label = t('autoLock.leaving', { seconds });
  if (count) count.textContent = label;
  const meter = $('stay-lock-meter');
  const bar = $('stay-lock-bar');
  const ratio = Math.min(1, left / STAY_MS);
  if (bar) bar.style.transform = `scaleX(${ratio})`;
  if (meter) {
    meter.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
    meter.setAttribute('aria-valuetext', label);
  }
}

function showPrompt() {
  promptOpen = true;
  promptAt = Date.now();
  $('stay-lock')?.classList.remove('hidden');
  paintPrompt();
}

function noteActivity() {
  if (promptOpen || locking) return;
  lastActivity = Date.now();
}

function onActivity() {
  if (!walletOpen() || siteAuthOpen()) return;
  noteActivity();
}

export function watchAutoLock() {
  if (!listening) {
    listening = true;
    document.addEventListener('pointerdown', onActivity, true);
    document.addEventListener('keydown', onActivity, true);
    document.addEventListener('scroll', onActivity, true);
    $('btn-stay-lock')?.addEventListener('click', () => {
      hidePrompt();
      lastActivity = Date.now();
    });
  }
  if (!timer) timer = window.setInterval(step, 200);
  if (!lastActivity) lastActivity = Date.now();
}

export function markWalletActive() {
  hidePrompt();
  lastActivity = Date.now();
}

export async function lockWallet() {
  if (locking) return;
  locking = true;
  hidePrompt();
  try {
    session.hideSeedReveal();
    await session.clearCreateBackup();
    session.cachedUnlockPassword = null;
    await api({ method: 'lock' });
    const balance = $('balance-display');
    if (balance) balance.textContent = session.ZERO_BALANCE;
    const mirrored = $('dash-asset-native-bal');
    if (mirrored) mirrored.textContent = session.ZERO_BALANCE;
    session.assetPageData = null;
    session.selectedAsset = null;
    await session.refreshUnlockState();
  } finally {
    locking = false;
    lastActivity = Date.now();
  }
}

function step() {
  if (locking) return;
  if (!walletOpen() || siteAuthOpen()) {
    hidePrompt();
    lastActivity = Date.now();
    return;
  }
  if (!promptOpen) {
    if (lastActivity && Date.now() - lastActivity >= IDLE_MS) showPrompt();
    return;
  }
  const left = STAY_MS - (Date.now() - promptAt);
  if (left <= 0) {
    void lockWallet();
    return;
  }
  paintPrompt();
}

Object.assign(session, {
  watchAutoLock,
  markWalletActive,
  lockWallet,
});
