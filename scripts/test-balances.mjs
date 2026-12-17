import {
  fetchJettonByMaster,
  fetchTonJettons,
  fetchTonTestnetBalance,
  fetchTonTestnetHistory,
  formatChainUnits,
  jettonRowsFromTransfers,
  mergeTonActivity,
  readGramReceipt,
  resolveTonBase,
} from '../src/networks/testnet-balances.js';
import { DEFAULT_SEPOLIA_RPC, SEPOLIA_CHAIN_ID, fetchSepoliaBalance } from '../src/networks/sepolia.js';
import { shouldFetchBalance } from '../src/popup/balance-cache.js';

if (formatChainUnits(0n, 18) !== '0') throw new Error('zero eth');
if (formatChainUnits(105000000000000000n, 18) !== '0.105') throw new Error('0.105 ETH');
if (formatChainUnits(1_500_000_000_000_000n, 18) !== '0.0015') throw new Error('eth fraction');
if (formatChainUnits(2_500_000_000n, 9) !== '2.5') throw new Error('ton fraction');

const address = '0x9858EfFD232B4033E47d90003D41EC34EcaEda94';
let balanceCalls = 0;
const mainnet = async (url, init) => {
  const body = JSON.parse(init.body);
  if (body.method === 'eth_chainId') {
    return { ok: true, json: async () => ({ result: '0x1' }) };
  }
  balanceCalls += 1;
  return { ok: true, json: async () => ({ result: '0x1' }) };
};
let refused = false;
try {
  await fetchSepoliaBalance(address, mainnet);
} catch (err) {
  refused = String(err.message).includes('not Sepolia');
}
if (!refused) throw new Error('mainnet chain id was accepted');
if (balanceCalls !== 0) throw new Error('balance was read from the wrong chain');

const sepolia = async (url, init) => {
  if (url !== DEFAULT_SEPOLIA_RPC) throw new Error(`unexpected url ${url}`);
  const body = JSON.parse(init.body);
  if (body.method === 'eth_chainId') {
    return { ok: true, json: async () => ({ result: '0xaa36a7' }) };
  }
  if (body.method === 'eth_getBalance') {
    if (Number.parseInt('0xaa36a7', 16) !== SEPOLIA_CHAIN_ID) throw new Error('chain constant');
    return { ok: true, json: async () => ({ result: '0x0' }) };
  }
  throw new Error(body.method);
};
const eth = await fetchSepoliaBalance(address, sepolia);
if (eth.display !== '0') throw new Error(`expected a real zero, got ${eth.display}`);

const ton = await fetchTonTestnetBalance('kQtest', async (url) => {
  const host = new URL(url).hostname;
  if (host !== 'testnet.toncenter.com') throw new Error(host);
  return { ok: true, json: async () => ({ ok: true, result: '1000000000' }) };
});
if (ton.display !== '1') throw new Error(ton.display);

const tonRows = await fetchTonTestnetHistory('kQtest', async (url) => {
  const parsed = new URL(url);
  if (parsed.hostname !== 'testnet.toncenter.com') throw new Error(parsed.hostname);
  if (!parsed.searchParams.get('account')) throw new Error('missing account');
  return {
    ok: true,
    json: async () => ({
      transactions: [{
        hash: 'abc',
        now: 1700000000,
        in_msg: { source: 'kQfrom', destination: 'kQtest', value: '1999999000' },
        out_msgs: [],
      }],
    }),
  };
});
if (tonRows.length !== 1 || tonRows[0].display !== '1.999999' || tonRows[0].direction !== 'in' || tonRows[0].unit !== 'GRAM') {
  throw new Error(`ton history ${JSON.stringify(tonRows)}`);
}
let blankAddress = false;
try {
  await fetchTonTestnetHistory('', async () => ({ ok: true, json: async () => ({}) }));
} catch (err) {
  blankAddress = String(err.message).includes('Invalid GRAM');
}
if (!blankAddress) throw new Error('empty TON address was accepted');

