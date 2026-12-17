import {
  buildChartPoints,
  filterAssetTransactions,
  shortHash,
  txAssetSymbol,
  txDirection,
  formatTxAge,
  formatTxDateTime,
} from './asset-page.js';
import { formatUplpAsPlp } from '../lib/units.js';
import { dealRole, isDealLock } from './deals.js';

function tsMs(tx) {
  const t = tx?.timestamp ?? 0;
  if (!t) return 0;
  return t > 1e12 ? t : t * 1000;
}

function txNetForAddress(tx, address, asset) {
  if (txAssetSymbol(tx) !== asset) return 0;
  const amt = parseFloat(String(tx.value ?? 0).replace(/,/g, '')) || 0;
  const norm = address.trim();
  if (tx.to?.trim() === norm) return amt;
  if (tx.from?.trim() === norm) return -amt;
  return 0;
}

export function shortAddress(value, head = 6, tail = 4) {
  const v = String(value || '').trim();
  if (!v) return '';
  if (v.length <= head + tail + 3) return v;
  return `${v.slice(0, head)}..${v.slice(-tail)}`;
}

export function initialsFromName(name) {
  const parts = String(name || 'A').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  const one = parts[0] || 'A';
  return one.slice(0, 2).toUpperCase();
}

export function compute24hChange(balance, txs, address, asset) {
  const now = Date.now();
  const dayAgo = now - 86400000;
  let net24h = 0;
  for (const tx of txs) {
    if (txAssetSymbol(tx) !== asset) continue;
    const t = tsMs(tx);
    if (t >= dayAgo) net24h += txNetForAddress(tx, address, asset);
  }
  const bal = parseFloat(String(balance).replace(/,/g, '')) || 0;
  const prev = bal - net24h;
  if (Math.abs(prev) < 1e-12 && Math.abs(net24h) < 1e-12) {
    return { pct: 0, positive: true, label: '0.00' };
  }
  const pct = prev > 0 ? (net24h / prev) * 100 : net24h > 0 ? 100 : -100;
  return {
    pct,
    positive: net24h >= 0,
    label: Math.abs(pct).toFixed(2),
  };
}

export function renderSparkline(svg, points) {
  if (!svg) return;
  const width = 120;
  const height = 40;
  const pad = 2;
  const values = points.length ? points.map((p) => p.v) : [0];
  const minV = Math.min(...values);
  const maxV = Math.max(...values, minV + 1e-9);
  const span = maxV - minV || 1;

  const coords = values.map((v, i) => {
    const x = pad + (values.length <= 1 ? (width - pad * 2) / 2 : (i / (values.length - 1)) * (width - pad * 2));
    const y = pad + (height - pad * 2) - ((v - minV) / span) * (height - pad * 2);
    return { x, y };
  });

  const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const trendUp = values.length < 2 || values[values.length - 1] >= values[0];
  const stroke = trendUp ? '#34d399' : '#f87171';

  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.innerHTML = `<path d="${line}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />`;
}

export function formatChangePill(change, suffix) {
  const sign = change.positive ? '+' : '−';
  return `${sign}${change.label}% ${suffix}`;
}

export function renderHomeActivity(listEl, address, txs, asset, t) {
  if (!listEl) return;
  const rows = filterAssetTransactions(txs, asset).slice(0, 5);
  if (!rows.length) {
    listEl.innerHTML = `<p class="home-watch-empty">${t('home.noActivity')}</p>`;
    return;
  }
  listEl.innerHTML = '';
  for (const tx of rows) {
    const dir = txDirection(address, tx);
    const lock = isDealLock(tx);
    const role = lock ? dealRole(address, tx) : '';
    const sign = lock ? '' : dir === 'in' ? '+' : dir === 'out' ? '−' : '';
    const changeClass = lock ? 'flat' : dir === 'in' ? 'up' : dir === 'out' ? 'down' : 'flat';
    const title = lock
      ? role === 'beneficiary'
        ? t('deals.guaranteedBadge')
        : t('deals.lockedBadge')
      : asset;
    const row = document.createElement('div');
    row.className = 'home-watch-row';
    row.innerHTML = `
      <div class="home-watch-icon">
        <img src="https://prevedere.platarium.com/logo/PlatariumWalletCLI.png" alt="" width="22" height="22" />
      </div>
      <div class="home-watch-main">
        <span class="home-watch-name">${title}</span>
        <span class="home-watch-sub mono" title="${tx.hash || ''}">${shortHash(tx.hash)}</span>
      </div>
      <div class="home-watch-right">
        <span class="home-watch-price">${amountUnitHtml(`${sign}${formatUplpAsPlp(tx.value ?? '0', 8)}`, asset)}</span>
        <span class="home-watch-change home-watch-change--${changeClass}">${formatTxAge(tx.timestamp, t)}</span>
      </div>
    `;
    listEl.appendChild(row);
  }
}

