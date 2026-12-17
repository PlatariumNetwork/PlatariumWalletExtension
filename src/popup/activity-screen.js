/** Activity list, filters, and the receipt opened from a row. */
import { session } from './session.js';
import { $ } from './dom.js';
import { api } from './api.js';
import { t } from '../i18n/index.js';
import { formatUplpAsPlp } from '../lib/units.js';
import { formatTxAge, txDirection } from './asset-page.js';
import { renderActivityPreview } from './wallet-home.js';
import { fetchTonJettons, fetchTonTestnetHistory, readGramReceipt } from '../networks/testnet-balances.js';
import { fetchSepoliaAssets, readSepoliaHistory, readSepoliaReceipt } from '../networks/sepolia.js';
import { dealRole, isDealLock, pendingAcceptDeals } from './deals.js';
import { chainExplorer } from './send-guard.js';
import { activityReceiptKind, activityStatusKey, activitySymbols, filterActivity, mergeHistory } from './daily.js';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pendingPayload(deal) {
  return {
    id: deal.escrow_id || deal.escrowId || deal.id || '',
    amount: Number(deal.amount ?? 0),
    creator: deal.creator || '',
    beneficiary: deal.beneficiary || '',
    node: deal.node || '',
    terms: deal.terms || '',
  };
}

export function renderPendingConfirms(listEl, deals, busyId = '') {
  if (!listEl) return;
  const rows = Array.isArray(deals) ? deals : [];
  if (!rows.length) {
    listEl.innerHTML = '';
    listEl.classList.add('hidden');
    return;
  }
  listEl.classList.remove('hidden');
  listEl.innerHTML = `<p class="activity-pending-title">${esc(t('activity.pendingTitle'))}</p>`;
  for (const deal of rows) {
    const payload = pendingPayload(deal);
    if (!payload.id) continue;
    const card = document.createElement('article');
    card.className = 'activity-pending-card';
    card.dataset.payload = JSON.stringify(payload);
    const amount = formatUplpAsPlp(payload.amount);
    const busy = busyId && busyId === payload.id;
    card.innerHTML = `
      <div class="activity-pending-copy">
        <p class="activity-pending-label">${esc(t('activity.pendingAccept'))}</p>
        <p class="activity-pending-meta mono" title="${esc(payload.id)}">${esc(payload.id)}</p>
      </div>
      <p class="activity-pending-amount">${esc(amount)} <span class="activity-pending-unit">PLP</span></p>
      <button type="button" class="btn btn-primary btn-sm activity-pending-btn" data-pending-act="accept" ${busy ? 'disabled' : ''}>
        ${esc(busy ? t('deals.loading') : t('deals.accept'))}
      </button>
    `;
    listEl.appendChild(card);
  }
}

export function paintPendingConfirmsFromHome() {
  const data = session.homePageData;
  const address = data?.address || '';
  const deals = address ? pendingAcceptDeals(address, data?.transactions || []) : [];
  session.pendingConfirmDeals = deals;
  renderPendingConfirms($('home-activity-pending'), deals, session.pendingConfirmBusy);
  if (session.currentView === 'activity') {
    renderPendingConfirms($('activity-pending'), deals, session.pendingConfirmBusy);
  }
}

export async function refreshPendingConfirms() {
  if (!session.dealsController?.listPendingAccept) {
    paintPendingConfirmsFromHome();
    return;
  }
  try {
    const deals = await session.dealsController.listPendingAccept();
    session.pendingConfirmDeals = deals;
    renderPendingConfirms($('home-activity-pending'), deals, session.pendingConfirmBusy);
    if (session.currentView === 'activity') {
      renderPendingConfirms($('activity-pending'), deals, session.pendingConfirmBusy);
    }
  } catch {
    paintPendingConfirmsFromHome();
  }
}

