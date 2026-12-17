import {
  activityReceiptKind,
  activityStatusKey,
  activitySymbols,
  filterActivity,
  freshIncoming,
  isHiddenToken,
  mergeHistory,
  mergeTracked,
  plpIncomingRows,
} from '../src/popup/daily.js';

const older = [{ hash: 'old', unit: 'ETH', direction: 'out', timestamp: 1, display: '1' }];
const newer = [{ hash: 'new', unit: 'ETH', direction: 'in', timestamp: 3, display: '2' }, older[0]];
const merged = mergeHistory(older, newer);
if (merged.map((row) => row.hash).join() !== 'new,old') throw new Error('history order');
if (mergeHistory(merged, newer).length !== 2) throw new Error('history duplicated');

const feed = [
  { unit: 'PLP', symbol: 'PLP' },
  { unit: 'ETH', symbol: 'ETH' },
  { unit: 'ETH', symbol: 'ETH' },
  { unit: 'USDT', symbol: 'USDT' },
];
if (activitySymbols(feed).join() !== 'PLP,ETH,USDT') throw new Error('symbols');
if (filterActivity(feed, 'ETH').length !== 2 || filterActivity(feed, 'all').length !== 4) throw new Error('filter');

const first = freshIncoming([{ hash: 'a', unit: 'ETH', direction: 'in', display: '1' }], null);
if (first.fresh.length !== 0 || first.seen.join() !== 'a:ETH') throw new Error('first sight notified');
const next = freshIncoming(
  [
    { hash: 'a', unit: 'ETH', direction: 'in', display: '1' },
    { hash: 'b', unit: 'USDT', direction: 'in', display: '4', status: 'success' },
    { hash: 'c', unit: 'GRAM', direction: 'out', display: '1' },
    { hash: 'd', unit: 'ETH', direction: 'in', display: '1', status: 'failed' },
  ],
  first.seen,
);
if (next.fresh.length !== 1 || next.fresh[0].hash !== 'b') throw new Error('incoming diff');

const hidden = new Set(['0xabc']);
if (!isHiddenToken(hidden, { contract: '0xABC' })) throw new Error('hidden contract');
if (isHiddenToken(hidden, { symbol: 'ETH' })) throw new Error('native hidden');

const tracked = mergeTracked([{ contract: '0xabc', display: '2' }], [{ contract: '0xabc', display: '1', pinned: true }]);
if (tracked.length !== 1 || tracked[0].display !== '2' || tracked[0].pinned !== true) throw new Error('tracked merge');

const own = 'Px' + 'ab'.repeat(33);
const plp = plpIncomingRows(own, [
  { hash: 'p1', from: 'Pxother', to: own, value: '1000000' },
  { hash: 'p2', from: own, to: own, value: '1' },
  { from: 'Pxother', to: own, value: '1' },
]);
if (plp.length !== 1 || plp[0].display !== '1' || plp[0].unit !== 'PLP') throw new Error(`plp incoming ${JSON.stringify(plp)}`);

if (activityReceiptKind({ kind: 'token', unit: 'USDT' }) !== 'token') throw new Error('token kind');
if (activityReceiptKind({ kind: 'jetton', unit: 'USDT' }) !== 'jetton') throw new Error('jetton kind');
if (activityReceiptKind({ unit: 'ETH' }) !== 'eth') throw new Error('eth kind');
if (activityReceiptKind({ hash: 'abc' }) !== 'plp') throw new Error('hash became a chain');
if (activityStatusKey({ hash: '0xabc' }) !== 'send.statusSubmitted') throw new Error('hash confirmed a transfer');
if (activityStatusKey({ status: 'success' }) !== 'send.statusConfirmed') throw new Error('success');
if (activityStatusKey({ status: 'failed' }) !== 'send.statusFailed') throw new Error('failed');

console.log('daily tests ok');
