import { drawQrToCanvas } from './qr.js';
import { formatUplpAsPlp } from '../lib/units.js';

const ZERO_BALANCE = '0';

function tsMs(tx) {
  const t = tx?.timestamp ?? 0;
  if (!t) return 0;
  return t > 1e12 ? t : t * 1000;
}

function canonicalAssetSymbol(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (s.toLowerCase() === 'native' || s.toUpperCase() === 'PLP') return 'PLP';
  if (s.toLowerCase().startsWith('token:')) return s.slice(6).toUpperCase();
  return s.toUpperCase();
}

export function txAssetSymbol(tx) {
  const fromAsset = canonicalAssetSymbol(tx?.asset);
  if (fromAsset) return fromAsset;
  const fromType = canonicalAssetSymbol(tx?.assetType);
  return fromType || 'PLP';
}

function sameAccount(left, right) {
  const a = String(left || '').trim();
  const b = String(right || '').trim();
  if (!a || !b) return false;
  if (a.startsWith('0x') || b.startsWith('0x')) return a.toLowerCase() === b.toLowerCase();
  return a === b;
}

function txNetForAddress(tx, address, asset) {
  if (txAssetSymbol(tx) !== asset) return 0;
  const amt = parseFloat(String(tx.value ?? 0).replace(/,/g, '')) || 0;
  if (sameAccount(tx.from, address) && sameAccount(tx.to, address)) return 0;
  if (sameAccount(tx.to, address)) return amt;
  if (sameAccount(tx.from, address)) return -amt;
  return 0;
}

function chartParties(address, direction) {
  if (direction === 'in') return { from: '', to: address };
  if (direction === 'out') return { from: address, to: '' };
  return { from: address, to: address };
}

function startOfLocalDay(ms) {
  const day = new Date(ms);
  day.setHours(0, 0, 0, 0);
  return day.getTime();
}

function addLocalDays(ms, days) {
  const day = new Date(ms);
  day.setDate(day.getDate() + days);
  day.setHours(0, 0, 0, 0);
  return day.getTime();
}

/** ETH, GRAM and token pages keep history in chainRows, not in the Platarium ledger. */
export function chainChartSeries(data, selectedAsset) {
  const kind = data?.assetKind;
  const chain = selectedAsset === 'ETH' || selectedAsset === 'GRAM' || kind === 'token' || kind === 'jetton';
  if (!chain) return null;
  const asset = selectedAsset === 'ETH' || selectedAsset === 'GRAM' ? selectedAsset : data.assetSymbol || selectedAsset;
  const owner = data.address || 'owner';
  const rows = (data.chainRows || []).filter((row) => {
    if (row.status === 'failed') return false;
    if (selectedAsset === 'ETH') return row.kind === 'eth' || row.unit === 'ETH';
    if (selectedAsset === 'GRAM') return row.kind !== 'jetton' && (row.unit === 'GRAM' || row.unit === 'TON');
    return row.unit === asset;
  });
  return {
    asset,
    balance: data.displayBalance ?? data.balance,
    amountMode: 'human',
    address: owner,
    txs: rows.map((row) => ({
      asset,
      value: row.display,
      timestamp: row.timestamp,
      ...chartParties(owner, row.direction),
    })),
  };
}

export function txDirection(address, tx) {
  const norm = address.trim();
  const from = tx.from?.trim();
  const to = tx.to?.trim();
  if (from === norm && to === norm) return 'self';
  if (to === norm) return 'in';
  if (from === norm) return 'out';
  return 'out';
}

export function shortHash(hash) {
  const h = String(hash || '').trim();
  if (h.length <= 14) return h;
  return `${h.slice(0, 8)}…${h.slice(-6)}`;
}