export async function acceptPendingConfirm(payload) {
  if (!payload?.id || !session.dealsController?.acceptPending) return;
  session.pendingConfirmBusy = payload.id;
  paintPendingConfirmsFromHome();
  if (session.pendingConfirmDeals?.length) {
    renderPendingConfirms($('home-activity-pending'), session.pendingConfirmDeals, session.pendingConfirmBusy);
    renderPendingConfirms($('activity-pending'), session.pendingConfirmDeals, session.pendingConfirmBusy);
  }
  try {
    await session.dealsController.acceptPending(payload);
    session.pendingConfirmBusy = '';
    await session.refreshHomePage?.('pending-accept');
    await refreshPendingConfirms();
  } catch (error) {
    session.pendingConfirmBusy = '';
    await refreshPendingConfirms();
    throw error;
  }
}

export function activityFeedItems(data) {
  const items = [];
  const address = data?.address || '';
  for (const tx of data?.transactions || []) {
    const dir = txDirection(address, tx);
    const lock = isDealLock(tx);
    const sign = lock ? '' : dir === 'in' ? '+' : dir === 'out' ? '−' : '';
    const role = lock ? dealRole(address, tx) : '';
    items.push({
      time: Number(tx.timestamp) || 0,
      direction: lock ? 'other' : dir === 'in' || dir === 'out' ? dir : 'other',
      label: lock
        ? role === 'beneficiary'
          ? t('deals.guaranteedBadge')
          : t('deals.lockedBadge')
        : dir === 'in'
          ? t('asset.received')
          : dir === 'out'
            ? t('asset.sent')
            : t('asset.self'),
      symbol: 'PLP',
      amount: `${sign}${formatUplpAsPlp(tx.value ?? '0', 8)}`,
      unit: 'PLP',
      fiat: session.activityFiat(formatUplpAsPlp(tx.value ?? '0', 8), 'PLP'),
      hash: String(tx.hash || tx.tx_hash || tx.id || ''),
      from: tx.from || '',
      to: tx.to || '',
      kind: 'plp',
      status: tx.status,
      blockNumber: tx.blockNumber,
      fee: tx.fee_uplp != null && tx.fee_uplp !== '' ? `${tx.fee_uplp} μPLP` : '',
    });
  }
  for (const row of [...(session.ethereumHistory.rows || []), ...(session.tonHistory.rows || [])]) {
    const sign = row.direction === 'in' ? '+' : row.direction === 'out' ? '−' : '';
    const kind = activityReceiptKind(row);
    items.push({
      time: Number(row.timestamp) || 0,
      direction: row.direction === 'in' || row.direction === 'out' ? row.direction : 'other',
      label: row.direction === 'in' ? t('asset.received') : row.direction === 'out' ? t('asset.sent') : t('asset.self'),
      symbol: row.unit,
      amount: `${sign}${row.display}`,
      unit: row.unit,
      fiat: session.activityFiat(row.display, row.unit),
      hash: String(row.hash || ''),
      from: row.from || '',
      to: row.to || '',
      kind,
      status: row.status,
    });
  }
  session.activityReceiptById.clear();
  return items
    .sort((a, b) => b.time - a.time)
    .map((item) => {
      const receiptId = [item.hash, item.unit, item.time, item.direction, item.amount].join('|');
      const stamped = { ...item, receiptId, timeLabel: item.time ? formatTxAge(item.time, t) : '' };
      session.activityReceiptById.set(receiptId, stamped);
      return stamped;
    });
}

