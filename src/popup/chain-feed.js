/** Sepolia and GRAM history, prices, and incoming alerts. */
import { session } from './session.js';
import { $ } from './dom.js';
import { t } from '../i18n/index.js';
import { fetchUsdPrices } from '../networks/usd-prices.js';
import { fetchTonJettons, fetchTonTestnetHistory, mergeTonActivity } from '../networks/testnet-balances.js';
import { fetchSepoliaAssets, readSepoliaHistory, readSepoliaToken } from '../networks/sepolia.js';
import { formatChainUnits } from '../networks/testnet-balances.js';
import { mergeHistory, mergeTracked, sameCursor } from './daily.js';
import { takeFreshIncoming } from '../networks/incoming.js';

export function saveWatch() {
  chrome.storage.local.set({
    platariumWatch: {
      ethereum: session.networkAssets.ethereum.address || '',
      ton: session.networkAssets.ton.address || '',
      platarium: session.homePageData?.address || '',
    },
  }).catch(() => {});
}

export async function announceIncoming(scope, rows) {
  try {
    const fresh = await takeFreshIncoming(scope, rows);
    if (!fresh.length || !chrome.notifications?.create) return;
    for (const row of fresh) {
      const amount = `${row.display} ${row.unit || ''}`.trim();
      chrome.notifications.create(`platarium-in-${crypto.randomUUID()}`, {
        type: 'basic',
        iconUrl: chrome.runtime.getURL('assets/platarium-wallet-logo.png'),
        title: t('incoming.title'),
        message: t('incoming.body', { amount }),
        priority: 1,
      });
    }
  } catch {
    /* the transfer stays in history even if the notification is blocked */
  }
}

export function nextCursor(previous, next) {
  if (next == null || sameCursor(previous, next)) return null;
  return next;
}

export async function loadUsdPrices() {
  try {
    const next = await fetchUsdPrices();
    session.usdPrices = {
      ETH: next.ETH ?? session.usdPrices.ETH,
      GRAM: next.GRAM ?? session.usdPrices.GRAM,
      USDT: next.USDT ?? session.usdPrices.USDT,
    };
    session.usdChanges = {
      ETH: next.change?.ETH ?? session.usdChanges.ETH,
      GRAM: next.change?.GRAM ?? session.usdChanges.GRAM,
      USDT: next.change?.USDT ?? session.usdChanges.USDT,
    };
  } catch {
    /* keep the last prices */
  }
  if (session.homePageData) session.paintHomeAssets(session.homePageData);
}

export async function loadEthereumActivity(address, endpoint, gen) {
  let history = { rows: [], contracts: [] };
  let historyError = '';
  try {
    history = await readSepoliaHistory(address, { endpoint, known: session.receiptMemory });
  } catch (err) {
    historyError = err?.message || 'History unavailable';
  }
  let discovered = { tokens: [], rows: [] };
  try {
    discovered = await fetchSepoliaAssets(address);
  } catch {
    discovered = { tokens: [], rows: [] };
  }
  if (gen !== session.networkBalanceGen) return;
  for (const row of history.rows) {
    if (row.status === 'success' || row.status === 'failed') session.receiptMemory.set(row.hash, row.status);
  }
  const byContract = new Map(discovered.tokens.map((token) => [token.contract, token]));
  for (const contract of history.contracts) {
    if (byContract.has(contract)) continue;
    try {
      byContract.set(contract, await readSepoliaToken(contract, address, { endpoint }));
    } catch {
      /* a failed token call is not shown as a confirmed balance */
    }
  }
  if (gen !== session.networkBalanceGen) return;
  const seen = new Set(history.rows.map((row) => `${row.hash}:${row.contract || ''}`));
  const rows = [
    ...history.rows.map((row) => {
      const token = row.contract ? byContract.get(String(row.contract).toLowerCase()) : null;
      if (!token || row.unit !== 'token') return row;
      return {
        ...row,
        display: formatChainUnits(BigInt(row.value), token.decimals),
        unit: token.symbol,
      };
    }),
    ...discovered.rows.filter((row) => !seen.has(`${row.hash}:${row.contract || ''}`)),
  ];
  if (!rows.length && historyError && byContract.size === 0 && !session.customTokens.length) {
    session.ethereumHistory = { status: 'error', rows: [], error: historyError, address, nativeNext: null, tokenNext: null };
  } else {
    const same = session.ethereumHistory.address === address && session.ethereumHistory.status === 'ok';
    session.ethereumHistory = {
      status: 'ok',
      error: '',
      address,
      rows: mergeHistory(same ? session.ethereumHistory.rows : [], rows),
      nativeNext: same && session.ethereumHistory.nativeLoaded ? session.ethereumHistory.nativeNext : history.nativeNext || null,
      tokenNext: same && session.ethereumHistory.tokenLoaded ? session.ethereumHistory.tokenNext : discovered.transfersNext || null,
      nativeLoaded: same ? Boolean(session.ethereumHistory.nativeLoaded) : false,
      tokenLoaded: same ? Boolean(session.ethereumHistory.tokenLoaded) : false,
    };
    session.networkAssets.tokens = mergeTracked([...byContract.values()], session.customTokens).filter((token) => !session.nativeCoinSymbol(token.symbol));
    void session.announceIncoming(`eth:${address}`, session.ethereumHistory.rows);
    session.saveWatch();
  }
  if (session.homePageData) session.paintHomeAssets(session.homePageData);
  if (session.selectedAsset === 'ETH') session.renderAssetPage(session.ethPageData());
  const openToken = (session.networkAssets.tokens || []).find((item) => item.contract === session.selectedAsset);
  if (openToken && session.currentView === 'asset') session.renderAssetPage(session.tokenPageData(openToken));
  if (session.currentView === 'activity') session.renderActivityScreen();
}