export function getSparklinePoints(balance, txs, address, asset) {
  return buildChartPoints(balance, txs, address, asset, '7d');
}

export const PLP_LOGO_URL = 'https://prevedere.platarium.com/logo/PlatariumWalletCLI.png';

export const ASSET_ICONS = {
  ETH: `<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" fill-rule="evenodd"><circle cx="16" cy="16" r="16" fill="#627EEA"/><g fill="#FFF" fill-rule="nonzero"><path fill-opacity=".602" d="M16.498 4v8.87l7.497 3.35z"/><path d="M16.498 4L9 16.22l7.498-3.35z"/><path fill-opacity=".602" d="M16.498 21.968v6.027L24 17.616z"/><path d="M16.498 27.995v-6.028L9 17.616z"/><path fill-opacity=".2" d="M16.498 20.573l7.497-4.353-7.497-3.348z"/><path fill-opacity=".602" d="M9 16.22l7.498 4.353v-7.701z"/></g></g></svg>`,
  GRAM: `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="50" fill="#30A1F5"/><path d="M60.41 26.75H39.59c-2.772 0-4.159 0-5.413.388a8.691 8.691 0 0 0-3.028 1.653c-1.005.846-1.754 2.012-3.254 4.344L21.277 43.43c-.99 1.54-1.486 2.311-1.62 3.122-.119.715-.04 1.45.228 2.123.304.764.951 1.411 2.247 2.707l24.59 24.59c1.148 1.148 1.721 1.722 2.383 1.936.582.19 1.208.19 1.79 0 .661-.214 1.235-.788 2.382-1.935l24.591-24.591c1.296-1.296 1.943-1.943 2.247-2.707a3.982 3.982 0 0 0 .228-2.123c-.134-.81-.63-1.581-1.62-3.122l-6.618-10.295c-1.5-2.332-2.25-3.498-3.254-4.344a8.692 8.692 0 0 0-3.028-1.653c-1.255-.388-2.64-.388-5.414-.388z" fill="#fff"/><path d="M56.469 34.871c.338-.914 1.631-.914 1.97 0l2.337 6.317c.14.38.44.679.819.82l6.317 2.337c.914.338.914 1.63 0 1.97l-6.317 2.337c-.38.14-.679.44-.82.818l-2.337 6.317c-.338.915-1.631.915-1.97 0l-2.337-6.317c-.14-.379-.44-.678-.819-.818l-6.316-2.338c-.915-.338-.915-1.631 0-1.97l6.316-2.337c.38-.14.679-.44.82-.819l2.337-6.317z" fill="#30A1F5"/></svg>`,
  USDT: `<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" fill-rule="evenodd"><circle cx="16" cy="16" r="16" fill="#26A17B"/><path fill="#FFF" d="M17.922 17.383v-.002c-.11.008-.677.042-1.942.042-1.01 0-1.721-.03-1.971-.042v.003c-3.888-.171-6.79-.848-6.79-1.658 0-.809 2.902-1.486 6.79-1.66v2.644c.254.018.982.061 1.988.061 1.207 0 1.812-.05 1.925-.06v-2.643c3.88.173 6.775.85 6.775 1.658 0 .81-2.895 1.485-6.775 1.657m0-3.59v-2.366h5.414V7.819H8.595v3.608h5.414v2.365c-4.4.202-7.709 1.074-7.709 2.118 0 1.044 3.309 1.915 7.709 2.118v7.582h3.913v-7.584c4.393-.202 7.694-1.073 7.694-2.116 0-1.043-3.301-1.914-7.694-2.117"/></g></svg>`,
};

export function assetFullName(symbol) {
  const s = String(symbol || 'PLP').trim();
  if (s === 'PLP') return 'Platarium';
  if (s.startsWith('Token:')) return s.slice(6);
  return s;
}