if (resolveTonBase('https://ton-testnet.example/api/v2/jsonRPC') !== 'https://ton-testnet.example') {
  throw new Error('custom TON origin');
}
if (resolveTonBase('https://toncenter.com/api/v2/jsonRPC') !== 'https://testnet.toncenter.com') {
  throw new Error('mainnet default was left on mainnet');
}
if (resolveTonBase('https://testnet.toncenter.com/api/v2/jsonRPC') !== 'https://testnet.toncenter.com') {
  throw new Error('testnet host was rewritten');
}
if (resolveTonBase('') !== 'https://testnet.toncenter.com') throw new Error('blank GRAM endpoint');
let customHost = '';
await fetchTonTestnetBalance('kQtest', {
  endpoint: 'https://ton-testnet.example/api/v2/jsonRPC',
  fetchImpl: async (url) => {
    customHost = new URL(url).hostname;
    return { ok: true, json: async () => ({ ok: true, result: '0' }) };
  },
});
if (customHost !== 'ton-testnet.example') throw new Error(customHost);

const owner = '0:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const master = '0:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
const jettonRows = jettonRowsFromTransfers({
  jetton_transfers: [{
    amount: '100000000',
    destination: owner,
    source: '0:cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc',
    jetton_master: master,
    transaction_hash: 'usdt',
    transaction_now: 1700000000,
    transaction_aborted: false,
  }],
}, owner, {
  [master]: { token_info: [{ type: 'jetton_masters', symbol: 'USDT', name: 'Tether', extra: { decimals: 6 } }] },
});
const merged = mergeTonActivity(
  [{ hash: 'usdt', display: '0', unit: 'GRAM', direction: 'in', timestamp: 1 }],
  jettonRows,
);
if (merged.length !== 1 || merged[0].display !== '100' || merged[0].unit !== 'USDT') {
  throw new Error(`jetton activity ${JSON.stringify(merged)}`);
}
if (merged.some((row) => row.unit === 'GRAM')) throw new Error('dust GRAM replaced the asset');

const assets = await fetchTonJettons(owner, {
  endpoint: 'https://ton-testnet.example',
  fetchImpl: async (url) => {
    const path = new URL(url).pathname;
    if (path.endsWith('/jetton/wallets')) {
      return {
        ok: true,
        json: async () => ({
          address_book: { [master]: { user_friendly: 'kQusdt' } },
          jetton_wallets: [{ balance: '100000000', jetton: master, owner }],
        }),
      };
    }
    if (path.endsWith('/jetton/transfers')) {
      return { ok: true, json: async () => ({ jetton_transfers: [] }) };
    }
    if (path.endsWith('/metadata')) {
      return {
        ok: true,
        json: async () => ({
          [master]: { token_info: [{ type: 'jetton_masters', symbol: 'USDT', extra: { decimals: 6 } }] },
        }),
      };
    }
    throw new Error(path);
  },
});
if (assets.jettons.length !== 1 || assets.jettons[0].display !== '100' || assets.jettons[0].symbol !== 'USDT') {
  throw new Error(`jetton balance ${JSON.stringify(assets.jettons)}`);
}
if (assets.jettons[0].contract !== 'kQusdt') throw new Error('jetton contract');

const masterRaw = '0:3B4DE0B6D722F82D0A8336C8416F787542FBB0B93450265E459D2649DC7B3107';
let painted = null;
const held = await fetchTonJettons(owner, {
  endpoint: 'https://ton-testnet.example',
  onBalances(found) {
    painted = found;
  },
  fetchImpl: async (url) => {
    const path = new URL(url).pathname;
    if (path.endsWith('/jetton/transfers')) return { ok: false, status: 429, json: async () => ({}) };
    if (path.endsWith('/metadata')) return { ok: false, status: 429, json: async () => ({}) };
    if (path.endsWith('/jetton/wallets')) {
      return {
        ok: true,
        json: async () => ({
          address_book: { [masterRaw]: { user_friendly: 'kQA7TeC21yL4LQqDNshBb3h1QvuwuTRQJl5FnSZJ3HsxB-GA' } },
          metadata: {
            [masterRaw]: {
              token_info: [{ type: 'jetton_masters', symbol: 'USDT', name: 'USDT (TON TESTNET)', extra: { decimals: '6' } }],
            },
          },
          jetton_wallets: [{ balance: '100000000', jetton: masterRaw, owner }],
        }),
      };
    }
    throw new Error(path);
  },
});
if (held.jettons.length !== 1 || held.jettons[0].display !== '100' || held.jettons[0].symbol !== 'USDT') {
  throw new Error(`ton usdt hidden ${JSON.stringify(held.jettons)}`);
}
if (held.jettons[0].contract !== 'kQA7TeC21yL4LQqDNshBb3h1QvuwuTRQJl5FnSZJ3HsxB-GA') {
  throw new Error(held.jettons[0].contract);
}
if (!painted || painted[0]?.display !== '100' || painted[0]?.symbol !== 'USDT') {
  throw new Error(`usdt balance arrived late ${JSON.stringify(painted)}`);
}

