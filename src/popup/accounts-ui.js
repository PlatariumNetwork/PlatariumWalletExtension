/** Account switcher and escrow deals entry. */
import { session } from './session.js';
import { $ } from './dom.js';
import { api } from './api.js';
import { openAccountPicker, suggestNextAccountName } from './account-picker.js';

export async function openAccountPickerWithDefaults() {
  await openAccountPicker();
}

export async function prepareSettingsCreateForm() {
  const nameInput = $('new-name');
  if (nameInput && !nameInput.value.trim()) {
    nameInput.value = await suggestNextAccountName();
  }
  const seedInput = $('new-seed');
  if (!seedInput) return;
  try {
    await session.ensureUnlocked();
    const wallets = await api({ method: 'listWallets' });
    if (!wallets.length) {
      seedInput.value = '0';
      return;
    }
    const sourceWalletId = (await session.getSelectedId()) || wallets[0].id;
    const r = await api({ method: 'getNextSeedIndex', params: { sourceWalletId } });
    seedInput.value = String(r.seedIndex);
  } catch {
    const wallets = await api({ method: 'listWallets' }).catch(() => []);
    seedInput.value = String(wallets.length);
  }
}

export async function onAccountSwitched() {
  if (session.currentView === 'asset' && session.selectedAsset) {
    await session.openAssetPage(session.selectedAsset);
  }
}

export async function openDeals(trigger) {
  const wid = $('wallet-select').value;
  const wallets = await api({ method: 'listWallets' });
  const w = wallets.find((x) => x.id === wid);
  session.dealsController.setAccount(w?.address || '', wid);
  session.switchView('deals', { trigger });
  try {
    await session.dealsController.refresh();
  } catch (e) {
    const err = $('deals-err');
    if (err) {
      err.textContent = e.message || String(e);
      err.classList.remove('hidden');
    }
  }
}
Object.assign(session, {
  openAccountPickerWithDefaults,
  prepareSettingsCreateForm,
  onAccountSwitched,
  openDeals,
});
