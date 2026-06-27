import { initialsFromName, shortAddress } from './wallet-home.js';
import {
  mountMnemonicWordInputs,
  readMnemonicFromWordInputs,
  clearMnemonicWordInputs,
} from '../mnemonic-input.js';

let $ = () => null;
let t = (k) => k;
let api = async () => {};
let setSelectedId = async () => {};
let refreshWallets = async () => {};
let refreshHomePage = async () => {};
let onAccountChanged = async () => {};
let getSelectedId = async () => null;
let saveCreateBackup = async () => {};
let ensureUnlocked = async () => {};
let updateHomeProfile = () => {};
let pickerMnemonicMounted = false;
let pickerWallets = [];
let pickerSwitching = false;

const VIEWS = ['list', 'create', 'import'];
const SWITCH_SUCCESS_MS = 360;

export function initAccountPicker(deps) {
  $ = deps.$;
  t = deps.t;
  api = deps.api;
  setSelectedId = deps.setSelectedId;
  refreshWallets = deps.refreshWallets;
  refreshHomePage = deps.refreshHomePage;
  onAccountChanged = deps.onAccountChanged ?? (async () => {});
  getSelectedId = deps.getSelectedId;
  saveCreateBackup = deps.saveCreateBackup ?? (async () => {});
  ensureUnlocked = deps.ensureUnlocked ?? (async () => {});
  updateHomeProfile = deps.updateHomeProfile ?? (() => {});

  $('account-picker-backdrop')?.addEventListener('click', closeAccountPicker);
  $('btn-picker-create')?.addEventListener('click', () => {
    void preparePickerCreateForm();
    showAccountPickerView('create');
  });
  $('btn-picker-import')?.addEventListener('click', () => {
    ensurePickerMnemonicInputs();
    showAccountPickerView('import');
  });
  document.querySelectorAll('[data-picker-back]').forEach((btn) => {
    btn.addEventListener('click', () => showAccountPickerView('list'));
  });
  $('btn-picker-submit-create')?.addEventListener('click', () => void submitPickerCreate());
  $('btn-picker-submit-import')?.addEventListener('click', () => void submitPickerImport());

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('account-picker-overlay')?.classList.contains('hidden')) {
      if (pickerSwitching) return;
      closeAccountPicker();
    }
  });
}

function ensurePickerMnemonicInputs() {
  if (pickerMnemonicMounted) return;
  mountMnemonicWordInputs('picker-rest-mnemonic-a', 'picker-rest-mnemonic-b');
  pickerMnemonicMounted = true;
}

export function showAccountPickerView(view) {
  if (!VIEWS.includes(view)) view = 'list';
  $('account-picker-list-view')?.classList.toggle('hidden', view !== 'list');
  $('account-picker-create-view')?.classList.toggle('hidden', view !== 'create');
  $('account-picker-import-view')?.classList.toggle('hidden', view !== 'import');
  if (view === 'create') {
    const err = $('picker-create-err');
    if (err) err.textContent = '';
  }
  if (view === 'import') {
    const err = $('picker-restore-err');
    if (err) err.textContent = '';
  }
}

function clearPickerSwitchUi() {
  pickerSwitching = false;
  setPickerSwitchStatus('');
  setPickerBusy(false);
  const list = $('account-picker-list');
  if (!list) return;
  for (const btn of list.querySelectorAll('.account-picker-item')) {
    btn.disabled = false;
    btn.classList.remove('account-picker-item--switching', 'account-picker-item--success');
  }
}

function setPickerSwitchStatus(text, { success = false } = {}) {
  const el = $('account-picker-switch-status');
  if (!el) return;
  el.textContent = text;
  el.classList.toggle('account-picker-switch-status--success', Boolean(text) && success);
}

function setPickerBusy(busy) {
  $('btn-picker-create')?.toggleAttribute('disabled', busy);
  $('btn-picker-import')?.toggleAttribute('disabled', busy);
  const backdrop = $('account-picker-backdrop');
  if (backdrop) backdrop.disabled = busy;
}

function markPickerSelection(id, { switching = false, success = false } = {}) {
  const list = $('account-picker-list');
  if (!list) return;
  for (const btn of list.querySelectorAll('.account-picker-item')) {
    const active = btn.dataset.walletId === id;
    btn.classList.toggle('account-picker-item--active', active);
    btn.classList.toggle('account-picker-item--switching', active && switching);
    btn.classList.toggle('account-picker-item--success', active && success);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
    btn.disabled = switching;
    const check = btn.querySelector('.account-picker-item-check');
    if (!check) continue;
    if (active && switching) {
      check.innerHTML = '<span class="account-picker-spinner" aria-hidden="true"></span>';
    } else if (active && success) {
      check.textContent = '✓';
    } else if (active) {
      check.textContent = '✓';
    } else {
      check.textContent = '';
    }
  }
}

