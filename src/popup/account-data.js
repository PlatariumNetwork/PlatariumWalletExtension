/** Account profile, nonce, balance cache, and the home header. */
import { session } from './session.js';
import { $ } from './dom.js';
import { api } from './api.js';
import { t } from '../i18n/index.js';
import { formatUplpAsPlp } from '../lib/units.js';
import { parseBalanceValue } from './asset-page.js';
import { initialsFromName, shortAddress, renderNetworkList } from './wallet-home.js';
import { rowsFromAccounts } from '../networks/catalog.js';
import { DEFAULT_TON_API } from '../networks/testnet-balances.js';
import { DEFAULT_SEPOLIA_RPC } from '../networks/sepolia.js';

export async function fetchAddressProfile(address) {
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

  const lockedUplp = Number(balRes?.locked_uplp ?? balRes?.lockedUplp ?? 0);
  const receivableUplp = Number(balRes?.receivable_uplp ?? balRes?.receivableUplp ?? 0);
  return {
    address,
    balance,
    transactions,
    lockedUplp: Number.isFinite(lockedUplp) ? lockedUplp : 0,
    receivableUplp: Number.isFinite(receivableUplp) ? receivableUplp : 0,
  };
}

export async function fetchAccountQuery(address) {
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

export async function nextSigningNonce(address) {
  try {
    const data = await api({
      method: 'rpc',
      params: {
        path: '/api/nonce/allocate',
        method: 'POST',
        body: { address },
      },
    });
    const n = Number(data?.nonce);
    if (Number.isFinite(n) && n >= 0) return n;
  } catch {
    /* gateway without allocate: skip nonces already sitting in the mempool */
  }
  const bal = await api({
    method: 'rpc',
    params: { path: `/pg-bal/${encodeURIComponent(address)}` },
  }).catch(() => null);
  let next = Number(bal?.nonce);
  if (!Number.isFinite(next) || next < 0) next = 0;
  const txRes = await api({
    method: 'rpc',
    params: { path: `/pg-alltx/${encodeURIComponent(address)}` },
  }).catch(() => null);
  const txs = Array.isArray(txRes) ? txRes : txRes?.transactions || [];
  for (const tx of txs) {
    const block = Number(tx?.blockNumber);
    if (Number.isFinite(block) && block > 0) continue;
    const n = Number(tx?.nonce);
    if (Number.isFinite(n) && n >= next) next = n + 1;
  }
  return next;
}

export async function releaseSigningNonce(address, nonce) {
  if (!address || !Number.isFinite(Number(nonce))) return;
  await api({
    method: 'rpc',
    params: {
      path: '/api/nonce/release',
      method: 'POST',
      body: { address, nonce: Number(nonce) },
    },
  }).catch(() => {});
}

export async function syncSendAccountState(address) {
  const nonceEl = $('tx-nonce');
  const feeEl = $('send-fee-available');
  if (!address) return { nonce: 0, feeSpendable: 0 };
  try {
    const { nonce, feeSpendable } = await session.fetchAccountQuery(address);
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

export async function getSelectedId() {
  const { [session.SELECT_KEY]: id } = await chrome.storage.local.get(session.SELECT_KEY);
  return id || null;
}

export async function setSelectedId(id) {
  await chrome.storage.local.set({ [session.SELECT_KEY]: id });
}

export function showMain(on) {
  session.showPanel(on ? 'panel-main' : 'panel-unlock');
}

export function shortHost(url) {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, '');
  } catch {
    return 'Custom RPC';
  }
}

export function updateNetworkPill() {
  const rpc = $('rpc-url').value.trim();
  $('network-label').textContent = rpc ? session.shortHost(rpc) : t('wallet.network');
}

export async function refreshHeroBalance(hook = 'visible') {
  await session.refreshHomePage(hook);
}

export async function readBalanceCache(walletId) {
  if (!walletId) return null;
  const stored = await chrome.storage.local.get(session.BALANCE_CACHE_KEY);
  const book = stored[session.BALANCE_CACHE_KEY];
  const entry = book && typeof book === 'object' ? book[walletId] : null;
  if (!entry || typeof entry !== 'object') return null;
  return entry;
}

export function applyBalanceCache(entry) {
  if (!entry) return;
  if (entry.ethereum?.status === 'ok') session.networkAssets.ethereum = { ...session.networkAssets.ethereum, ...entry.ethereum };
  if (entry.ton?.status === 'ok') session.networkAssets.ton = { ...session.networkAssets.ton, ...entry.ton };
  if (Array.isArray(entry.tokens)) session.networkAssets.tokens = entry.tokens;
  if (Array.isArray(entry.jettons)) session.networkAssets.jettons = entry.jettons;
  if (entry.ethereumHistory?.status === 'ok') session.ethereumHistory = entry.ethereumHistory;
  if (entry.tonHistory?.status === 'ok') session.tonHistory = entry.tonHistory;
  if (entry.usdPrices) session.usdPrices = { ...session.usdPrices, ...entry.usdPrices };
  if (entry.usdChanges) session.usdChanges = { ...session.usdChanges, ...entry.usdChanges };
}

export async function writeBalanceCache(walletId) {
  if (!walletId || !session.homePageData?.address) return;
  const stored = await chrome.storage.local.get(session.BALANCE_CACHE_KEY);
  const book = stored[session.BALANCE_CACHE_KEY] && typeof stored[session.BALANCE_CACHE_KEY] === 'object'
    ? stored[session.BALANCE_CACHE_KEY]
    : {};
  const prev = book[walletId] && typeof book[walletId] === 'object' ? book[walletId] : {};
  book[walletId] = {
    savedAt: Date.now(),
    profile: {
      address: session.homePageData.address,
      balance: session.homePageData.balance,
      transactions: session.homePageData.transactions || [],
      lockedUplp: session.homePageData.lockedUplp || 0,
      receivableUplp: session.homePageData.receivableUplp || 0,
    },
    ethereum: session.networkAssets.ethereum.status === 'ok' ? session.networkAssets.ethereum : prev.ethereum,
    ton: session.networkAssets.ton.status === 'ok' ? session.networkAssets.ton : prev.ton,
    tokens: session.networkAssets.tokens || [],
    jettons: session.networkAssets.jettons || [],
    ethereumHistory: session.ethereumHistory.status === 'ok' ? session.ethereumHistory : prev.ethereumHistory,
    tonHistory: session.tonHistory.status === 'ok' ? session.tonHistory : prev.tonHistory,
    usdPrices: session.usdPrices,
    usdChanges: session.usdChanges,
  };
  session.balanceFetchedAt.set(walletId, book[walletId].savedAt);
  await chrome.storage.local.set({ [session.BALANCE_CACHE_KEY]: book });
}

export function resetChainBalances() {
  session.networkAssets.ethereum = {
    ...session.networkAssets.ethereum,
    status: 'loading',
    display: '…',
    address: '',
    error: '',
  };
  session.networkAssets.ton = {
    ...session.networkAssets.ton,
    status: 'loading',
    display: '…',
    address: '',
    error: '',
  };
  session.networkAssets.tokens = [];
  session.networkAssets.jettons = [];
  session.ethereumHistory = { status: 'idle', rows: [], error: '', address: '' };
  session.tonHistory = { status: 'idle', rows: [], error: '', address: '' };
}

export function formatBalanceDisplay(raw) {
  const plp = formatUplpAsPlp(parseBalanceValue(raw), 8);
  return plp === '0' || plp ? plp : session.ZERO_BALANCE;
}

export function showSetupRequired() {
  session.showPanel('panel-setup-required');
  const hint = $('onboarding-url-hint');
  if (hint) {
    hint.textContent = `${chrome.runtime.getURL('home.html')}#/onboarding`;
  }
}

export async function refreshUnlockState(hook = 'visible') {
  try {
    const r = await api({ method: 'isUnlocked' });
    const list = await api({ method: 'listWallets' });
    const hasWallets = list.length > 0;

    if (!hasWallets) {
      session.showSetupRequired();
      await session.maybeShowSiteAuthOverlay();
      return;
    }

    if (r.unlocked) {
      session.showPanel('panel-main');
      session.watchAutoLock();
      if (hook === 'unlock') session.markWalletActive();
      await session.maybeShowSiteAuthOverlay();
      await session.loadRpcField();
      session.updateNetworkPill();
      await session.refreshWallets();
      void session.refreshHeroBalance(hook).catch((err) => {
        console.error('Platarium: balance refresh failed', err);
      });
    } else {
      session.hideSeedReveal();
      session.showPanel('panel-unlock');
      session.initPinGate();
    }
    await session.maybeShowSiteAuthOverlay();
  } catch (e) {
    console.error('Platarium: refreshUnlockState failed', e);
    session.hideSeedReveal();
    session.showPanel('panel-unlock');
    session.initPinGate();
  }
}

export async function loadRpcField() {
  const s = await api({ method: 'getSettings' });
  $('rpc-url').value = s.rpcBaseUrl || '';
  const sepolia = $('sepolia-rpc-url');
  if (sepolia) sepolia.value = s.sepoliaRpcUrl == null ? DEFAULT_SEPOLIA_RPC : s.sepoliaRpcUrl;
  const ton = $('ton-rpc-url');
  const savedTon = typeof s.tonRpcUrl === 'string' ? s.tonRpcUrl.trim() : '';
  let savedHost = '';
  try {
    savedHost = savedTon ? new URL(savedTon).hostname.toLowerCase() : '';
  } catch {
    savedHost = '';
  }
  const legacyTon = !savedTon || savedHost === 'toncenter.com' || savedHost === 'www.toncenter.com';
  if (ton) ton.value = legacyTon ? DEFAULT_TON_API : savedTon;
}

export async function refreshWallets() {
  const list = await api({ method: 'listWallets' });
  const sel = $('wallet-select');
  sel.innerHTML = '';
  let cur = await session.getSelectedId();
  if (cur && !list.some((w) => w.id === cur)) cur = null;
  for (const w of list) {
    const o = document.createElement('option');
    o.value = w.id;
    o.textContent = `${w.name}`;
    if (w.id === cur) o.selected = true;
    sel.appendChild(o);
  }
  if (list.length && !sel.value) {
    await session.setSelectedId(list[0].id);
    sel.value = list[0].id;
  }
  const wid = sel.value;
  const w = list.find((x) => x.id === wid);
  session.updateHomeProfile(w);
}

export function updateHomeProfile(wallet) {
  const avatar = $('home-avatar');
  const nameEl = $('home-account-name');
  const addrShort = $('home-addr-short');
  if (avatar) avatar.textContent = initialsFromName(wallet?.name);
  if (nameEl) nameEl.textContent = wallet?.name || t('wallet.noAccountSelected');
  if (addrShort) {
    addrShort.textContent = wallet?.address ? shortAddress(wallet.address) : '-';
  }
  void session.loadHomeNetworks(wallet);
}

export async function loadHomeNetworks(wallet) {
  const list = $('home-networks');
  if (!list) return;
  if (!wallet?.id) {
    list.innerHTML = '';
    return;
  }
  try {
    const nets = await api({ method: 'networkAccounts', params: { walletId: wallet.id } });
    renderNetworkList(list, rowsFromAccounts(nets));
  } catch {
    list.innerHTML = '';
  }
}
Object.assign(session, {
  fetchAddressProfile,
  fetchAccountQuery,
  nextSigningNonce,
  releaseSigningNonce,
  syncSendAccountState,
  getSelectedId,
  setSelectedId,
  showMain,
  shortHost,
  updateNetworkPill,
  refreshHeroBalance,
  readBalanceCache,
  applyBalanceCache,
  writeBalanceCache,
  resetChainBalances,
  formatBalanceDisplay,
  showSetupRequired,
  refreshUnlockState,
  loadRpcField,
  refreshWallets,
  updateHomeProfile,
  loadHomeNetworks,
});
