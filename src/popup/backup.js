/** Seed reveal, create-wallet backup, and onboarding. */
import { session } from './session.js';
import { $, escapeHtml } from './dom.js';
import { api } from './api.js';
import { t } from '../i18n/index.js';
import { gramPhraseFromPlatarium } from '../crypto/ton-mnemonic.js';

export function assetSupportsMemoTag(asset) {
  const a = String(asset || 'PLP').trim();
  return a === 'PLP' || a.startsWith('Token:');
}

export function memoToWrites(memo) {
  const m = String(memo || '').trim();
  if (!m) return [];
  return [`${session.MEMO_WRITE_PREFIX}${m}`];
}

export function extractMemoFromWrites(writes) {
  const list = Array.isArray(writes) ? writes : [];
  for (const entry of list) {
    const s = String(entry);
    if (s.toLowerCase().startsWith(session.MEMO_WRITE_PREFIX)) {
      return s.slice(session.MEMO_WRITE_PREFIX.length);
    }
  }
  return null;
}

export function renderMnemonicWordLists(mnemonic, listAId, listBId) {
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

export async function saveCreateBackup(wallet) {
  if (!wallet?.mnemonic) return;
  await chrome.storage.session.set({
    [session.CREATE_BACKUP_SESSION_KEY]: {
      name: wallet.name,
      address: wallet.address,
      mnemonic: wallet.mnemonic,
      alphanumeric: wallet.alphanumeric,
      createdAt: Date.now(),
    },
  });
}

export async function loadCreateBackup() {
  const { [session.CREATE_BACKUP_SESSION_KEY]: data } = await chrome.storage.session.get(
    session.CREATE_BACKUP_SESSION_KEY,
  );
  return data && typeof data === 'object' && data.mnemonic ? data : null;
}

export async function clearCreateBackup() {
  await chrome.storage.session.remove(session.CREATE_BACKUP_SESSION_KEY);
  session.renderCreateBackupPanel(null);
}

export function renderCreateBackupPanel(data) {
  const empty = $('create-backup-empty');
  const content = $('create-backup-content');
  if (!data?.mnemonic) {
    empty?.classList.remove('hidden');
    content?.classList.add('hidden');
    $('create-backup-mnemonic-a').innerHTML = '';
    $('create-backup-mnemonic-b').innerHTML = '';
    $('create-backup-gram-a').innerHTML = '';
    $('create-backup-gram-b').innerHTML = '';
    const alpha = $('create-backup-alpha');
    if (alpha) alpha.textContent = '';
    const addr = $('create-backup-address');
    if (addr) addr.textContent = '';
    return;
  }
  empty?.classList.add('hidden');
  content?.classList.remove('hidden');
  session.renderMnemonicWordLists(
    data.mnemonic,
    'create-backup-mnemonic-a',
    'create-backup-mnemonic-b',
  );
  session.renderMnemonicWordLists(
    gramPhraseFromPlatarium(data.mnemonic),
    'create-backup-gram-a',
    'create-backup-gram-b',
  );
  const alpha = $('create-backup-alpha');
  if (alpha) alpha.textContent = data.alphanumeric || '';
  const addr = $('create-backup-address');
  if (addr) addr.textContent = data.address || '';
}

export async function refreshCreateBackupPanel() {
  session.renderCreateBackupPanel(await session.loadCreateBackup());
}

export function hideSeedReveal() {
  session.revealedWalletSecrets = null;
  $('seed-reveal-content')?.classList.add('hidden');
  $('seed-reveal-gate')?.classList.remove('hidden');
  $('seed-reveal-pass').value = '';
  $('seed-reveal-err').textContent = '';
  $('seed-reveal-copied')?.classList.add('hidden');
  $('seed-reveal-mnemonic-a').innerHTML = '';
  $('seed-reveal-mnemonic-b').innerHTML = '';
  $('seed-reveal-gram-a').innerHTML = '';
  $('seed-reveal-gram-b').innerHTML = '';
  const alpha = $('seed-reveal-alpha');
  if (alpha) alpha.textContent = '';
  const btn = $('btn-reveal-seed');
  if (btn) {
    btn.disabled = false;
    btn.textContent = t('settings.showSeed');
  }
}

export async function refreshSeedRevealGate() {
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

export function showSeedCopyToast(message) {
  const toast = $('seed-reveal-copied');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 2500);
}

export async function copySeedRevealText(text, successMessage) {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    session.showSeedCopyToast(successMessage);
  } catch {
    session.showSeedCopyToast(t('settings.copyFailed'));
  }
}

export async function revealSeedPhrase() {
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
      await session.rememberUnlockPassword(password);
      $('seed-reveal-pass').value = '';
    } else {
      await session.ensureUnlocked();
    }

    const secrets = await api({
      method: 'getWalletSecrets',
      params: { walletId: wid },
    });

    const mnemonic = String(secrets.mnemonic || '').trim();
    session.revealedWalletSecrets = {
      mnemonic,
      alphanumeric: String(secrets.alphanumeric || '').trim(),
      gramMnemonic: gramPhraseFromPlatarium(mnemonic),
    };

    session.renderMnemonicWordLists(
      session.revealedWalletSecrets.mnemonic,
      'seed-reveal-mnemonic-a',
      'seed-reveal-mnemonic-b',
    );
    session.renderMnemonicWordLists(
      session.revealedWalletSecrets.gramMnemonic,
      'seed-reveal-gram-a',
      'seed-reveal-gram-b',
    );
    const alphaEl = $('seed-reveal-alpha');
    if (alphaEl) alphaEl.textContent = session.revealedWalletSecrets.alphanumeric;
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

export function onboardingPageUrl(hash = '#/onboarding') {
  const h = hash.startsWith('#') ? hash : `#${hash}`;
  return chrome.runtime.getURL(`home.html${h}`);
}

export async function openOnboardingTab(hash = '#/onboarding') {
  const list = await api({ method: 'listWallets' }).catch(() => []);
  if (list.length > 0) {
    await api({ method: 'openWalletPanel', params: {} });
    return;
  }

  const url = session.onboardingPageUrl(hash);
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

export function showPanel(id) {
  for (const panelId of session.PANEL_IDS) {
    const el = $(panelId);
    if (el) el.classList.toggle('hidden', panelId !== id);
  }
}
Object.assign(session, {
  assetSupportsMemoTag,
  memoToWrites,
  extractMemoFromWrites,
  renderMnemonicWordLists,
  saveCreateBackup,
  loadCreateBackup,
  clearCreateBackup,
  renderCreateBackupPanel,
  refreshCreateBackupPanel,
  hideSeedReveal,
  refreshSeedRevealGate,
  showSeedCopyToast,
  copySeedRevealText,
  revealSeedPhrase,
  onboardingPageUrl,
  openOnboardingTab,
  showPanel,
});