export async function preparePickerCreateForm() {
  const nameInput = $('picker-new-name');
  if (nameInput) nameInput.value = await suggestNextAccountName();

  const seedInput = $('picker-new-seed');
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

export async function openAccountPicker() {
  const overlay = $('account-picker-overlay');
  if (!overlay) return;
  clearPickerSwitchUi();
  showAccountPickerView('list');
  await renderAccountPickerList();
  overlay.classList.remove('hidden');
  document.body.classList.add('account-picker-open');
}

export function closeAccountPicker() {
  $('account-picker-overlay')?.classList.add('hidden');
  document.body.classList.remove('account-picker-open');
  clearPickerSwitchUi();
  showAccountPickerView('list');
}

async function renderAccountPickerList() {
  const list = $('account-picker-list');
  if (!list) return;
  pickerWallets = await api({ method: 'listWallets' });
  const selectedId = (await getSelectedId()) || $('wallet-select')?.value;

  list.innerHTML = '';
  if (!pickerWallets.length) {
    const empty = document.createElement('li');
    empty.className = 'account-picker-empty';
    empty.textContent = t('accounts.empty');
    list.appendChild(empty);
    return;
  }

  for (const w of pickerWallets) {
    const isActive = w.id === selectedId;
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `account-picker-item${isActive ? ' account-picker-item--active' : ''}`;
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    btn.dataset.walletId = w.id;
    btn.innerHTML = `
      <span class="account-picker-item-avatar" aria-hidden="true">${initialsFromName(w.name)}</span>
      <span class="account-picker-item-body">
        <span class="account-picker-item-name">${escapeHtml(w.name)}</span>
        <span class="account-picker-item-addr mono">${escapeHtml(shortAddress(w.address))}</span>
      </span>
      <span class="account-picker-item-check" aria-hidden="true">${isActive ? '✓' : ''}</span>
    `;
    btn.addEventListener('click', () => void selectPickerAccount(w.id));
    li.appendChild(btn);
    list.appendChild(li);
  }
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function selectPickerAccount(id) {
  if (pickerSwitching) return;

  const currentId = $('wallet-select')?.value || (await getSelectedId());
  if (id === currentId) {
    closeAccountPicker();
    return;
  }

  const wallet = pickerWallets.find((w) => w.id === id);
  if (!wallet) return;

  pickerSwitching = true;
  setPickerBusy(true);
  markPickerSelection(id, { switching: true });
  setPickerSwitchStatus(t('accounts.switching', { name: wallet.name }));

  const sel = $('wallet-select');
  if (sel) sel.value = id;

  try {
    await setSelectedId(id);
    updateHomeProfile(wallet);

    markPickerSelection(id, { success: true });
    setPickerSwitchStatus(t('accounts.switched', { name: wallet.name }), { success: true });

    await wait(SWITCH_SUCCESS_MS);
    closeAccountPicker();

    void (async () => {
      await refreshWallets();
      await refreshHomePage();
      await onAccountChanged();
    })();
  } catch (e) {
    clearPickerSwitchUi();
    await renderAccountPickerList();
    setPickerSwitchStatus(e.message || String(e));
  }
}

async function submitPickerCreate() {
  const errEl = $('picker-create-err');
  if (errEl) errEl.textContent = '';
  try {
    await ensureUnlocked();
    const name = $('picker-new-name')?.value?.trim() || t('accounts.defaultName');
    const wallets = await api({ method: 'listWallets' });
    const sourceWalletId = (await getSelectedId()) || wallets[0]?.id;
    const seedIndex = Number($('picker-new-seed')?.value);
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
    }

    await setSelectedId(r.wallet.id);
    const sel = $('wallet-select');
    if (sel) sel.value = r.wallet.id;
    $('picker-new-name').value = '';
    await refreshWallets();
    await refreshHomePage();
    await onAccountChanged();
    closeAccountPicker();
  } catch (e) {
    if (errEl) errEl.textContent = e.message || String(e);
  }
}

async function submitPickerImport() {
  const errEl = $('picker-restore-err');
  if (errEl) errEl.textContent = '';
  try {
    await ensureUnlocked();
    const r = await api({
      method: 'restoreWallet',
      params: {
        name: $('picker-rest-name')?.value?.trim() || t('accounts.importedName'),
        mnemonic: readMnemonicFromWordInputs('picker-rest-mnemonic-a', 'picker-rest-mnemonic-b'),
        alphanumeric: $('picker-rest-alpha')?.value?.trim() || '',
        seedIndex: Number($('picker-rest-seed')?.value) || 0,
      },
    });
    await setSelectedId(r.wallet.id);
    const sel = $('wallet-select');
    if (sel) sel.value = r.wallet.id;
    clearMnemonicWordInputs('picker-rest-mnemonic-a', 'picker-rest-mnemonic-b');
    $('picker-rest-alpha').value = '';
    $('picker-rest-name').value = '';
    await refreshWallets();
    await refreshHomePage();
    await onAccountChanged();
    closeAccountPicker();
  } catch (e) {
    if (errEl) errEl.textContent = e.message || String(e);
  }
}

export async function suggestNextAccountName() {
  const wallets = await api({ method: 'listWallets' });
  const used = new Set(wallets.map((w) => w.name));
  let i = wallets.length + 1;
  let candidate = `Account ${i}`;
  while (used.has(candidate)) {
    i += 1;
    candidate = `Account ${i}`;
  }
  return candidate;
}
