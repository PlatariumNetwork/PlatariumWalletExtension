/** Messenger site approval while the panel is open. */
import { session } from './session.js';
import { $ } from './dom.js';
import { api } from './api.js';
import { t } from '../i18n/index.js';

export async function readSiteAuthPrompt() {
  const { messengerSiteAuthPrompt } = await chrome.storage.session.get(
    'messengerSiteAuthPrompt',
  );
  return messengerSiteAuthPrompt &&
    typeof messengerSiteAuthPrompt === 'object' &&
    messengerSiteAuthPrompt.id
    ? messengerSiteAuthPrompt
    : null;
}

export async function maybeShowSiteAuthOverlay() {
  const overlay = $('site-auth-overlay');
  const originEl = $('site-auth-origin');
  if (!overlay || !originEl) return;
  const p = await session.readSiteAuthPrompt();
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
    const listed = await api({ method: 'listWallets' });
    const list = Array.isArray(listed) ? listed : [];
    if (list.length > 0 && $('panel-main')?.classList.contains('hidden')) {
      session.showPanel('panel-main');
    }
    originEl.textContent = String(p.origin || p.hostname || '');
    const accountEl = $('site-auth-account');
    if (accountEl) {
      const selectedId = await session.getSelectedId?.();
      const row =
        (selectedId && list.find((item) => item.id === selectedId)) || list[0] || null;
      const name = row?.name ? String(row.name) : '';
      const address = row?.address ? String(row.address) : '';
      accountEl.textContent = [name, address].filter(Boolean).join('\n');
    }
    overlay.classList.remove('hidden');
  } catch {
    overlay.classList.add('hidden');
  }
}

export async function updateUnlockSubtitle() {
  const sub = $('unlock-subtitle');
  if (!sub) return;
  const pending = await session.readSiteAuthPrompt();
  let pendingHint = '';
  if (pending?.origin) {
    pendingHint = t('unlock.pendingSite', {
      site: pending.hostname || pending.origin,
    });
  }
  sub.textContent = pendingHint + t('unlock.enterPin');
}
Object.assign(session, {
  readSiteAuthPrompt,
  maybeShowSiteAuthOverlay,
  updateUnlockSubtitle,
});