/** Icon markup for send hero and other compact asset headers (Figma send card). */
export function assetIconMarkup(symbol, { logo, imgSize = 22 } = {}) {
  const key = String(symbol || 'PLP').trim();
  const upper = key.toUpperCase();
  if (logo) {
    return `<img src="${escapeHtml(logo)}" alt="" width="${imgSize}" height="${imgSize}" />`;
  }
  if (upper === 'PLP' || key.startsWith('Token:')) {
    return `<img src="${PLP_LOGO_URL}" alt="" width="${imgSize}" height="${imgSize}" />`;
  }
  const known = ASSET_ICONS[upper];
  if (known) return known;
  const label = upper.slice(0, 4) || '?';
  return `<span class="send-hero-mark">${escapeHtml(label)}</span>`;
}

export function collectWalletAssets(address, balance, txs) {
  const norm = address.trim();
  const bySymbol = new Map();

  const plpBal = parseFloat(String(balance).replace(/,/g, '')) || 0;
  bySymbol.set('PLP', {
    symbol: 'PLP',
    name: assetFullName('PLP'),
    balance: plpBal,
    logo: PLP_LOGO_URL,
  });

  for (const tx of txs) {
    const sym = txAssetSymbol(tx);
    if (!bySymbol.has(sym)) {
      bySymbol.set(sym, {
        symbol: sym,
        name: assetFullName(sym),
        balance: 0,
        logo: PLP_LOGO_URL,
      });
    }
    if (sym !== 'PLP') {
      bySymbol.get(sym).balance += txNetForAddress(tx, norm, sym);
    }
  }

  const list = Array.from(bySymbol.values()).filter(
    (a) => a.symbol === 'PLP' || Math.abs(a.balance) > 1e-12,
  );

  list.sort((a, b) => {
    if (a.symbol === 'PLP') return -1;
    if (b.symbol === 'PLP') return 1;
    return Math.abs(b.balance) - Math.abs(a.balance) || a.name.localeCompare(b.name);
  });

  return list;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function amountUnitHtml(amount, unit) {
  const ticker = unit ? `<span class="amt-unit">${escapeHtml(unit)}</span>` : '';
  return `<span class="amt"><span class="mono">${escapeHtml(amount)}</span>${ticker}</span>`;
}

const ACTION_ICONS = {
  in: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>',
  out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>',
  other: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v5l3 2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

function actionKind(direction) {
  if (direction === 'in') return 'in';
  if (direction === 'out') return 'out';
  return 'other';
}

function currencyMark(symbol) {
  const key = String(symbol || '').toUpperCase();
  if (key === 'PLP') return `<img src="${PLP_LOGO_URL}" alt="" width="28" height="28" />`;
  return ASSET_ICONS[key] || `<span class="activity-tx-letter">${escapeHtml((key || '?').slice(0, 1))}</span>`;
}

function activityRowHtml({ direction, label, symbol, amount, unit, fiat, timeLabel, datetime }) {
  const kind = actionKind(direction);
  const time = datetime
    ? `<time class="activity-tx-time" datetime="${escapeHtml(datetime)}">${escapeHtml(timeLabel || '')}</time>`
    : `<time class="activity-tx-time">${escapeHtml(timeLabel || '')}</time>`;
  const dollars = fiat ? `<span class="activity-tx-fiat">${escapeHtml(fiat)}</span>` : '';
  return `
    <span class="activity-tx-action activity-tx-action--${kind}" aria-hidden="true">${ACTION_ICONS[kind]}</span>
    <span class="activity-tx-asset" aria-hidden="true">${currencyMark(symbol)}</span>
    <span class="activity-tx-copy">
      <span class="activity-tx-dir activity-tx-dir--${kind}">${escapeHtml(label)}</span>
      ${time}
    </span>
    <span class="activity-tx-value">
      <span class="activity-tx-amount activity-tx-amount--${kind}">${amountUnitHtml(amount, unit)}</span>
      ${dollars}
    </span>
  `;
}

/** Ledger returns μPLP; show PLP to users. */
export function formatAssetBalance(value) {
  return formatUplpAsPlp(value, 8);
}

export function renderNetworkList(listEl, rows) {
  if (!listEl) return;
  listEl.innerHTML = '';
  for (const row of rows) {
    if (!row?.address) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'home-network-row';
    btn.dataset.network = row.id;
    btn.dataset.address = row.address;
    btn.innerHTML = `
      <span class="home-network-name">${escapeHtml(row.name)}</span>
      <span class="home-network-addr mono">${escapeHtml(shortAddress(row.address))}</span>
    `;
    listEl.appendChild(btn);
  }
}

export function networkAssetRows(ethereum, ton) {
  return [ethereum, ton].filter(Boolean);
}

export function renderHomeAssetCards(listEl, cards) {
  if (!listEl) return;
  listEl.innerHTML = '';
  for (const card of cards) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'home-asset-card';
    if (card.selected) btn.classList.add('asset-row--selected');
    btn.dataset.asset = card.symbol;
    btn.setAttribute('aria-pressed', card.selected ? 'true' : 'false');
    const mark = card.logo
      ? `<img src="${escapeHtml(card.logo)}" alt="" width="20" height="20" />`
      : `<span class="home-asset-mark">${escapeHtml(card.mark || card.symbol)}</span>`;
    const spark = card.sparkId
      ? `<svg id="${escapeHtml(card.sparkId)}" class="home-sparkline" viewBox="0 0 120 40" aria-hidden="true"></svg>`
      : `<span class="home-asset-network">${escapeHtml(card.network || '')}</span>`;
    const change = card.change
      ? `<span class="home-asset-change ${card.change.positive ? 'home-asset-change--up' : 'home-asset-change--down'}">${escapeHtml(card.change.text)}</span>`
      : '';
    btn.innerHTML = `
      <div class="home-asset-card-top">
        <span class="home-asset-card-icon">${mark}</span>
        <span class="home-asset-card-name">${escapeHtml(card.symbol)}</span>
      </div>
      ${spark}
      <div class="home-asset-card-foot">
        ${change}
        <span class="home-asset-bal">${amountUnitHtml(card.display, card.unit)}</span>
      </div>
    `;
    listEl.appendChild(btn);
  }
}

/** One line under the name: network, price, and day change. */
function marketLine(asset) {
  const parts = [];
  if (asset.network) parts.push(`<span class="assets-list-network">${escapeHtml(asset.network)}</span>`);
  if (asset.spot) parts.push(`<span class="assets-list-spot">${escapeHtml(asset.spot)}</span>`);
  if (asset.changeText) {
    const dir = asset.changeFlat ? 'flat' : asset.changeUp ? 'up' : 'down';
    parts.push(`<span class="assets-list-change assets-list-change--${dir}">${escapeHtml(asset.changeText)}</span>`);
  }
  return parts.length ? `<span class="assets-list-market">${parts.join('')}</span>` : '';
}

export function renderAssetsList(
  listEl,
  assets,
  t,
  { allowHide = false, homeDashboard = false, address = '', transactions = [] } = {},
) {
  if (!listEl) return;
  if (!assets.length) {
    listEl.innerHTML = `<p class="home-watch-empty">${t('assets.empty')}</p>`;
    return;
  }

  listEl.innerHTML = '';
  for (const asset of assets) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'assets-list-row';
    if (homeDashboard) btn.classList.add('assets-list-row--dashboard');
    btn.dataset.asset = asset.assetId || asset.symbol;
    if (asset.contract) btn.dataset.contract = asset.contract;
    const unit = asset.unit || (asset.symbol === 'PLP' ? 'PLP' : asset.symbol.replace(/^Token:/i, ''));
    const amount = asset.display != null ? asset.display : formatAssetBalance(asset.balance);
    const known = ASSET_ICONS[String(asset.symbol || '').toUpperCase()];
    const mark = asset.logo
      ? `<img src="${escapeHtml(asset.logo)}" alt="" width="32" height="32" />`
      : known || `<span class="home-asset-mark">${escapeHtml(asset.mark || unit)}</span>`;
    const sparkCol = homeDashboard
      ? `<span class="assets-list-spark-wrap" aria-hidden="true"><svg class="assets-list-spark" viewBox="0 0 120 40"></svg></span>`
      : '';
    btn.innerHTML = `
      <span class="assets-list-icon" aria-hidden="true">
        ${mark}
      </span>
      <span class="assets-list-main">
        <span class="assets-list-title">
          <span class="assets-list-name">${escapeHtml(asset.name)}</span>
          <span class="assets-list-apy">APY 5.12%</span>
        </span>
        ${marketLine(asset)}
        ${asset.contract ? `<span class="assets-list-contract mono" data-contract="${escapeHtml(asset.contract)}">${escapeHtml(asset.contract)}</span>` : ''}
      </span>
      ${sparkCol}
      <span class="assets-list-balance">
        ${
          asset.fiat
            ? `<span class="assets-list-amount">${escapeHtml(asset.fiat)}</span><span class="assets-list-fiat">${amountUnitHtml(amount, unit)}</span>`
            : `<span class="assets-list-amount">${amountUnitHtml(amount, unit)}</span>`
        }
        ${allowHide && (asset.contract || asset.master) ? `<span class="assets-list-hide" data-hide-token="${escapeHtml(asset.contract || asset.master)}" data-hide-mode="${asset.hidden ? 'unhide' : 'hide'}">${escapeHtml(t(asset.hidden ? 'tokens.unhide' : 'tokens.hide'))}</span>` : ''}
      </span>
    `;
    listEl.appendChild(btn);
    if (homeDashboard) {
      const sym = asset.symbol === 'PLP' ? 'PLP' : asset.symbol?.startsWith('Token:') ? asset.symbol : asset.symbol;
      const bal =
        asset.symbol === 'PLP'
          ? parseFloat(String(asset.balance ?? amount).replace(/,/g, '')) || 0
          : parseFloat(String(amount).replace(/,/g, '')) || 0;
      const spark = btn.querySelector('.assets-list-spark');
      renderSparkline(spark, getSparklinePoints(bal, transactions, address, sym));
    }
  }
}

