/** PIN keypad and unlock lockout. */
import { session } from './session.js';
import { $ } from './dom.js';
import { api } from './api.js';
import { t } from '../i18n/index.js';
import { closeAccountPicker } from './account-picker.js';

export function shuffleDigits(seed) {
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

export function randomLayoutSeed() {
  const u = new Uint32Array(1);
  crypto.getRandomValues(u);
  return u[0] >>> 0;
}

export async function readLockout() {
  const { [session.LOCKOUT_KEY]: raw } = await chrome.storage.local.get(session.LOCKOUT_KEY);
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

export async function pinLockoutRemainingMs() {
  const s = await session.readLockout();
  return Math.max(0, s.lockUntil - Date.now());
}

export async function pinLockoutRecordSuccess() {
  await chrome.storage.local.set({
    [session.LOCKOUT_KEY]: { failCount: 0, lockUntil: 0, backoffExp: 0 },
  });
}

export async function pinLockoutRecordFailure() {
  const now = Date.now();
  let s = await session.readLockout();
  if (now < s.lockUntil) {
    return {
      lockedNow: false,
      lockDurationSec: Math.ceil((s.lockUntil - now) / 1000),
    };
  }
  s = { ...s, failCount: s.failCount + 1 };
  if (s.failCount < session.FAILS_BEFORE_LOCK) {
    await chrome.storage.local.set({ [session.LOCKOUT_KEY]: s });
    return { lockedNow: false, lockDurationSec: 0 };
  }
  const lockDurationSec = session.BASE_LOCK_SEC * 2 ** s.backoffExp;
  await chrome.storage.local.set({
    [session.LOCKOUT_KEY]: {
      failCount: 0,
      lockUntil: now + lockDurationSec * 1000,
      backoffExp: s.backoffExp + 1,
    },
  });
  return { lockedNow: true, lockDurationSec };
}

export async function rememberUnlockPassword(password) {
  if (password) session.cachedUnlockPassword = password;
}

export async function ensureUnlocked() {
  const r = await api({ method: 'isUnlocked' });
  if (r.unlocked) return;

  if (session.cachedUnlockPassword) {
    try {
      await api({ method: 'unlock', params: { password: session.cachedUnlockPassword } });
      const again = await api({ method: 'isUnlocked' });
      if (again.unlocked) return;
    } catch {
      session.cachedUnlockPassword = null;
    }
  }

  closeAccountPicker();
  await session.refreshUnlockState();
  throw new Error(t('settings.walletLocked'));
}

export function setUnlockFeedback(kind, text) {
  const el = $('unlock-feedback');
  el.textContent = text;
  el.className = 'unlock-feedback';
  if (kind === 'warn') el.classList.add('unlock-feedback--warn');
  else if (kind === 'err') el.classList.add('unlock-feedback--err');
}

export function updatePinDots() {
  const el = $('pin-dots');
  if (!el) return;
  if (session.pinValue.length === 0) {
    el.textContent = '· · · ·';
    el.classList.add('pin-dots--empty');
    el.classList.remove('pin-dots--long');
  } else {
    el.classList.remove('pin-dots--empty');
    el.classList.toggle('pin-dots--long', session.pinValue.length > 10);
    el.textContent = '\u2022'.repeat(session.pinValue.length);
  }
}

export function updateKeypadDisabled() {
  const busy = session.pinBusy;
  const mount = $('pin-keypad');
  if (!mount) return;
  mount.querySelectorAll('.pin-key').forEach((btn) => {
    const needsDigits = btn.classList.contains('pin-key-ok');
    btn.disabled = busy || (needsDigits && session.pinValue.length < session.PIN_MIN);
  });
}

export function renderPinKeypad() {
  const mount = $('pin-keypad');
  if (!mount) return;
  mount.innerHTML = '';
  const order = session.shuffleDigits(session.layoutKey);
  const first9 = order.slice(0, 9);
  const last = order[9];

  const grid = document.createElement('div');
  grid.className = 'pin-keypad-grid';
  for (const d of first9) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pin-key';
    btn.textContent = String(d);
    btn.addEventListener('click', () => session.appendPinDigit(d));
    grid.appendChild(btn);
  }

  const rowLast = document.createElement('div');
  rowLast.className = 'pin-keypad-row-last';
  const sp1 = document.createElement('button');
  sp1.type = 'button';
  sp1.className = 'pin-key pin-key-ok';
  sp1.textContent = t('pin.ok');
  sp1.addEventListener('click', () => session.maybeAttemptPinUnlock());
  const mid = document.createElement('button');
  mid.type = 'button';
  mid.className = 'pin-key';
  mid.textContent = String(last);
  mid.addEventListener('click', () => session.appendPinDigit(last));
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
  back.addEventListener('click', session.backspacePin);

  mount.appendChild(grid);
  mount.appendChild(rowLast);
  mount.appendChild(back);
  session.updateKeypadDisabled();
}

export function appendPinDigit(d) {
  if (session.pinBusy) return;
  void (async () => {
    const rem = await session.pinLockoutRemainingMs();
    if (rem > 0) return;
    if (session.pinValue.length >= session.PIN_MAX) return;
    session.pinValue += String(d);
    session.updatePinDots();
    session.updateKeypadDisabled();
  })();
}

export function backspacePin() {
  if (session.pinBusy) return;
  if (session.pinValue.length === 0) return;
  session.pinValue = session.pinValue.slice(0, -1);
  session.updatePinDots();
  session.updateKeypadDisabled();
}

export async function maybeAttemptPinUnlock() {
  if (session.pinValue.length < session.PIN_MIN) return;

  const rem = await session.pinLockoutRemainingMs();
  if (rem > 0) {
    const sec = Math.ceil(rem / 1000);
    session.setUnlockFeedback(
      'warn',
      `Try again in ${Math.floor(sec / 60)} min ${sec % 60} sec`,
    );
    session.pinValue = '';
    session.updatePinDots();
    return;
  }

  const gen = ++session.pinAttemptGen;
  session.pinBusy = true;
  session.updateKeypadDisabled();
  session.setUnlockFeedback('', '');

  try {
    const pwd = session.pinValue;
    await api({ method: 'unlock', params: { password: pwd } });
    await session.rememberUnlockPassword(pwd);
    if (gen !== session.pinAttemptGen) return;
    await session.pinLockoutRecordSuccess();
    session.pinValue = '';
    await session.refreshUnlockState('unlock');
  } catch (e) {
    if (gen !== session.pinAttemptGen) return;
    const fail = await session.pinLockoutRecordFailure();
    if (fail.lockedNow) {
      const s = fail.lockDurationSec;
      session.setUnlockFeedback(
        'warn',
        `Too many attempts. Wait ${Math.floor(s / 60)} min ${s % 60} sec`,
      );
    } else {
      session.setUnlockFeedback('err', e.message || 'Wrong PIN');
    }
    session.pinValue = '';
    session.layoutKey = session.randomLayoutSeed();
    session.renderPinKeypad();
    session.updatePinDots();
  } finally {
    if (gen === session.pinAttemptGen) {
      session.pinBusy = false;
      session.updateKeypadDisabled();
    }
  }
}

export async function refreshLockoutBanner() {
  if ($('panel-unlock').classList.contains('hidden')) return;
  const rem = await session.pinLockoutRemainingMs();
  if (rem > 0) {
    const sec = Math.ceil(rem / 1000);
    session.setUnlockFeedback(
      'warn',
      `Try again in ${Math.floor(sec / 60)} min ${sec % 60} sec`,
    );
  } else {
    const el = $('unlock-feedback');
    if (el.classList.contains('unlock-feedback--warn')) {
      session.setUnlockFeedback('', '');
    }
  }
}

export function initPinGate() {
  session.pinValue = '';
  session.pinBusy = false;
  session.pinAttemptGen += 1;
  session.layoutKey = session.randomLayoutSeed();
  session.setUnlockFeedback('', '');
  session.renderPinKeypad();
  session.updatePinDots();
  void session.updateUnlockSubtitle();
}
Object.assign(session, {
  shuffleDigits,
  randomLayoutSeed,
  readLockout,
  pinLockoutRemainingMs,
  pinLockoutRecordSuccess,
  pinLockoutRecordFailure,
  rememberUnlockPassword,
  ensureUnlocked,
  setUnlockFeedback,
  updatePinDots,
  updateKeypadDisabled,
  renderPinKeypad,
  appendPinDigit,
  backspacePin,
  maybeAttemptPinUnlock,
  refreshLockoutBanner,
  initPinGate,
});
