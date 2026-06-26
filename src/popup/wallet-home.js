import {
  buildChartPoints,
  filterAssetTransactions,
  shortHash,
  txAssetSymbol,
  txDirection,
  formatTxAge,
  formatTxDateTime,
} from './asset-page.js';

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
    const sign = dir === 'in' ? '+' : dir === 'out' ? '−' : '';
    const changeClass = dir === 'in' ? 'up' : dir === 'out' ? 'down' : 'flat';
    const row = document.createElement('div');
    row.className = 'home-watch-row';
    row.innerHTML = `
      <div class="home-watch-icon">
        <img src="https://prevedere.platarium.com/logo/PlatariumWalletCLI.png" alt="" width="22" height="22" />
      </div>
      <div class="home-watch-main">
        <span class="home-watch-name">${asset}</span>
        <span class="home-watch-sub mono" title="${tx.hash || ''}">${shortHash(tx.hash)}</span>
      </div>
      <div class="home-watch-right">
        <span class="home-watch-price">${sign}${tx.value ?? '0'} ${asset}</span>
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

export function assetFullName(symbol) {
  const s = String(symbol || 'PLP').trim();
  if (s === 'PLP') return 'Platarium';
  if (s.startsWith('Token:')) return s.slice(6);
  return s;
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

export function formatAssetBalance(value) {
  const n = typeof value === 'number' ? value : parseFloat(String(value).replace(/,/g, ''));
  if (!Number.isFinite(n)) return '0';
  if (Math.abs(n) >= 1e12) return n.toExponential(6);
  return n.toLocaleString(undefined, { maximumFractionDigits: 8 });
}

export function renderAssetsList(listEl, assets, t) {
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
    btn.dataset.asset = asset.symbol;
    const unit = asset.symbol === 'PLP' ? 'PLP' : asset.symbol.replace(/^Token:/i, '');
    btn.innerHTML = `
      <span class="assets-list-icon" aria-hidden="true">
        <img src="${asset.logo}" alt="" width="24" height="24" />
      </span>
      <span class="assets-list-main">
        <span class="assets-list-name">${escapeHtml(asset.name)}</span>
      </span>
      <span class="assets-list-balance">
        <span class="assets-list-amount mono">${formatAssetBalance(asset.balance)}</span>
        <span class="assets-list-unit">${escapeHtml(unit)}</span>
      </span>
    `;
    listEl.appendChild(btn);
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
    const sign = dir === 'in' ? '+' : dir === 'out' ? '−' : '';
    const dirLabel =
      dir === 'in' ? t('asset.received') : dir === 'out' ? t('asset.sent') : t('asset.self');
    const dirClass =
      dir === 'in' ? 'activity-tx-dir--in' : dir === 'out' ? 'activity-tx-dir--out' : 'activity-tx-dir--self';
    const amount = tx.value ?? '0';

    const row = document.createElement('div');
    row.className = 'activity-tx-row';
    row.innerHTML = `
      <div class="activity-tx-main">
        <span class="activity-tx-dir ${dirClass}">${escapeHtml(dirLabel)}</span>
        <span class="activity-tx-amount mono">${sign}${escapeHtml(String(amount))} ${escapeHtml(unit)}</span>
      </div>
      <time class="activity-tx-time" datetime="${tsMs(tx) ? new Date(tsMs(tx)).toISOString() : ''}">${escapeHtml(formatTxDateTime(tx.timestamp, locale))}</time>
    `;
    listEl.appendChild(row);
  }
}
