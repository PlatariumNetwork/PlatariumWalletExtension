import { Cell } from '@ton/core';
import { loadMessage } from '@ton/core';
import { parseUnits } from '../src/crypto/amount.js';
import { deriveEthereumAccount, deriveTonMultichainKey } from '../src/crypto/multichain-keys.js';
import { eip1559Digest, erc20TransferData, signEip1559 } from '../src/crypto/eth-tx.js';
import { bytesToHex } from '../src/crypto/eth-tx.js';
import { SEPOLIA_CHAIN_ID } from '../src/networks/sepolia.js';
import { broadcastSepoliaTransfer } from '../src/networks/sepolia-send.js';
import { buildGramTransferBoc, broadcastGramTransfer } from '../src/crypto/ton-send.js';
import { TON_V4R2_WALLET_ID, tonTrustAddress } from '../src/crypto/ton-v4r2.js';
import { secp256k1 } from '@noble/curves/secp256k1';
import { keccak_256 } from '@noble/hashes/sha3.js';

const phrase =
  'vintage about season rally essence answer music twice ridge among space awkward skate load invest deliver news skull case desk seminar quality blue raise';
const usdt = '0x0F3a990cdDb2f3675372250a0D849B53528E60f8';
const recipient = '0x1111111111111111111111111111111111111111';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

if (parseUnits('0.105', 18) !== 105000000000000000n) throw new Error('eth units');
if (parseUnits('100', 6) !== 100000000n) throw new Error('usdt units');
if (parseUnits('1,5', 1) !== 15n) throw new Error('comma units');
for (const bad of ['0', '0.0000001', '', '1e2']) {
  try {
    parseUnits(bad, 6);
    throw new Error(`accepted ${bad}`);
  } catch (err) {
    if (err.message !== 'Invalid amount') throw err;
  }
}

const data = erc20TransferData(usdt, 100000000n);
assert(bytesToHex(data).startsWith('0xa9059cbb'), 'erc20 selector');
assert(data.length === 68, 'erc20 data length');

const account = deriveEthereumAccount(phrase, 0);
const tx = {
  chainId: SEPOLIA_CHAIN_ID,
  nonce: 1,
  maxPriorityFeePerGas: 1_500_000_000n,
  maxFeePerGas: 3_000_000_000n,
  gasLimit: 21_000n,
  to: recipient,
  value: parseUnits('0.105', 18),
  data: new Uint8Array(),
  privateKey: account.privateKey,
};
try {
  signEip1559({ ...tx, chainId: 1 });
  throw new Error('signed mainnet');
} catch (err) {
  if (!String(err.message).includes('not Sepolia')) throw err;
}
const raw = signEip1559(tx);
assert(raw.startsWith('0x02'), 'eip1559 type');
assert(raw.includes('83aa36a7'), 'sepolia chain id');
assert(raw.includes('17508f1956a8000'), 'value 0.105 ETH');
const digest = eip1559Digest(tx);
const signature = secp256k1.sign(digest, account.privateKey);
const pub = signature.recoverPublicKey(digest).toRawBytes(false);
const recovered = `0x${Buffer.from(keccak_256(pub.subarray(1)).subarray(12)).toString('hex')}`;
assert(recovered.toLowerCase() === account.address.toLowerCase(), 'eth signer');

function rpc(result) {
  return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result }) };
}

const calls = [];
const sepoliaFetch = async (_url, init) => {
  const body = JSON.parse(init.body);
  calls.push(body.method);
  if (body.method === 'eth_chainId') return rpc('0xaa36a7');
  if (body.method === 'eth_getTransactionCount') return rpc('0x4');
  if (body.method === 'eth_gasPrice') return rpc('0x3b9aca00');
  if (body.method === 'eth_maxPriorityFeePerGas') return rpc('0x59682f00');
  if (body.method === 'eth_estimateGas') {
    assert(String(body.params[0].data).includes('a9059cbb'), 'estimate data');
    return rpc('0xc350');
  }
  if (body.method === 'eth_sendRawTransaction') {
    assert(String(body.params[0]).startsWith('0x02'), 'raw tx');
    return rpc(`0x${'ab'.repeat(32)}`);
  }
  throw new Error(body.method);
};

const sent = await broadcastSepoliaTransfer({
  from: account.address,
  privateKey: account.privateKey,
  to: recipient,
  amount: '100',
  decimals: 6,
  token: usdt,
  symbol: 'USDT',
  endpoint: 'https://sepolia.example/rpc',
  fetchImpl: sepoliaFetch,
});
assert(sent.hash === `0x${'ab'.repeat(32)}`, 'sepolia hash');
assert(sent.asset === 'USDT' && sent.network === 'Sepolia', 'sepolia asset');
assert(calls.at(-1) === 'eth_sendRawTransaction', 'broadcast once');