export function paintActivityReceipt(item) {
  const panel = $('activity-receipt');
  if (!panel || !item) return;
  const set = (id, text) => {
    const el = $(id);
    if (el) el.textContent = text || '—';
  };
  const statusKey = activityStatusKey(item);
  set('activity-receipt-status', statusKey ? t(statusKey) : String(item.status || '—'));
  set('activity-receipt-asset', item.unit || item.symbol);
  set('activity-receipt-amount', `${String(item.amount || '').replace(/^[+−-]/, '')} ${item.unit || ''}`.trim());
  set('activity-receipt-from', item.from);
  set('activity-receipt-to', item.to);
  set('activity-receipt-hash', item.hash);
  const feeLabel = $('activity-receipt-fee-label');
  if (feeLabel) feeLabel.textContent = t('send.feePaid');
  set('activity-receipt-fee', item.fee || (item.kind === 'plp' || !item.hash ? '—' : t('send.feeLoading')));
  const link = $('activity-receipt-explorer');
  const explorerRow = $('activity-receipt-explorer-row');
  const url = chainExplorer(item.kind, item.hash);
  if (link && explorerRow) {
    if (url) {
      explorerRow.classList.remove('hidden');
      link.href = url;
      link.textContent = t('send.openExplorer');
    } else {
      explorerRow.classList.add('hidden');
      link.removeAttribute('href');
      link.textContent = '';
    }
  }
  panel.classList.remove('hidden');
  panel.scrollIntoView({ block: 'nearest' });
}

export async function fillActivityFee(item, watch) {
  if (!item?.hash || item.fee || item.kind === 'plp') return;
  if (watch !== session.activityReceiptWatch) return;
  try {
    const settings = await api({ method: 'getSettings' });
    const receipt =
      item.kind === 'eth' || item.kind === 'token'
        ? await readSepoliaReceipt(item.hash, settings.sepoliaRpcUrl)
        : await readGramReceipt(item.hash, settings.tonRpcUrl);
    if (watch !== session.activityReceiptWatch) return;
    const fee = $('activity-receipt-fee');
    const status = $('activity-receipt-status');
    if (fee) fee.textContent = receipt?.display || '—';
    if (status && receipt?.status) {
      status.textContent = receipt.status === 'failed' ? t('send.statusFailed') : t('send.statusConfirmed');
    }
    const feeLabel = $('activity-receipt-fee-label');
    if (feeLabel && receipt?.display) feeLabel.textContent = t('send.feePaid');
  } catch {
    if (watch !== session.activityReceiptWatch) return;
    const fee = $('activity-receipt-fee');
    if (fee && fee.textContent === t('send.feeLoading')) fee.textContent = '—';
  }
}

export function openActivityReceipt(id) {
  const item = session.activityReceiptById.get(id);
  if (!item) return;
  const show = () => {
    const watch = ++session.activityReceiptWatch;
    session.paintActivityReceipt(item);
    void session.fillActivityFee(item, watch);
  };
  if (session.currentView !== 'activity') session.switchView('activity', { onSettled: show });
  else show();
}

export function homeActivityItems(data) {
  return session.activityFeedItems(data).slice(0, 3);
}

export function renderActivityScreen() {
  const all = session.activityFeedItems(session.homePageData);
  const symbols = activitySymbols(all);
  if (session.activityAssetFilter !== 'all' && !symbols.includes(session.activityAssetFilter)) session.activityAssetFilter = 'all';
  const filters = $('activity-filters');
  if (filters) {
    filters.innerHTML = '';
    for (const symbol of ['all', ...symbols]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `activity-filter${session.activityAssetFilter === symbol ? ' active' : ''}`;
      btn.dataset.filter = symbol;
      btn.textContent = symbol === 'all' ? t('activity.all') : symbol;
      filters.appendChild(btn);
    }
  }
  const pending = session.pendingConfirmDeals?.length
    ? session.pendingConfirmDeals
    : pendingAcceptDeals(session.homePageData?.address || '', session.homePageData?.transactions || []);
  renderPendingConfirms($('activity-pending'), pending, session.pendingConfirmBusy);
  renderActivityPreview($('activity-tx-list'), filterActivity(all, session.activityAssetFilter), t('home.noActivity'));
  const more = $('btn-activity-more');
  const hasMore = Boolean(
    session.ethereumHistory.nativeNext || session.ethereumHistory.tokenNext || session.tonHistory.nativeNext || session.tonHistory.jettonNext,
  );
  more?.classList.toggle('hidden', !hasMore);
  if (more) more.disabled = session.activityLoadingMore;
}

