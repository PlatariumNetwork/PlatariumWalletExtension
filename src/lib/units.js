/**
 * Canonical on-chain unit is μPLP (integer).
 * UI shows / accepts PLP: 1 PLP = 1_000_000 μPLP.
 */
export const MICRO_PLP_PER_PLP = 1_000_000;

export function parseNumeric(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'bigint') return Number(value);
  const n = parseFloat(String(value ?? '').replace(/,/g, '').trim());
  return Number.isFinite(n) ? n : NaN;
}

export function uplpToPlp(uplp) {
  const n = parseNumeric(uplp);
  if (!Number.isFinite(n)) return NaN;
  return n / MICRO_PLP_PER_PLP;
}

export function plpToUplp(plp) {
  const n = parseNumeric(plp);
  if (!Number.isFinite(n) || n <= 0) {
    throw new Error('amount must be a positive PLP number');
  }
  const uplp = Math.round(n * MICRO_PLP_PER_PLP);
  if (uplp < 1) {
    throw new Error(`amount ${n} PLP rounds to 0 μPLP`);
  }
  return uplp;
}

/** Format ledger μPLP as PLP for balances / activity. */
export function formatUplpAsPlp(uplp, maxFractionDigits = 8) {
  const plp = uplpToPlp(uplp);
  if (!Number.isFinite(plp)) return String(uplp ?? '0');
  if (plp === 0) return '0';
  const abs = Math.abs(plp);
  let digits = maxFractionDigits;
  if (abs >= 1) digits = Math.min(maxFractionDigits, 6);
  if (abs >= 1000) digits = Math.min(digits, 4);
  let s = plp.toLocaleString(undefined, {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  });
  if (s.includes('.')) {
    s = s.replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.0+$/, '');
  }
  return s;
}
