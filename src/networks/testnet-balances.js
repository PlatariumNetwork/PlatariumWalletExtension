/** GRAM reads for the Trust Wallet account. Sepolia lives in sepolia.js. */

export const DEFAULT_TON_API = 'https://testnet.toncenter.com';
export const TON_TESTNET_BALANCE_URL = `${DEFAULT_TON_API}/api/v2/getAddressBalance`;

const MAINNET_DEFAULT_HOSTS = new Set(['toncenter.com', 'www.toncenter.com']);

export function resolveTonBase(endpoint) {
  if (endpoint == null) return DEFAULT_TON_API;
  const trimmed = String(endpoint).trim();
  if (!trimmed) return DEFAULT_TON_API;
  let url;
  try {
    url = new URL(trimmed);
  } catch {
    throw new Error('GRAM endpoint is invalid');
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('GRAM endpoint is invalid');
  if (MAINNET_DEFAULT_HOSTS.has(url.hostname.toLowerCase())) return DEFAULT_TON_API;
  return url.origin;
}

function tonCall(arg) {
  if (typeof arg === 'function') return { endpoint: null, fetchImpl: arg, onBalances: null };
  return {
    endpoint: arg?.endpoint,
    fetchImpl: arg?.fetchImpl || fetch,
    onBalances: typeof arg?.onBalances === 'function' ? arg.onBalances : null,
  };
}

export function formatChainUnits(value, decimals, maxFrac = 6) {
  if (typeof value !== 'bigint') throw new Error('amount must be an integer');
  if (!Number.isInteger(decimals) || decimals < 0) throw new Error('invalid decimals');
  const neg = value < 0n;
  const raw = (neg ? -value : value).toString().padStart(decimals + 1, '0');
  const whole = decimals === 0 ? raw : raw.slice(0, -decimals);
  let frac = decimals === 0 ? '' : raw.slice(-decimals).replace(/0+$/, '');
  if (frac.length > maxFrac) frac = frac.slice(0, maxFrac).replace(/0+$/, '');
  const text = frac ? `${whole}.${frac}` : whole;
  return neg ? `-${text}` : text;
}

export const TON_TESTNET_HISTORY_URL = `${DEFAULT_TON_API}/api/v3/transactions`;

export function parseTonHistory(body) {
  const rows = [];
  for (const tx of body?.transactions || []) {
    const hash = String(tx.hash || '');
    const timestamp = Number(tx.now) ? Number(tx.now) * 1000 : 0;
    const incoming = BigInt(tx.in_msg?.value || '0');
    if (incoming > 0n && tx.in_msg?.source) {
      rows.push({
        hash,
        direction: 'in',
        value: incoming.toString(),
        display: formatChainUnits(incoming, 9),
        unit: 'GRAM',
        timestamp,
        status: 'success',
      });
    }
    for (const msg of tx.out_msgs || []) {
      const value = BigInt(msg.value || '0');
      if (value <= 0n || !msg.destination) continue;
      rows.push({
        hash,
        direction: 'out',
        value: value.toString(),
        display: formatChainUnits(value, 9),
        unit: 'GRAM',
        to: msg.destination,
        timestamp,
        status: 'success',
      });
    }
  }
  return rows;
}

function sameTonAccount(left, right, book = {}) {
  const a = String(left || '');
  const b = String(right || '');
  if (!a || !b) return false;
  if (a.toLowerCase() === b.toLowerCase()) return true;
  const friendly = (value) => book[value]?.user_friendly || '';
  return friendly(a) === b || friendly(b) === a || (friendly(a) && friendly(a) === friendly(b));
}

function readJettonMeta(entry) {
  const info = (entry?.token_info || []).find((item) => item.type === 'jetton_masters');
  if (!info?.symbol) return null;
  const decimals = Number(info.extra?.decimals);
  return {
    symbol: String(info.symbol).trim(),
    name: info.name || info.symbol,
    decimals: Number.isInteger(decimals) && decimals >= 0 && decimals <= 24 ? decimals : 9,
  };
}

function metaFor(meta, address) {
  if (!address || !meta) return null;
  return meta[address] || meta[String(address).toLowerCase()] || null;
}

export function jettonRowsFromTransfers(body, owner, meta = {}) {
  const book = body?.address_book || {};
  const rows = [];
  for (const tx of body?.jetton_transfers || []) {
    if (tx.transaction_aborted) continue;
    const amount = BigInt(tx.amount || '0');
    if (amount <= 0n) continue;
    const incoming = sameTonAccount(tx.destination, owner, book);
    const outgoing = sameTonAccount(tx.source, owner, book);
    if (!incoming && !outgoing) continue;
    const info = readJettonMeta(metaFor(meta, tx.jetton_master) || metaFor(body?.metadata, tx.jetton_master));
    const decimals = info?.decimals ?? 9;
    const symbol = info?.symbol || 'JETTON';
    rows.push({
      hash: String(tx.transaction_hash || ''),
      direction: incoming ? 'in' : 'out',
      value: amount.toString(),
      display: formatChainUnits(amount, decimals),
      unit: symbol,
      contract: book[tx.jetton_master]?.user_friendly || tx.jetton_master,
      master: tx.jetton_master,
      to: book[tx.destination]?.user_friendly || tx.destination,
      timestamp: Number(tx.transaction_now) ? Number(tx.transaction_now) * 1000 : 0,
      status: 'success',
      kind: 'jetton',
    });
  }
  return rows;
}

export function jettonsFromWallets(body, meta = {}) {
  const book = body?.address_book || {};
  const jettons = [];
  for (const wallet of body?.jetton_wallets || []) {
    const amount = BigInt(wallet.balance || '0');
    if (amount <= 0n || !wallet.jetton) continue;
    const info = readJettonMeta(metaFor(meta, wallet.jetton));
    const decimals = info?.decimals ?? 9;
    const symbol = info?.symbol || 'JETTON';
    jettons.push({
      symbol,
      name: info?.name || symbol,
      decimals,
      display: formatChainUnits(amount, decimals),
      contract: book[wallet.jetton]?.user_friendly || wallet.jetton,
      master: wallet.jetton,
      wallet: book[wallet.address]?.user_friendly || wallet.address || '',
      chain: 'ton',
    });
  }
  return jettons;
}

export function mergeTonActivity(nativeRows, jettonRows) {
  const native = (nativeRows || []).filter((row) => row.display !== '0');
  return [...(jettonRows || []), ...native].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
}

const TON_GAP_MS = 5000;
const TON_ATTEMPTS = 3;
let tonReadyAt = 0;
let tonQueue = Promise.resolve();

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withTonSlot(live, fn) {
  const run = tonQueue.then(async () => {
    if (live) {
      const pause = tonReadyAt - Date.now();
      if (pause > 0) await wait(pause);
    }
    try {
      return await fn();
    } finally {
      if (live) tonReadyAt = Date.now() + TON_GAP_MS;
    }
  });
  tonQueue = run.then(
    () => {},
    () => {},
  );
  return run;
}

function rateLimitedBody(body) {
  if (!body || typeof body !== 'object') return false;
  if (body.code === 429 || body.code === '429') return true;
  return /rate.?limit|\b429\b/i.test(String(body.error || body.message || ''));
}

async function tonRead(url, fetchImpl) {
  const live = fetchImpl === fetch;
  let lastStatus = 429;
  for (let attempt = 0; attempt < TON_ATTEMPTS; attempt += 1) {
    let res;
    try {
      res = await withTonSlot(live, () => fetchImpl(url));
    } catch {
      lastStatus = 0;
      continue;
    }
    if (res?.status == null) lastStatus = res?.ok ? 200 : 0;
    else lastStatus = Number(res.status) || 0;
    if (lastStatus === 429 || lastStatus === 502 || lastStatus === 503 || lastStatus === 504 || lastStatus === 0) continue;
    if (!res?.ok) throw new Error(String(lastStatus));
    let body;
    try {
      body = await res.json();
    } catch {
      lastStatus = 0;
      continue;
    }
    if (rateLimitedBody(body)) {
      lastStatus = 429;
      continue;
    }
    return body;
  }
  throw new Error(String(lastStatus || 429));
}

async function tonGet(base, path, params, fetchImpl) {
  const url = new URL(path, base);
  for (const [key, value] of Object.entries(params)) {
    const values = Array.isArray(value) ? value : [value];
    for (const item of values) url.searchParams.append(key, item);
  }
  try {
    return await tonRead(url, fetchImpl);
  } catch (err) {
    throw new Error(`GRAM assets failed (${err.message})`);
  }
}

function indexMeta(meta) {
  const indexed = {};
  for (const [key, value] of Object.entries(meta || {})) {
    indexed[key] = value;
    indexed[key.toLowerCase()] = value;
  }
  return indexed;
}

export async function fetchTonJettons(address, options = fetch) {
  const { endpoint, fetchImpl, onBalances } = tonCall(options);
  const base = resolveTonBase(endpoint);
  if (!address || typeof address !== 'string') throw new Error('Invalid GRAM address');
  const transferOffset = options && typeof options === 'object' ? Number(options.transferOffset) || 0 : 0;
  if (transferOffset > 0) {
    const transfersBody = await tonGet(
      base,
      '/api/v3/jetton/transfers',
      { owner_address: address, limit: '20', offset: String(transferOffset), sort: 'desc' },
      fetchImpl,
    );
    const count = Array.isArray(transfersBody?.jetton_transfers) ? transfersBody.jetton_transfers.length : 0;
    return {
      jettons: [],
      rows: jettonRowsFromTransfers(transfersBody, address, indexMeta(transfersBody?.metadata)),
      transfersNext: count >= 20 ? transferOffset + count : null,
    };
  }
  const walletsBody = await tonGet(base, '/api/v3/jetton/wallets', { owner_address: address, limit: '50' }, fetchImpl);
  if (!Array.isArray(walletsBody?.jetton_wallets)) throw new Error('GRAM assets failed (429)');
  let meta = indexMeta(walletsBody.metadata);
  const early = jettonsFromWallets(walletsBody, meta);
  if (onBalances) onBalances(early);
  let transfersBody = { jetton_transfers: [] };
  try {
    transfersBody = await tonGet(
      base,
      '/api/v3/jetton/transfers',
      { owner_address: address, limit: '20', sort: 'desc' },
      fetchImpl,
    );
  } catch {
    transfersBody = { jetton_transfers: [] };
  }
  const masters = [
    ...new Set(
      [
        ...(walletsBody.jetton_wallets || []).map((wallet) => wallet.jetton),
        ...(transfersBody.jetton_transfers || []).map((tx) => tx.jetton_master),
      ].filter(Boolean),
    ),
  ];
  meta = { ...(walletsBody.metadata || {}), ...(transfersBody.metadata || {}) };
  if (masters.length) {
    try {
      meta = { ...meta, ...(await tonGet(base, '/api/v3/metadata', { address: masters }, fetchImpl)) };
    } catch {
      /* the wallet response already carries the token name */
    }
  }
  meta = indexMeta(meta);
  const transferCount = Array.isArray(transfersBody?.jetton_transfers) ? transfersBody.jetton_transfers.length : 0;
  return {
    jettons: jettonsFromWallets(walletsBody, meta),
    rows: jettonRowsFromTransfers(transfersBody, address, meta),
    transfersNext: transferCount >= 20 ? transferCount : null,
  };
}

export async function fetchJettonByMaster(owner, master, options = fetch) {
  const { endpoint, fetchImpl } = tonCall(options);
  const base = resolveTonBase(endpoint);
  if (!owner || !master) throw new Error('Invalid GRAM address');
  const walletsBody = await tonGet(
    base,
    '/api/v3/jetton/wallets',
    { owner_address: owner, jetton_address: master, limit: '5' },
    fetchImpl,
  );
  let meta = indexMeta(walletsBody?.metadata);
  try {
    meta = indexMeta({ ...meta, ...(await tonGet(base, '/api/v3/metadata', { address: [master] }, fetchImpl)) });
  } catch {
    /* a wallet row can already name the jetton */
  }
  const found = jettonsFromWallets(walletsBody, meta);
  if (found[0]) return found[0];
  const info = readJettonMeta(metaFor(meta, master));
  if (!info?.symbol) throw new Error('GRAM jetton was not found');
  return {
    symbol: info.symbol,
    name: info.name || info.symbol,
    decimals: info.decimals,
    display: '0',
    contract: master,
    master,
    wallet: '',
    chain: 'ton',
  };
}

export async function fetchTonTestnetHistory(address, options = fetch) {
  const { endpoint, fetchImpl } = tonCall(options);
  const url = new URL('/api/v3/transactions', resolveTonBase(endpoint));
  if (!address || typeof address !== 'string') throw new Error('Invalid GRAM address');
  const offset = options && typeof options === 'object' ? Number(options.offset) || 0 : 0;
  url.searchParams.set('account', address);
  url.searchParams.set('limit', '20');
  if (offset) url.searchParams.set('offset', String(offset));
  let body;
  try {
    body = await tonRead(url, fetchImpl);
  } catch (err) {
    throw new Error(`GRAM history failed (${err.message})`);
  }
  const count = Array.isArray(body?.transactions) ? body.transactions.length : 0;
  const page = { rows: parseTonHistory(body), next: count >= 20 ? offset + count : null };
  if (options && typeof options === 'object' && options.paged) return page;
  return page.rows;
}

export async function fetchTonTestnetBalance(address, options = fetch) {
  const { endpoint, fetchImpl } = tonCall(options);
  const url = new URL('/api/v2/getAddressBalance', resolveTonBase(endpoint));
  if (!address || typeof address !== 'string') throw new Error('Invalid GRAM address');
  url.searchParams.set('address', address);
  let body;
  try {
    body = await tonRead(url, fetchImpl);
  } catch (err) {
    throw new Error(`GRAM endpoint failed (${err.message})`);
  }
  if (!body || body.ok === false) throw new Error(body?.error || 'GRAM balance failed');
  const nano = BigInt(body.result);
  return { nano, display: formatChainUnits(nano, 9) };
}

function gramQueryHash(hash) {
  const text = String(hash || '').trim();
  if (/^[0-9a-fA-F]{64}$/.test(text)) return text.toLowerCase();
  try {
    const normalized = text.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const raw = atob(padded);
    if (raw.length !== 32) return text;
    return [...raw].map((char) => char.charCodeAt(0).toString(16).padStart(2, '0')).join('');
  } catch {
    return text;
  }
}

/** Included GRAM transaction, or null while the network has not indexed the hash. */
export async function readGramReceipt(hash, endpoint, fetchImpl = fetch) {
  const url = new URL('/api/v3/transactions', resolveTonBase(endpoint));
  url.searchParams.set('hash', gramQueryHash(hash));
  url.searchParams.set('limit', '1');
  const res = await fetchImpl(url);
  if (!res?.ok) throw new Error(`GRAM receipt failed (${res?.status || 0})`);
  const body = await res.json();
  const tx = (body?.transactions || [])[0];
  if (!tx) return null;
  const fee = BigInt(tx.total_fees || '0');
  const aborted = tx.description?.aborted === true || tx.description?.compute_ph?.success === false;
  return {
    status: aborted ? 'failed' : 'confirmed',
    feeNano: fee,
    display: `${formatChainUnits(fee, 9)} GRAM`,
  };
}
