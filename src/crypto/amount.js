/** Human decimal amount to an integer of `decimals` places. */
export function parseUnits(amount, decimals) {
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 36) throw new Error('Invalid amount');
  const text = String(amount ?? '').trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(text)) throw new Error('Invalid amount');
  const [whole, frac = ''] = text.split('.');
  if (frac.length > decimals) throw new Error('Invalid amount');
  const value = BigInt((whole || '0') + frac.padEnd(decimals, '0'));
  if (value <= 0n) throw new Error('Invalid amount');
  return value;
}