export async function refreshActivityPage() {
  const listEl = $('activity-tx-list');
  if (!listEl) return;

  let data = session.homePageData;
  if (!data?.address) {
    const wid = $('wallet-select').value;
    const wallets = await api({ method: 'listWallets' });
    const w = wallets.find((x) => x.id === wid);
    if (!w) {
      renderActivityPreview(listEl, [], t('home.noActivity'));
      return;
    }
    try {
      data = await session.fetchAddressProfile(w.address);
      session.homePageData = data;
    } catch {
      data = { address: w.address, balance: session.ZERO_BALANCE, transactions: [] };
    }
  }

  session.renderActivityScreen();
}

export async function loadOlderActivity() {
  if (session.activityLoadingMore) return;
  session.activityLoadingMore = true;
  const err = $('activity-more-err');
  if (err) err.textContent = '';
  session.renderActivityScreen();
  try {
    const settings = await api({ method: 'getSettings' });
    if (session.ethereumHistory.nativeNext && session.ethereumHistory.address) {
      const page = await readSepoliaHistory(session.ethereumHistory.address, {
        endpoint: settings.sepoliaRpcUrl,
        known: session.receiptMemory,
        nativePage: session.ethereumHistory.nativeNext,
      });
      session.ethereumHistory.rows = mergeHistory(session.ethereumHistory.rows, page.rows);
      session.ethereumHistory.nativeNext = session.nextCursor(session.ethereumHistory.nativeNext, page.nativeNext);
      session.ethereumHistory.nativeLoaded = true;
    }
    if (session.ethereumHistory.tokenNext && session.ethereumHistory.address) {
      const page = await fetchSepoliaAssets(session.ethereumHistory.address, { page: session.ethereumHistory.tokenNext });
      session.ethereumHistory.rows = mergeHistory(session.ethereumHistory.rows, page.rows);
      session.ethereumHistory.tokenNext = session.nextCursor(session.ethereumHistory.tokenNext, page.transfersNext);
      session.ethereumHistory.tokenLoaded = true;
    }
    if (session.tonHistory.nativeNext != null && session.tonHistory.address) {
      const page = await fetchTonTestnetHistory(session.tonHistory.address, {
        endpoint: settings.tonRpcUrl,
        offset: session.tonHistory.nativeNext,
        paged: true,
      });
      session.tonHistory.rows = mergeHistory(session.tonHistory.rows, page.rows);
      session.tonHistory.nativeNext = session.nextCursor(session.tonHistory.nativeNext, page.next);
      session.tonHistory.nativeLoaded = true;
    }
    if (session.tonHistory.jettonNext != null && session.tonHistory.address) {
      const page = await fetchTonJettons(session.tonHistory.address, {
        endpoint: settings.tonRpcUrl,
        transferOffset: session.tonHistory.jettonNext,
      });
      session.tonHistory.rows = mergeHistory(session.tonHistory.rows, page.rows);
      session.tonHistory.jettonNext = session.nextCursor(session.tonHistory.jettonNext, page.transfersNext);
      session.tonHistory.jettonLoaded = true;
    }
    if (session.homePageData) session.paintHomeAssets(session.homePageData);
  } catch (e) {
    if (err) err.textContent = e?.message || t('activity.loadFailed');
  } finally {
    session.activityLoadingMore = false;
    session.renderActivityScreen();
  }
}

export async function openActivityPage(trigger = null) {
  session.switchView('activity', { trigger: trigger ?? $('btn-home-see-activity') });
  await session.refreshActivityPage();
}

export function closeActivityPage(trigger = null) {
  session.switchView('wallet', { trigger: trigger ?? $('btn-activity-back') });
}
Object.assign(session, {
  activityFeedItems,
  paintActivityReceipt,
  fillActivityFee,
  openActivityReceipt,
  homeActivityItems,
  renderActivityScreen,
  refreshActivityPage,
  loadOlderActivity,
  openActivityPage,
  closeActivityPage,
  renderPendingConfirms,
  paintPendingConfirmsFromHome,
  refreshPendingConfirms,
  acceptPendingConfirm,
});
