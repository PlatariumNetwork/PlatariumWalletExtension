/**
 * History merge, asset filter, hidden tokens, and incoming detection.
 * No network calls and no signing.
 */
import { formatUplpAsPlp } from '../lib/units.js';

export function historyKey(row) {
  return `${row?.hash || ''}:${row?.contract || ''}:${row?.unit || ''}:${row?.direction || ''}`;
}

export function mergeHistory(existing, incoming) {
  const map = new Map();
  for (const row of [...(incoming || []), ...(existing || [])]) {
    const key = historyKey(row);
    if (!key || map.has(key)) continue;
    map.set(key, row);
  }
  return [...map.values()].sort((a, b) => (Number(b?.timestamp) || 0) - (Number(a?.timestamp) || 0));
}

export function activitySymbols(items) {
  const out = [];
  for (const item of items || []) {
    const symbol = String(item?.unit || item?.symbol || '').trim().toUpperCase();
    if (!symbol || out.includes(symbol)) continue;
    out.push(symbol);
  }
  return out;
}

export function filterActivity(items, symbol) {
  if (!symbol || symbol === 'all') return items || [];
  const wanted = String(symbol).toUpperCase();
  return (items || []).filter((item) => String(item?.unit || item?.symbol || '').toUpperCase() === wanted);
}

export function incomingId(row) {
  return `${row?.hash || ''}:${row?.unit || ''}`;
}

/** seen === null means this address has not been observed yet, so nothing is announced. */
export function freshIncoming(rows, seen) {
  const incoming = (rows || []).filter((row) => row?.direction === 'in' && row?.hash && row?.status !== 'failed');
  const ids = [...new Set(incoming.map(incomingId))];
  if (seen == null) return { fresh: [], seen: ids.slice(-200) };
  const known = new Set((seen || []).map(String));
  const fresh = [];
  const freshIds = new Set();
  for (const row of incoming) {
    const id = incomingId(row);
    if (known.has(id) || freshIds.has(id)) continue;
    freshIds.add(id);
    fresh.push(row);
  }
  const next = (seen || []).map(String);
  for (const id of ids) if (!known.has(id)) next.push(id);
  return { fresh, seen: next.slice(-200) };
}

export function isHiddenToken(hidden, token) {
  const ids = [token?.contract, token?.master, token?.assetId]
    .map((value) => String(value || '').trim().toLowerCase())
    .filter(Boolean);
  return ids.some((id) => hidden?.has?.(id));
}

export function mergeTracked(discovered, custom) {
  const map = new Map();
  for (const token of custom || []) {
    const key = String(token?.contract || token?.master || '').toLowerCase();
    if (key) map.set(key, token);
  }
  for (const token of discovered || []) {
    const key = String(token?.contract || token?.master || '').toLowerCase();
    if (!key) continue;
    map.set(key, { ...(map.get(key) || {}), ...token });
  }
  return [...map.values()];
}

export function plpIncomingRows(address, transactions) {
  const own = String(address || '');
  if (!own) return [];
  return (transactions || []).flatMap((tx) => {
    const hash = String(tx?.hash || tx?.tx_hash || tx?.id || '');
    const to = String(tx?.to || '');
    const from = String(tx?.from || '');
    if (!hash || to !== own || from === own) return [];
    return [{
      hash,
      direction: 'in',
      display: formatUplpAsPlp(tx?.value ?? '0', 8),
      unit: 'PLP',
      status: 'success',
    }];
  });
}

export function sameCursor(left, right) {
  return JSON.stringify(left ?? null) === JSON.stringify(right ?? null);
}

export function activityReceiptKind(row) {
  if (row?.kind === 'jetton') return 'jetton';
  if (row?.kind === 'token') return 'token';
  if (row?.kind === 'eth' || String(row?.unit || '').toUpperCase() === 'ETH') return 'eth';
  if (row?.kind === 'gram' || String(row?.unit || '').toUpperCase() === 'GRAM' || String(row?.unit || '').toUpperCase() === 'TON') {
    return 'gram';
  }
  return 'plp';
}

/** A hash alone is not confirmation. */
export function activityStatusKey(row) {
  const value = String(row?.status || '').toLowerCase();
  if (value === 'success' || value === 'confirmed' || value === 'ok') return 'send.statusConfirmed';
  if (value === 'failed' || value === 'error' || value === 'aborted') return 'send.statusFailed';
  if (value === 'pending' || value === 'submitted') return 'send.statusSubmitted';
  if (Number(row?.blockNumber) > 0) return 'send.statusConfirmed';
  if (!value) return 'send.statusSubmitted';
  return '';
}
