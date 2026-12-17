/**
 * GRAM transfer from the Trust Wallet V4R2 account.
 * The private key is not returned.
 */
import { Address, Cell, beginCell, external, internal, SendMode, storeMessage } from '@ton/core';
import { keyPairFromSeed } from '@ton/crypto';
import { WalletContractV4 } from '@ton/ton';
import { resolveTonBase } from '../networks/testnet-balances.js';
import { parseUnits } from './amount.js';
import { TON_V4R2_WALLET_ID } from './ton-v4r2.js';

const JETTON_TRANSFER = 0x0f8a7ea5;
const JETTON_GAS = 50_000_000n;

function parseGramAddress(address) {
  try {
    return Address.parse(address);
  } catch {
    throw new Error('Invalid GRAM address');
  }
}

function trustWallet(publicKey) {
  const wallet = WalletContractV4.create({
    workchain: 0,
    publicKey: Buffer.from(publicKey),
  });
  if (wallet.walletId !== TON_V4R2_WALLET_ID) throw new Error('Unexpected V4R2 wallet id');
  return wallet;
}

function secretKeyFor(privateKey, publicKey) {
  if (!(privateKey instanceof Uint8Array) || privateKey.length !== 32) throw new Error('Invalid GRAM key');
  const pair = keyPairFromSeed(privateKey);
  if (Buffer.from(publicKey).compare(pair.publicKey) !== 0) throw new Error('GRAM key mismatch');
  return pair.secretKey;
}

export function jettonTransferBody({ amount, to, responseTo }) {
  return beginCell()
    .storeUint(JETTON_TRANSFER, 32)
    .storeUint(0, 64)
    .storeCoins(amount)
    .storeAddress(parseGramAddress(to))
    .storeAddress(parseGramAddress(responseTo))
    .storeBit(0)
    .storeCoins(1n)
    .storeBit(0)
    .endCell();
}

export async function buildGramTransferBoc({ publicKey, privateKey, seqno, to, nanotons, body = null, bounce = false }) {
  const wallet = trustWallet(publicKey);
  const transfer = await wallet.createTransfer({
    seqno,
    secretKey: secretKeyFor(privateKey, publicKey),
    sendMode: SendMode.PAY_GAS_SEPARATELY + SendMode.IGNORE_ERRORS,
    messages: [
      internal({
        to: parseGramAddress(to),
        value: nanotons,
        bounce,
        body: body || undefined,
      }),
    ],
  });
  const message = external({
    to: wallet.address,
    init: seqno === 0 ? wallet.init : undefined,
    body: transfer,
  });
  return beginCell().store(storeMessage(message)).endCell().toBoc().toString('base64');
}

function tonapiBase(origin) {
  const host = new URL(origin).hostname.toLowerCase();
  if (host === 'testnet.toncenter.com') return 'https://testnet.tonapi.io';
  if (host === 'toncenter.com' || host === 'www.toncenter.com') return 'https://tonapi.io';
  return '';
}

function messageHash(boc) {
  return Buffer.from(Cell.fromBoc(Buffer.from(boc, 'base64'))[0].hash()).toString('hex');
}

async function tonPost(base, path, payload, fetchImpl) {
  const res = await fetchImpl(new URL(path, base), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res?.ok) {
    let detail = '';
    try {
      const failed = await res.json();
      detail = String(failed?.error || failed?.message || '');
    } catch {
      detail = '';
    }
    throw new Error(detail || `GRAM endpoint failed (${res?.status || 0})`);
  }
  const body = await res.json();
  if (body?.code === 429 || /rate.?limit|\b429\b/i.test(String(body?.error || body?.message || ''))) {
    throw new Error('GRAM endpoint failed (429)');
  }
  return body;
}