const mainnetCalls = [];
try {
  await broadcastSepoliaTransfer({
    from: account.address,
    privateKey: account.privateKey,
    to: recipient,
    amount: '0.01',
    endpoint: 'https://mainnet.example/rpc',
    fetchImpl: async (_url, init) => {
      const body = JSON.parse(init.body);
      mainnetCalls.push(body.method);
      return rpc('0x1');
    },
  });
  throw new Error('broadcast mainnet eth');
} catch (err) {
  if (!String(err.message).includes('not Sepolia')) throw err;
}
assert(!mainnetCalls.includes('eth_sendRawTransaction'), 'no mainnet broadcast');

const key = deriveTonMultichainKey(phrase, 0);
const from = tonTrustAddress(key.publicKey);
const other = tonTrustAddress(deriveTonMultichainKey(phrase, 1).publicKey);
const boc = await buildGramTransferBoc({
  publicKey: key.publicKey,
  privateKey: key.privateKey,
  seqno: 2,
  to: other.nonBounceable,
  nanotons: parseUnits('1.5', 9),
});
const message = loadMessage(Cell.fromBoc(Buffer.from(boc, 'base64'))[0].beginParse());
const signed = message.body.beginParse();
signed.skip(512);
assert(signed.loadUint(32) === TON_V4R2_WALLET_ID, 'v4 wallet id');
assert(message.info.dest.hash.equals(Buffer.from(from.hash, 'hex')), 'gram sender');
assert(message.init == null, 'deployed wallet has no init');

const first = await buildGramTransferBoc({
  publicKey: key.publicKey,
  privateKey: key.privateKey,
  seqno: 0,
  to: other.nonBounceable,
  nanotons: 1n,
});
const firstMessage = loadMessage(Cell.fromBoc(Buffer.from(first, 'base64'))[0].beginParse());
assert(firstMessage.init != null, 'first transfer deploys');

const gramCalls = [];
const gramFetch = async (url, init) => {
  const path = String(url);
  gramCalls.push(path);
  if (path.includes('runGetMethod')) {
    return { ok: true, status: 200, json: async () => ({ ok: true, result: { stack: [['num', '0x2']], exit_code: 0 } }) };
  }
  if (path.includes('sendBocReturnHash')) {
    const body = JSON.parse(init.body);
    assert(typeof body.boc === 'string' && body.boc.length > 20, 'boc');
    return { ok: true, status: 200, json: async () => ({ ok: true, result: { hash: 'gramhash' } }) };
  }
  if (path.includes('tonapi.io/v2/blockchain/message')) {
    return { ok: true, status: 200, json: async () => ({}) };
  }
  throw new Error(path);
};

const gram = await broadcastGramTransfer({
  publicKey: key.publicKey,
  privateKey: key.privateKey,
  from: from.nonBounceable,
  to: other.nonBounceable,
  amount: '0.25',
  symbol: 'GRAM',
  endpoint: 'https://toncenter.com',
  fetchImpl: gramFetch,
});
assert(/^[0-9a-f]{64}$/.test(gram.hash) && gram.asset === 'GRAM' && gram.network === 'GRAM', 'gram send');
assert(gramCalls.some((path) => path.includes('https://testnet.tonapi.io')), 'gram host');

const jetton = await broadcastGramTransfer({
  publicKey: key.publicKey,
  privateKey: key.privateKey,
  from: from.nonBounceable,
  to: other.nonBounceable,
  amount: '100',
  decimals: 6,
  symbol: 'USDT',
  jettonWallet: other.bounceable,
  jettonMaster: from.bounceable,
  endpoint: 'https://testnet.toncenter.com',
  fetchImpl: gramFetch,
});
assert(jetton.asset === 'USDT' && jetton.to === other.nonBounceable, 'jetton recipient');
assert(gramCalls.some((path) => path.includes('https://testnet.toncenter.com')), 'testnet host kept');

let sawTonapi = false;
const unpacked = await broadcastGramTransfer({
  publicKey: key.publicKey,
  privateKey: key.privateKey,
  from: from.nonBounceable,
  to: other.nonBounceable,
  amount: '0.01',
  symbol: 'GRAM',
  endpoint: 'https://testnet.toncenter.com',
  fetchImpl: async (url) => {
    const path = String(url);
    if (path.includes('runGetMethod')) {
      return { ok: true, status: 200, json: async () => ({ ok: true, result: { stack: [['num', '0x0']], exit_code: 0 } }) };
    }
    if (path.includes('sendBocReturnHash')) {
      return {
        ok: false,
        status: 500,
        json: async () => ({ ok: false, code: 500, error: 'Failed to unpack account state' }),
      };
    }
    if (path.includes('testnet.tonapi.io/v2/blockchain/message')) {
      sawTonapi = true;
      return { ok: true, status: 200, json: async () => ({}) };
    }
    throw new Error(path);
  },
});
assert(sawTonapi && /^[0-9a-f]{64}$/.test(unpacked.hash), unpacked.hash || 'tonapi fallback');

console.log('send tests ok');