export async function loadTonActivity(address, endpoint, gen) {
  const previous = session.tonHistory;
  let jettons = session.networkAssets.jettons || [];
  let jettonRows = [];
  let jettonNext = null;
  try {
    const assets = await fetchTonJettons(address, {
      endpoint,
      onBalances(found) {
        if (gen !== session.networkBalanceGen || !found.length) return;
        session.networkAssets.jettons = mergeTracked(found, session.customJettons).filter((token) => !session.nativeCoinSymbol(token.symbol));
        if (session.homePageData) session.paintHomeAssets(session.homePageData);
      },
    });
    jettons = assets.jettons;
    jettonRows = assets.rows;
    jettonNext = assets.transfersNext || null;
  } catch {
    jettons = session.networkAssets.jettons || [];
  }
  let nativeRows = [];
  let nativeError = '';
  let nativeNext = null;
  try {
    const page = await fetchTonTestnetHistory(address, { endpoint, paged: true });
    nativeRows = page.rows;
    nativeNext = page.next;
  } catch (err) {
    nativeError = err?.message || 'History unavailable';
  }
  if (gen !== session.networkBalanceGen) return;
  session.networkAssets.jettons = mergeTracked(jettons, session.customJettons).filter((token) => !session.nativeCoinSymbol(token.symbol));
  const rows = mergeTonActivity(nativeRows, jettonRows);
  const same = previous.address === address && previous.status === 'ok';
  if (!rows.length && nativeError && !session.networkAssets.jettons.length) {
    session.tonHistory = { status: 'error', rows: [], error: nativeError, address, nativeNext: null, jettonNext: null };
  } else {
    session.tonHistory = {
      status: 'ok',
      rows: mergeHistory(same ? previous.rows : [], rows),
      error: '',
      address,
      nativeNext: same && previous.nativeLoaded ? previous.nativeNext : nativeNext,
      jettonNext: same && previous.jettonLoaded ? previous.jettonNext : jettonNext,
      nativeLoaded: same ? Boolean(previous.nativeLoaded) : false,
      jettonLoaded: same ? Boolean(previous.jettonLoaded) : false,
    };
    void session.announceIncoming(`gram:${address}`, session.tonHistory.rows);
    session.saveWatch();
  }
  if (session.homePageData) session.paintHomeAssets(session.homePageData);
  if (session.selectedAsset === 'GRAM') session.renderAssetPage(session.tonPageData());
  const openJetton = (session.networkAssets.jettons || []).find((item) => session.sameTrackedAsset({ contract: session.selectedAsset }, item) || item.contract === session.selectedAsset);
  if (openJetton && session.currentView === 'asset') session.renderAssetPage(session.jettonPageData(openJetton));
  if (session.currentView === 'activity') session.renderActivityScreen();
}
Object.assign(session, {
  saveWatch,
  announceIncoming,
  nextCursor,
  loadUsdPrices,
  loadEthereumActivity,
  loadTonActivity,
});