async function sendViaTonapi(api, boc, fetchImpl) {
  const res = await fetchImpl(new URL('/v2/blockchain/message', api), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ boc }),
  });
  if (!res?.ok) {
    let detail = '';
    try {
      detail = String((await res.json())?.error || '');
    } catch {
      detail = '';
    }
    const error = new Error(detail || `GRAM endpoint failed (${res?.status || 0})`);
    error.status = Number(res?.status) || 0;
    throw error;
  }
  return messageHash(boc);
}

async function sendBoc(base, boc, fetchImpl) {
  const api = tonapiBase(base);
  if (api) {
    try {
      return await sendViaTonapi(api, boc, fetchImpl);
    } catch (err) {
      if (Number(err?.status) && Number(err.status) < 500) throw err;
    }
  }
  const sent = await tonPost(base, '/api/v2/sendBocReturnHash', { boc }, fetchImpl);
  if (sent?.ok === false) throw new Error(sent.error || 'GRAM send failed');
  return String(sent?.result?.hash || sent?.hash || messageHash(boc));
}

function readSeqno(body) {
  if (body?.ok === false) {
    const message = String(body.error || body.message || '');
    if (/rate.?limit|\b429\b/i.test(message)) throw new Error('GRAM endpoint failed (429)');
    return 0;
  }
  const exit = body?.result?.exit_code;
  if (exit != null && Number(exit) !== 0) return 0;
  const stack = body?.result?.stack;
  if (!Array.isArray(stack) || !stack.length) return 0;
  const item = stack[0];
  const raw = Array.isArray(item) ? item[1] : item?.value;
  if (raw == null) return 0;
  const text = String(raw);
  const seqno = text.startsWith('0x') ? Number(BigInt(text)) : Number(text);
  if (!Number.isInteger(seqno) || seqno < 0) throw new Error('GRAM seqno failed');
  return seqno;
}

async function findJettonWallet(base, owner, master, fetchImpl) {
  const url = new URL('/api/v3/jetton/wallets', base);
  url.searchParams.set('owner_address', owner);
  url.searchParams.set('jetton_address', master);
  url.searchParams.set('limit', '5');
  const res = await fetchImpl(url);
  if (!res?.ok) throw new Error(`GRAM assets failed (${res?.status || 0})`);
  const body = await res.json();
  const row = (body?.jetton_wallets || []).find((item) => item?.address);
  if (!row) throw new Error('GRAM jetton wallet was not found');
  return body?.address_book?.[row.address]?.user_friendly || row.address;
}

export async function broadcastGramTransfer({
  publicKey,
  privateKey,
  from,
  to,
  amount,
  decimals = 9,
  symbol = 'GRAM',
  jettonWallet = '',
  jettonMaster = '',
  endpoint,
  fetchImpl = fetch,
}) {
  parseGramAddress(to);
  const base = resolveTonBase(endpoint);
  const seqnoBody = await tonPost(base, '/api/v2/runGetMethod', { address: from, method: 'seqno', stack: [] }, fetchImpl);
  const seqno = readSeqno(seqnoBody);
  const master = String(jettonMaster || '').trim();
  const wallet = String(jettonWallet || '').trim();
  const jetton = master || wallet;
  let boc;
  if (jetton) {
    const jettonTo = wallet || (await findJettonWallet(base, from, master, fetchImpl));
    boc = await buildGramTransferBoc({
      publicKey,
      privateKey,
      seqno,
      to: jettonTo,
      nanotons: JETTON_GAS,
      bounce: true,
      body: jettonTransferBody({
        amount: parseUnits(amount, Number(decimals)),
        to,
        responseTo: from,
      }),
    });
  } else {
    boc = await buildGramTransferBoc({
      publicKey,
      privateKey,
      seqno,
      to,
      nanotons: parseUnits(amount, 9),
      bounce: false,
    });
  }
  const hash = await sendBoc(base, boc, fetchImpl);
  return {
    hash: String(hash),
    from,
    to,
    amount: String(amount).trim(),
    asset: symbol || (jetton ? 'USDT' : 'GRAM'),
    network: 'GRAM',
  };
}