let tonTries = 0;
const retried = await fetchTonTestnetBalance('kQusdt', {
  endpoint: 'https://ton-testnet.example',
  fetchImpl: async () => {
    tonTries += 1;
    if (tonTries === 1) return { ok: true, status: 200, json: async () => ({ code: 429, error: 'rate limit' }) };
    if (tonTries === 2) return { ok: false, status: 429, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => ({ ok: true, result: '100000000' }) };
  },
});
if (tonTries !== 3 || retried.display !== '0.1') throw new Error(`ton retry ${tonTries} ${retried.display}`);

const fresh = Date.now();
if (shouldFetchBalance('navigate', fresh)) throw new Error('navigate refreshed a cached balance');
if (shouldFetchBalance('visible', fresh)) throw new Error('visible refreshed a fresh balance');
if (!shouldFetchBalance('visible', fresh - 130_000)) throw new Error('visible kept a stale balance');
if (!shouldFetchBalance('manual', fresh)) throw new Error('manual refresh was skipped');
if (!shouldFetchBalance('send', fresh)) throw new Error('send hook was skipped');
if (!shouldFetchBalance('unlock', null)) throw new Error('missing cache did not load');

const gramReceipt = await readGramReceipt('ab'.repeat(32), 'https://testnet.toncenter.com', async () => ({
  ok: true,
  status: 200,
  json: async () => ({ transactions: [{ total_fees: '5000000' }] }),
}));
if (gramReceipt.status !== 'confirmed' || gramReceipt.display !== '0.005 GRAM') throw new Error(gramReceipt.display);
const gramPending = await readGramReceipt('cd'.repeat(32), null, async () => ({
  ok: true,
  status: 200,
  json: async () => ({ transactions: [] }),
}));
if (gramPending !== null) throw new Error('missing gram receipt');
let gramHost = '';
const gramMain = await readGramReceipt('ab'.repeat(32), 'https://toncenter.com', async (url) => {
  gramHost = new URL(url).hostname;
  return { ok: true, status: 200, json: async () => ({ transactions: [{ total_fees: '1000000' }] }) };
});
if (gramHost !== 'testnet.toncenter.com' || gramMain.display !== '0.001 GRAM') throw new Error(gramHost || gramMain.display);

const olderGram = await fetchTonTestnetHistory('kQtest', {
  paged: true,
  offset: 20,
  fetchImpl: async (url) => {
    const parsed = new URL(url);
    if (parsed.searchParams.get('offset') !== '20' || parsed.searchParams.get('limit') !== '20') {
      throw new Error(parsed.search);
    }
    const transactions = Array.from({ length: 20 }, (_, index) => ({
      hash: `h${index}`,
      now: 1700000000,
      in_msg: { source: 'kQfrom', destination: 'kQtest', value: '1' },
      out_msgs: [],
    }));
    return { ok: true, status: 200, json: async () => ({ transactions }) };
  },
});
if (olderGram.next !== 40 || olderGram.rows.length !== 20) throw new Error(`gram page ${olderGram.next}`);

const added = await fetchJettonByMaster(owner, master, {
  fetchImpl: async (url) => {
    const parsed = new URL(url);
    if (parsed.pathname.endsWith('/wallets')) {
      return { ok: true, status: 200, json: async () => ({ jetton_wallets: [], metadata: {} }) };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        [master]: { token_info: [{ type: 'jetton_masters', symbol: 'USDT', name: 'Tether', extra: { decimals: 6 } }] },
      }),
    };
  },
});
if (added.symbol !== 'USDT' || added.display !== '0' || added.master !== master) throw new Error(added.symbol);

console.log('testnet balance tests: OK');
