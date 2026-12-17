import { dayChangePct, fetchUsdPrices, formatDayChange, formatUsd, quoteUsd } from '../src/networks/usd-prices.js';

if (formatUsd(240.1) !== '$240.10') throw new Error(formatUsd(240.1));
if (formatUsd(1234.5) !== '$1,234.50') throw new Error(formatUsd(1234.5));
if (quoteUsd('0.105', 2000) !== 210) throw new Error('eth quote');
if (quoteUsd('…', 2000) !== null) throw new Error('loading amount must not be priced');
if (quoteUsd('2', null) !== null) throw new Error('missing price');

const prices = await fetchUsdPrices(async (url) => {
  const symbol = url.includes('USDT') ? 'USDT' : url.includes('ETH') ? 'ETH' : 'GRAM';
  const amount = symbol === 'ETH' ? '2000' : symbol === 'USDT' ? '1' : '1.5';
  return {
    ok: true,
    json: async () => ({ data: { amount } }),
  };
});
if (prices.ETH !== 2000 || prices.GRAM !== 1.5 || prices.USDT !== 1) throw new Error('prices');
const total = quoteUsd('0.105', prices.ETH) + quoteUsd('2', prices.GRAM) + quoteUsd('200', prices.USDT);
if (formatUsd(total) !== '$413.00') throw new Error(formatUsd(total));
if (prices.change.ETH != null || prices.change.GRAM != null) throw new Error('missing stats must not invent a change');

const pct = dayChangePct('2270.02', '2282.76');
if (Math.abs(pct - 0.561226) > 0.001) throw new Error(String(pct));
if (formatDayChange(pct) !== '+0.56%') throw new Error(formatDayChange(pct));
if (formatDayChange(-1.2) !== '−1.20%') throw new Error(formatDayChange(-1.2));
if (dayChangePct('0', '1') !== null) throw new Error('open must be positive');

const moved = await fetchUsdPrices(async (url) => {
  if (url.includes('/stats')) {
    const last = url.includes('ETH-USD') ? '110' : '90';
    return { ok: true, json: async () => ({ open: '100', last }) };
  }
  const symbol = url.includes('USDT') ? 'USDT' : url.includes('ETH') ? 'ETH' : 'GRAM';
  return { ok: true, json: async () => ({ data: { amount: symbol === 'ETH' ? '110' : '1' } }) };
});
if (moved.change.ETH <= 0 || moved.change.GRAM >= 0) throw new Error('24h direction');
if (moved.ETH !== 110) throw new Error('spot still loads beside the change');

console.log('usd tests: OK');