export function formatTxAge(timestamp, t) {
  if (!timestamp) return '-';
  const ts = timestamp > 1e12 ? timestamp : timestamp * 1000;
  const diff = Math.max(0, Date.now() - ts);
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h`;
  const days = Math.floor(hr / 24);
  if (days < 7) return `${days}d`;
  return new Date(ts).toLocaleDateString();
}

export function formatTxDateTime(timestamp, locale) {
  if (!timestamp) return '-';
  const ts = timestamp > 1e12 ? timestamp : timestamp * 1000;
  return new Date(ts).toLocaleString(locale || undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function formatChartDayLabel(ms, locale) {
  return new Date(ms).toLocaleDateString(locale || undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatChartAmount(n, amountMode) {
  if (amountMode === 'human') {
    const value = Number(n);
    if (!Number.isFinite(value) || value === 0) return '0';
    const abs = Math.abs(value);
    const digits = abs >= 1000 ? 2 : abs >= 1 ? 4 : 6;
    return value.toLocaleString('en-US', { maximumFractionDigits: digits });
  }
  return formatUplpAsPlp(n, 8);
}

export function buildChartPoints(balance, txs, address, asset, rangeKey, locale) {
  const endDay = startOfLocalDay(Date.now());
  const current = parseFloat(String(balance).replace(/,/g, '')) || 0;

  let bucketCount;
  let startMs;
  if (rangeKey === '7d') {
    bucketCount = 7;
    startMs = addLocalDays(endDay, -(bucketCount - 1));
  } else if (rangeKey === '28d') {
    bucketCount = 28;
    startMs = addLocalDays(endDay, -(bucketCount - 1));
  } else {
    const assetTxs = txs.filter((tx) => txAssetSymbol(tx) === asset && tsMs(tx) > 0);
    const oldest = assetTxs.length ? startOfLocalDay(Math.min(...assetTxs.map(tsMs))) : addLocalDays(endDay, -6);
    bucketCount = Math.min(60, Math.max(7, Math.round((endDay - oldest) / 86400000) + 1));
    startMs = addLocalDays(endDay, -(bucketCount - 1));
  }

  const netAfterStart = txs
    .filter((tx) => txAssetSymbol(tx) === asset && tsMs(tx) >= startMs)
    .reduce((sum, tx) => sum + txNetForAddress(tx, address, asset), 0);

  let running = current - netAfterStart;
  const points = [];

  for (let i = 0; i < bucketCount; i++) {
    const dayStart = addLocalDays(startMs, i);
    const dayEnd = addLocalDays(dayStart, 1);
    let dayIn = 0;
    let dayOut = 0;
    for (const tx of txs) {
      const t = tsMs(tx);
      if (txAssetSymbol(tx) !== asset) continue;
      if (t >= dayStart && t < dayEnd) {
        const net = txNetForAddress(tx, address, asset);
        running += net;
        if (net > 0) dayIn += net;
        else if (net < 0) dayOut += Math.abs(net);
      }
    }
    points.push({
      t: dayStart,
      v: Math.max(0, running),
      incoming: dayIn,
      outgoing: dayOut,
      label: formatChartDayLabel(dayStart, locale),
    });
  }

  if (points.length) points[points.length - 1].v = current;
  if (!points.length) {
    points.push({
      t: endDay,
      v: current,
      incoming: 0,
      outgoing: 0,
      label: formatChartDayLabel(endDay, locale),
    });
  }

  return points;
}

function buildTooltipHtml(point, asset, amountMode) {
  const inAmt = formatChartAmount(point.incoming, amountMode);
  const outAmt = formatChartAmount(point.outgoing, amountMode);
  return `
    <span class="asset-chart-tooltip-day">${point.label}</span>
    <span class="asset-chart-tooltip-row asset-chart-tooltip-row--in">+${inAmt} ${asset}</span>
    <span class="asset-chart-tooltip-row asset-chart-tooltip-row--out">−${outAmt} ${asset}</span>
  `;
}

function hideChartTooltip(tooltipEl) {
  if (!tooltipEl) return;
  tooltipEl.classList.add('hidden');
  tooltipEl.setAttribute('aria-hidden', 'true');
  tooltipEl.style.left = '';
  tooltipEl.style.transform = '';
  tooltipEl.style.visibility = '';
}

function positionChartTooltip(tooltipEl, zone, container) {
  if (!tooltipEl || !zone || !container) return;

  const pad = 10;
  const zoneRect = zone.getBoundingClientRect();
  const boxRect = container.getBoundingClientRect();
  let centerX = zoneRect.left - boxRect.left + zoneRect.width / 2;

  tooltipEl.style.visibility = 'hidden';
  const tipWidth = tooltipEl.offsetWidth;
  const half = tipWidth / 2;
  centerX = Math.max(pad + half, Math.min(centerX, boxRect.width - pad - half));

  tooltipEl.style.left = `${Math.round(centerX)}px`;
  tooltipEl.style.transform = 'translateX(-50%)';
  tooltipEl.style.visibility = '';
}

function syncTooltipMinWidth(tooltipEl, points, asset, amountMode) {
  if (!tooltipEl || !points.length) return;

  let maxW = 0;
  const wasHidden = tooltipEl.classList.contains('hidden');
  tooltipEl.classList.remove('hidden');
  tooltipEl.setAttribute('aria-hidden', 'false');
  tooltipEl.style.visibility = 'hidden';
  tooltipEl.style.left = '0';
  tooltipEl.style.transform = 'none';

  for (const point of points) {
    tooltipEl.innerHTML = buildTooltipHtml(point, asset, amountMode);
    maxW = Math.max(maxW, tooltipEl.offsetWidth);
  }

  tooltipEl.style.minWidth = `${maxW}px`;
  tooltipEl.style.visibility = '';
  tooltipEl.innerHTML = '';
  if (wasHidden) {
    tooltipEl.classList.add('hidden');
    tooltipEl.setAttribute('aria-hidden', 'true');
  }
}

function showChartTooltip(tooltipEl, point, asset, zone, container, amountMode) {
  if (!tooltipEl || !point) return;
  tooltipEl.innerHTML = buildTooltipHtml(point, asset, amountMode);
  tooltipEl.classList.remove('hidden');
  tooltipEl.setAttribute('aria-hidden', 'false');
  positionChartTooltip(tooltipEl, zone, container);
}

export function renderBalanceChart(svg, points, opts = {}) {
  if (!svg) return;
  const { asset = 'PLP', tooltipEl, hitsEl, amountMode = 'uplp' } = opts;
  const width = 320;
  const height = 120;
  const padX = 4;
  const padY = 8;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const values = points.map((p) => p.v);
  const minV = Math.min(...values, 0);
  const maxV = Math.max(...values, minV + 1e-9);
  const span = maxV - minV || 1;

  const coords = points.map((p, i) => {
    const x = padX + (points.length <= 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
    const y = padY + innerH - ((p.v - minV) / span) * innerH;
    return { x, y };
  });

  const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const area = `${line} L${coords[coords.length - 1].x.toFixed(1)},${(padY + innerH).toFixed(1)} L${coords[0].x.toFixed(1)},${(padY + innerH).toFixed(1)} Z`;

  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.innerHTML = `
    <defs>
      <linearGradient id="asset-chart-fill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(255, 255, 255, 0.16)" />
        <stop offset="100%" stop-color="rgba(255, 255, 255, 0)" />
      </linearGradient>
    </defs>
    <path d="${area}" fill="url(#asset-chart-fill)" />
    <path d="${line}" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    ${coords.map((c, i) => `<circle class="asset-chart-dot" data-idx="${i}" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3" fill="#ffffff" opacity="0" />`).join('')}
  `;

  if (!hitsEl) return;
  hitsEl.innerHTML = '';
  const container = hitsEl.parentElement;
  if (tooltipEl) syncTooltipMinWidth(tooltipEl, points, asset, amountMode);

  points.forEach((point, i) => {
    const zone = document.createElement('button');
    zone.type = 'button';
    zone.className = 'asset-chart-hit';
    zone.dataset.idx = String(i);
    zone.setAttribute(
      'aria-label',
      `${point.label}: +${formatChartAmount(point.incoming, amountMode)} ${asset}, −${formatChartAmount(point.outgoing, amountMode)} ${asset}`,
    );

    const show = () => {
      hitsEl.querySelectorAll('.asset-chart-hit').forEach((z) => z.classList.remove('asset-chart-hit--active'));
      zone.classList.add('asset-chart-hit--active');
      svg.querySelectorAll('.asset-chart-dot').forEach((dot) => {
        dot.setAttribute('opacity', dot.dataset.idx === String(i) ? '1' : '0');
      });
      showChartTooltip(tooltipEl, point, asset, zone, container, amountMode);
    };

    zone.addEventListener('mouseenter', show);
    zone.addEventListener('focus', show);
    zone.addEventListener('mouseleave', () => {
      zone.classList.remove('asset-chart-hit--active');
      const dot = svg.querySelector(`.asset-chart-dot[data-idx="${i}"]`);
      if (dot) dot.setAttribute('opacity', '0');
      hideChartTooltip(tooltipEl);
    });
    zone.addEventListener('blur', () => {
      zone.classList.remove('asset-chart-hit--active');
      hideChartTooltip(tooltipEl);
    });

    hitsEl.appendChild(zone);
  });

  hitsEl.addEventListener('mouseleave', () => {
    hitsEl.querySelectorAll('.asset-chart-hit').forEach((z) => z.classList.remove('asset-chart-hit--active'));
    svg.querySelectorAll('.asset-chart-dot').forEach((dot) => dot.setAttribute('opacity', '0'));
    hideChartTooltip(tooltipEl);
  });
}

export function filterAssetTransactions(txs, asset) {
  return txs
    .filter((tx) => txAssetSymbol(tx) === asset)
    .sort((a, b) => tsMs(b) - tsMs(a));
}

export function parseBalanceValue(raw) {
  if (raw == null || raw === '') return ZERO_BALANCE;
  const s = String(raw);
  const n = parseFloat(s.replace(/,/g, ''));
  if (Number.isFinite(n)) return s;
  return ZERO_BALANCE;
}

export function renderReceiveQr(canvas, address) {
  if (!canvas || !address) return;
  drawQrToCanvas(canvas, address, { margin: 10, dark: '#09090b', light: '#fafafa' });
}
