/** Spot USD prices for assets that have a public market. PLP is not priced here. */

export function formatUsd(amount) {
  if (!Number.isFinite(amount)) return '—';
  const sign = amount < 0 ? '−' : '';
  const [whole, frac] = Math.abs(amount).toFixed(2).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}$${grouped}.${frac}`;
}

export function quoteUsd(quantity, price) {
  const qty = typeof quantity === 'number' ? quantity : Number(String(quantity).replace(/,/g, ''));
  if (!Number.isFinite(qty) || !Number.isFinite(price) || price <= 0) return null;
  return qty * price;
}

export function dayChangePct(open, last) {
  const start = Number(open);
  const end = Number(last);
  if (!Number.isFinite(start) || start <= 0 || !Number.isFinite(end)) return null;
  return ((end - start) / start) * 100;
}

export function formatDayChange(pct) {
  if (!Number.isFinite(pct)) return '';
  const sign = pct > 0 ? '+' : pct < 0 ? '−' : '';
  return `${sign}${Math.abs(pct).toFixed(2)}%`;
}

async function spot(symbol, fetchImpl) {
  const res = await fetchImpl(`https://api.coinbase.com/v2/prices/${symbol}-USD/spot`);
  if (!res.ok) throw new Error(`USD price failed (${res.status})`);
  const body = await res.json();
  const price = Number(body?.data?.amount);
  if (!Number.isFinite(price) || price <= 0) throw new Error(`USD price for ${symbol} is missing`);
  return price;
}

// Coinbase exchange still names this pair TON-USD. The spot amount matches GRAM-USD.
const QUOTES = [
  { symbol: 'ETH', stats: 'ETH-USD' },
  { symbol: 'GRAM', stats: 'TON-USD' },
  { symbol: 'USDT', stats: 'USDT-USD' },
];

async function dayChange(product, fetchImpl) {
  const res = await fetchImpl(`https://api.exchange.coinbase.com/products/${product}/stats`);
  if (!res.ok) throw new Error(`24h change failed (${res.status})`);
  const body = await res.json();
  const pct = dayChangePct(body?.open, body?.last);
  if (pct == null) throw new Error(`24h change for ${product} is missing`);
  return pct;
}

export async function fetchUsdPrices(fetchImpl = fetch) {
  const rows = await Promise.all(
    QUOTES.map(async (quote) => {
      const [price, change] = await Promise.allSettled([
        spot(quote.symbol, fetchImpl),
        dayChange(quote.stats, fetchImpl),
      ]);
      return {
        symbol: quote.symbol,
        price: price.status === 'fulfilled' ? price.value : null,
        change: change.status === 'fulfilled' ? change.value : null,
      };
    }),
  );
  const prices = { ETH: null, GRAM: null, USDT: null, change: { ETH: null, GRAM: null, USDT: null } };
  for (const row of rows) {
    prices[row.symbol] = row.price;
    prices.change[row.symbol] = row.change;
  }
  return prices;
}
