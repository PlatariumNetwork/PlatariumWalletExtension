import {
  DEFAULT_SEPOLIA_RPC,
  parseExplorerTokenTransfers,
  parseExplorerTokens,
  balanceLabel,
  collectTokenContracts,
  decodeAbiString,
  fetchSepoliaAssets,
  fetchSepoliaBalance,
  quoteSepoliaMaxFee,
  readSepoliaHistory,
  readSepoliaReceipt,
  readSepoliaToken,
  receiptStatus,
  transferDirection,
  withReceipts,
} from '../src/networks/sepolia.js';

const wallet = '0x9858EfFD232B4033E47d90003D41EC34EcaEda94';
const other = '0x1111111111111111111111111111111111111111';
const token = '0x2222222222222222222222222222222222222222';
const zero = '0x0000000000000000000000000000000000000000';
const transfer = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const endpoint = 'https://sepolia.example/rpc';

function padAddress(address) {
  return `0x${address.slice(2).toLowerCase().padStart(64, '0')}`;
}
function word(value) {
  return BigInt(value).toString(16).padStart(64, '0');
}

if (transferDirection(wallet, other, wallet) !== 'in') throw new Error('incoming');
if (transferDirection(wallet, wallet, other) !== 'out') throw new Error('outgoing');
if (receiptStatus(null) !== 'pending') throw new Error('pending');
if (receiptStatus({ status: '0x1' }) !== 'success') throw new Error('success');
if (receiptStatus({ status: '0x0' }) !== 'failed') throw new Error('failed');
if (balanceLabel({ status: 'error', error: 'down' }).display !== '—') throw new Error('error became a balance');
if (balanceLabel({ status: 'ok', display: '0' }).display !== '0') throw new Error('real zero');

const contracts = collectTokenContracts([
  { address: token },
  { address: token.toUpperCase() },
  { address: zero },
  { address: '0x3333333333333333333333333333333333333333' },
]);
if (contracts.length !== 2 || contracts.includes(zero)) throw new Error('contract set');

const symbol = decodeAbiString(`0x${word(32)}${word(3)}${'555344'.padEnd(64, '0')}`);
if (symbol !== 'USD') throw new Error(symbol);

let calls = 0;
try {
  await fetchSepoliaBalance(wallet, { endpoint: '  ', fetchImpl: () => { calls += 1; } });
} catch (err) {
  if (!String(err.message).includes('empty')) throw err;
}
if (calls !== 0) throw new Error('empty endpoint still called the network');

let balanceReads = 0;
let sawMnemonic = false;
try {
  await fetchSepoliaBalance(wallet, {
    endpoint,
    fetchImpl: async (url, init) => {
      if (url !== endpoint) throw new Error(url);
      const body = JSON.parse(init.body);
      if (JSON.stringify(body).includes('mnemonic') || JSON.stringify(body).includes(wallet.slice(2)) && body.method === 'eth_chainId') {
        /* chain id must not include the address */
      }
      if (JSON.stringify(body).toLowerCase().includes('mnemonic')) sawMnemonic = true;
      if (body.method === 'eth_chainId') return { ok: true, json: async () => ({ result: '0x1' }) };
      balanceReads += 1;
      return { ok: true, json: async () => ({ result: '0x1' }) };
    },
  });
} catch (err) {
  if (!String(err.message).includes('not Sepolia')) throw err;
}
if (balanceReads !== 0 || sawMnemonic) throw new Error('mainnet balance or secret was sent');

const inHash = '0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const outHash = '0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
const receiptCalls = [];
const history = await readSepoliaHistory(wallet, {
  endpoint,
  fetchImpl: async (url, init) => {
    if (url !== endpoint) throw new Error(url);
    const body = JSON.parse(init.body);
    if (JSON.stringify(body).toLowerCase().includes('mnemonic')) throw new Error('secret in request');
    if (body.method === 'eth_chainId') return { ok: true, json: async () => ({ result: '0xaa36a7' }) };
    if (body.method === 'eth_blockNumber') return { ok: true, json: async () => ({ result: '0x3000' }) };
    if (body.method === 'eth_getLogs') {
      const topics = body.params[0].topics;
      const incoming = topics[2];
      const log = incoming
        ? {
            address: token,
            topics: [transfer, padAddress(other), padAddress(wallet)],
            data: `0x${word(5)}`,
            transactionHash: inHash,
            logIndex: '0x1',
          }
        : {
            address: token,
            topics: [transfer, padAddress(wallet), padAddress(other)],
            data: `0x${word(2)}`,
            transactionHash: outHash,
            logIndex: '0x2',
          };
      const duplicate = { ...log, address: zero };
      return { ok: true, json: async () => ({ result: [log, log, duplicate] }) };
    }
    if (body.method === 'eth_getTransactionReceipt') {
      receiptCalls.push(body.params[0]);
      const hash = body.params[0];
      return { ok: true, json: async () => ({ result: hash === outHash ? { status: '0x1' } : null }) };
    }
    throw new Error(body.method);
  },
});
const incoming = history.rows.find((row) => row.hash === inHash);
const outgoing = history.rows.find((row) => row.hash === outHash);
if (!incoming || incoming.direction !== 'in' || incoming.status !== 'pending') throw new Error('incoming row');
if (!outgoing || outgoing.direction !== 'out' || outgoing.status !== 'success') throw new Error('outgoing row');
if (history.contracts.length !== 1 || history.contracts[0] !== token) throw new Error('contracts');
if (history.rows.some((row) => row.contract === zero)) throw new Error('zero contract row');