function sortAllTransactions(txs) {
  return [...txs].sort((a, b) => tsMs(b) - tsMs(a));
}

function formatTxAssetUnit(symbol) {
  const s = String(symbol || 'PLP').trim();
  if (s === 'PLP') return 'PLP';
  if (s.startsWith('Token:')) return s.slice(6);
  return s;
}

export function renderActivityPreview(listEl, items, emptyText) {
  if (!listEl) return;
  if (!items.length) {
    listEl.innerHTML = `<p class="home-watch-empty">${emptyText}</p>`;
    return;
  }
  listEl.innerHTML = '';
  for (const item of items) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'activity-tx-row';
    if (item.receiptId) row.dataset.receipt = item.receiptId;
    row.innerHTML = activityRowHtml({
      direction: item.direction,
      label: item.label,
      symbol: item.symbol,
      amount: item.amount,
      unit: item.unit,
      fiat: item.fiat,
      timeLabel: item.timeLabel,
    });
    listEl.appendChild(row);
  }
}

export function renderActivityList(listEl, address, txs, t, locale) {
  if (!listEl) return;
  const rows = sortAllTransactions(txs);
  if (!rows.length) {
    listEl.innerHTML = `<p class="home-watch-empty">${t('home.noActivity')}</p>`;
    return;
  }

  listEl.innerHTML = '';
  for (const tx of rows) {
    const dir = txDirection(address, tx);
    const asset = txAssetSymbol(tx);
    const unit = formatTxAssetUnit(asset);
    const lock = isDealLock(tx);
    const role = lock ? dealRole(address, tx) : '';
    const sign = lock ? '' : dir === 'in' ? '+' : dir === 'out' ? '−' : '';
    const dirLabel = lock
      ? role === 'beneficiary'
        ? t('deals.guaranteedBadge')
        : t('deals.lockedBadge')
      : dir === 'in'
        ? t('asset.received')
        : dir === 'out'
          ? t('asset.sent')
          : t('asset.self');
    const amount = formatUplpAsPlp(tx.value ?? '0', 8);

    const row = document.createElement('div');
    row.className = 'activity-tx-row';
    row.innerHTML = activityRowHtml({
      direction: lock ? 'other' : dir,
      label: dirLabel,
      symbol: unit,
      amount: `${sign}${amount}`,
      unit,
      timeLabel: formatTxDateTime(tx.timestamp, locale),
      datetime: tsMs(tx) ? new Date(tsMs(tx)).toISOString() : '',
    });
    listEl.appendChild(row);
  }
}