const again = await withReceipts(endpoint, [{ hash: outHash, status: 'pending' }], async () => {
  throw new Error('receipt polled after success was stored');
}, new Map([[outHash, 'success']]));
if (again[0].status !== 'success') throw new Error('stored receipt');

let failedLogs = false;
try {
  await readSepoliaHistory(wallet, {
    endpoint,
    fetchImpl: async (_url, init) => {
      const body = JSON.parse(init.body);
      if (body.method === 'eth_chainId') return { ok: true, json: async () => ({ result: '0xaa36a7' }) };
      if (body.method === 'eth_blockNumber') return { ok: true, json: async () => ({ result: '0x10' }) };
      return { ok: true, json: async () => ({ error: { message: 'history down' } }) };
    },
  });
} catch (err) {
  failedLogs = String(err.message).includes('history down');
}
if (!failedLogs) throw new Error('failed history returned rows');

const nativeHash = '0x22859bdb1d44344fc76aad14bc80722257ac60896b8e9797d2e26ad1dd959ff9';
const nativeHistory = await readSepoliaHistory(wallet, {
  endpoint,
  fetchImpl: async (url, init) => {
    if (String(url).includes('blockscout.com')) {
      return {
        ok: true,
        json: async () => ({
          items: [{
            hash: nativeHash,
            value: '105000000000000000',
            from: { hash: other },
            to: { hash: wallet },
            status: 'ok',
            timestamp: '2026-11-02T19:45:36.000000Z',
          }],
        }),
      };
    }
    const body = JSON.parse(init.body);
    if (body.method === 'eth_chainId') return { ok: true, json: async () => ({ result: '0xaa36a7' }) };
    throw new Error('logs unavailable');
  },
});
const native = nativeHistory.rows.find((row) => row.hash === nativeHash);
if (!native || native.direction !== 'in' || native.display !== '0.105' || native.unit !== 'ETH') {
  throw new Error('native Sepolia transfer was dropped');
}

const tokenResult = await readSepoliaToken(token, wallet, {
  endpoint,
  fetchImpl: async (_url, init) => {
    const body = JSON.parse(init.body);
    if (body.method === 'eth_chainId') return { ok: true, json: async () => ({ result: '0xaa36a7' }) };
    if (body.method === 'eth_call') {
      const data = body.params[0].data;
      if (!data.includes(wallet.slice(2).toLowerCase()) && data.startsWith('0x70a08231')) {
        throw new Error('balanceOf used the wrong address');
      }
      if (data.startsWith('0x70a08231')) return { ok: true, json: async () => ({ result: `0x${word(1000000)}` }) };
      if (data.startsWith('0x95d89b41')) return { ok: true, json: async () => ({ result: `0x${word(32)}${word(3)}${'455448'.padEnd(64, '0')}` }) };
      if (data.startsWith('0x313ce567')) return { ok: true, json: async () => ({ result: `0x${word(6)}` }) };
    }
    throw new Error(body.method);
  },
});
if (tokenResult.symbol !== 'ETH' || tokenResult.contract !== token || tokenResult.display !== '1') {
  throw new Error(`token meta ${tokenResult.symbol} ${tokenResult.display}`);
}

const busy = 'https://sepolia.example/busy';
const recovered = await fetchSepoliaBalance(wallet, {
  endpoint: busy,
  fetchImpl: async (url, init) => {
    if (url === busy) return { ok: false, status: 429, json: async () => ({}) };
    if (url !== DEFAULT_SEPOLIA_RPC) throw new Error(url);
    const body = JSON.parse(init.body);
    if (body.method === 'eth_chainId') return { ok: true, status: 200, json: async () => ({ result: '0xaa36a7' }) };
    if (body.method === 'eth_getBalance') {
      return { ok: true, status: 200, json: async () => ({ result: '0x17508f1956a8000' }) };
    }
    throw new Error(body.method);
  },
});
if (recovered.display !== '0.105' || recovered.endpoint !== DEFAULT_SEPOLIA_RPC) {
  throw new Error(`fallback balance ${recovered.display} ${recovered.endpoint}`);
}

const usdt = '0x0F3a990cdDb2f3675372250a0D849B53528E60f8';
const listed = parseExplorerTokens([
  { value: '100000000', token: { type: 'ERC-20', symbol: 'USDT', decimals: '6', address_hash: usdt } },
  { value: '105000000000000000', token: { type: 'ERC-20', symbol: null, decimals: null, address_hash: '0xfffffffffffffffffffffffffffffffffffffffe' } },
]);
if (listed.length !== 1 || listed[0].display !== '100' || listed[0].symbol !== 'USDT') {
  throw new Error(`explorer usdt ${JSON.stringify(listed)}`);
}
const moved = parseExplorerTokenTransfers({
  items: [{
    tx_hash: '0x' + 'ab'.repeat(32),
    from: { hash: other },
    to: { hash: wallet },
    total: { value: '100000000' },
    timestamp: '2026-11-03T10:48:12.000000Z',
    token: { type: 'ERC-20', symbol: 'USDT', decimals: '6', address_hash: usdt },
  }],
}, wallet);
if (moved.length !== 1 || moved[0].direction !== 'in' || moved[0].display !== '100' || moved[0].unit !== 'USDT') {
  throw new Error(`usdt transfer ${JSON.stringify(moved)}`);
}

console.log('sepolia tests: OK');
