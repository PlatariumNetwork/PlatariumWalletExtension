/**
 * Sepolia reads against one configured HTTP endpoint.
 * Chain id 1 is refused. An empty endpoint does not call the network.
 */
import { formatChainUnits } from './testnet-balances.js';

export const SEPOLIA_RPCS = [
  'https://ethereum-sepolia-rpc.publicnode.com',
  'https://1rpc.io/sepolia',
  'https://eth-sepolia.blockscout.com/api/eth-rpc',
];
export const DEFAULT_SEPOLIA_RPC = SEPOLIA_RPCS[0];
export const SEPOLIA_CHAIN_ID = 11155111;
const TRANSFER_TOPIC = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const HISTORY_BLOCKS = 8000n;
const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';

export function resolveSepoliaEndpoint(saved) {
  if (saved == null) return DEFAULT_SEPOLIA_RPC;
  const url = String(saved).trim();
  if (!url) throw new Error('Sepolia endpoint is empty');
  return url;
}

export function balanceLabel(state) {
  if (state?.status === 'error') return { display: '—', error: state.error || 'Balance unavailable' };
  if (state?.status === 'ok') return { display: state.display, error: '' };
  return { display: '…', error: '' };
}

function optionsOf(options) {
  if (typeof options === 'function') return { endpoint: undefined, fetchImpl: options };
  return { endpoint: options?.endpoint, fetchImpl: options?.fetchImpl || fetch };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRateLimited(err) {
  return String(err?.message || '').includes('429');
}

function isTransportError(err) {
  const message = String(err?.message || '');
  return isRateLimited(err) || /failed \(5\d\d\)/.test(message) || message.includes('timed out') || message.includes('Failed to fetch');
}

function candidateEndpoints(endpoint) {
  const primary = endpoint == null ? DEFAULT_SEPOLIA_RPC : resolveSepoliaEndpoint(endpoint);
  return [primary, ...SEPOLIA_RPCS.filter((url) => url !== primary)];
}

async function rpc(url, method, params, fetchImpl) {
  const body = JSON.stringify({ jsonrpc: '2.0', id: 1, method, params });
  let res;
  for (let attempt = 0; attempt < 3; attempt++) {
    res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
    });
    if (res.status === 429 && attempt < 2) {
      await sleep(400 * 2 ** attempt);
      continue;
    }
    break;
  }
  if (!res.ok) throw new Error(`Ethereum endpoint failed (${res.status})`);
  const payload = await res.json();
  if (payload.error) throw new Error(payload.error.message || 'Ethereum endpoint failed');
  return payload.result;
}

export function sepoliaRpc(url, method, params, fetchImpl = fetch) {
  return rpc(url, method, params, fetchImpl);
}

async function firstSepoliaEndpoint(endpoint, fetchImpl) {
  let last;
  for (const url of candidateEndpoints(endpoint)) {
    try {
      await assertSepoliaChain(url, fetchImpl);
      return url;
    } catch (err) {
      last = err;
      if (!isTransportError(err)) throw err;
    }
  }
  throw last || new Error('Sepolia endpoint failed');
}

/** Max fee the signer authorizes. Does not sign or broadcast. */
export async function quoteSepoliaMaxFee({ token = false, from = '', to = '', endpoint, fetchImpl = fetch } = {}) {
  const url = await firstSepoliaEndpoint(endpoint, fetchImpl);
  const gasPrice = BigInt(await sepoliaRpc(url, 'eth_gasPrice', [], fetchImpl));
  let priority = 1_500_000_000n;
  try {
    priority = BigInt(await sepoliaRpc(url, 'eth_maxPriorityFeePerGas', [], fetchImpl));
  } catch (err) {
    if (!isTransportError(err) && !/method/i.test(String(err?.message || ''))) throw err;
  }
  const maxFee = gasPrice * 2n > priority + gasPrice ? gasPrice * 2n : priority + gasPrice;
  let gas = token ? 100_000n : 21_000n;
  if (!token && /^0x[0-9a-fA-F]{40}$/.test(from) && /^0x[0-9a-fA-F]{40}$/.test(to)) {
    try {
      const estimate = BigInt(await sepoliaRpc(url, 'eth_estimateGas', [{ from, to, value: '0x0', data: '0x' }], fetchImpl));
      const padded = (estimate * 12n) / 10n;
      if (padded > gas) gas = padded;
    } catch (err) {
      if (isTransportError(err)) throw err;
    }
  }
  const maxWei = maxFee * gas;
  return { maxWei, display: `${formatChainUnits(maxWei, 18, 8)} ETH`, endpoint: url };
}

/** Paid fee from an included transaction. Null while the receipt is still missing. */
export async function readSepoliaReceipt(hash, endpoint, fetchImpl = fetch) {
  const url = await firstSepoliaEndpoint(endpoint, fetchImpl);
  const receipt = await sepoliaRpc(url, 'eth_getTransactionReceipt', [hash], fetchImpl);
  if (!receipt) return null;
  const status = receiptStatus(receipt);
  if (status === 'pending') return null;
  const gasUsed = BigInt(receipt.gasUsed || '0x0');
  const price = BigInt(receipt.effectiveGasPrice || '0x0');
  const fee = gasUsed * price;
  return {
    status: status === 'failed' ? 'failed' : 'confirmed',
    feeWei: fee,
    display: `${formatChainUnits(fee, 18, 8)} ETH`,
  };
}

export async function assertSepoliaChain(endpoint, fetchImpl = fetch) {
  let chainHex;
  try {
    chainHex = await rpc(endpoint, 'eth_chainId', [], fetchImpl);
  } catch (err) {
    throw new Error(err?.message || 'Chain id request failed');
  }
  const chainId = Number.parseInt(String(chainHex), 16);
  if (chainId !== SEPOLIA_CHAIN_ID) {
    throw new Error('Refusing Ethereum endpoint: chain id is not Sepolia');
  }
  return chainId;
}

function withTimeout(promise, ms, message) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function readBalanceAt(url, address, fetchImpl) {
  await assertSepoliaChain(url, fetchImpl);
  const weiHex = await rpc(url, 'eth_getBalance', [address, 'latest'], fetchImpl);
  const wei = BigInt(weiHex);
  return { wei, display: formatChainUnits(wei, 18), endpoint: url };
}

export async function fetchSepoliaBalance(address, options = {}) {
  if (!/^0x[0-9a-fA-F]{40}$/.test(address)) throw new Error('Invalid Ethereum address');
  const { endpoint, fetchImpl } = optionsOf(options);
  const urls = candidateEndpoints(endpoint);
  let lastError;
  for (const url of urls) {
    try {
      return await withTimeout(readBalanceAt(url, address, fetchImpl), 12000, 'Sepolia balance timed out');
    } catch (err) {
      lastError = err;
      if (!isTransportError(err)) throw err;
    }
  }
  throw lastError;
}

export function transferDirection(wallet, from, to) {
  const own = String(wallet || '').toLowerCase();
  const src = String(from || '').toLowerCase();
  const dst = String(to || '').toLowerCase();
  if (src === own && dst === own) return 'self';
  if (dst === own) return 'in';
  if (src === own) return 'out';
  return 'out';
}

export function receiptStatus(receipt) {
  if (!receipt) return 'pending';
  const status = receipt.status;
  if (status === '0x1' || status === 1 || status === true || status === 'ok' || status === 'success') {
    return 'success';
  }
  if (status === '0x0' || status === 0 || status === false || status === 'error' || status === 'failed') {
    return 'failed';
  }
  return 'pending';
}

function topicAddress(topic) {
  const hex = String(topic || '').toLowerCase().replace(/^0x/, '');
  return `0x${hex.slice(-40)}`;
}

export function collectTokenContracts(logs) {
  const seen = new Set();
  const out = [];
  for (const log of logs || []) {
    const contract = String(log?.address || '').toLowerCase();
    if (!/^0x[0-9a-f]{40}$/.test(contract)) continue;
    if (contract === ZERO_ADDRESS) continue;
    if (seen.has(contract)) continue;
    seen.add(contract);
    out.push(contract);
  }
  return out;
}

function parseTransferLog(log, wallet) {
  const topics = log?.topics || [];
  if (topics.length < 3) return null;
  if (String(topics[0]).toLowerCase() !== TRANSFER_TOPIC) return null;
  const contract = String(log.address || '').toLowerCase();
  if (!/^0x[0-9a-f]{40}$/.test(contract) || contract === ZERO_ADDRESS) return null;
  if (!log.transactionHash) return null;
  const from = topicAddress(topics[1]);
  const to = topicAddress(topics[2]);
  return {
    hash: log.transactionHash,
    from,
    to,
    contract,
    value: BigInt(log.data && log.data !== '0x' ? log.data : '0x0'),
    direction: transferDirection(wallet, from, to),
    status: 'pending',
    kind: 'token',
  };
}

function nativeHistoryUrl(address) {
  return `https://eth-sepolia.blockscout.com/api/v2/addresses/${address}/transactions`;
}

export function withExplorerPage(url, page) {
  if (!page || typeof page !== 'object') return url;
  const next = new URL(url);
  for (const [key, value] of Object.entries(page)) {
    if (value != null && value !== '') next.searchParams.set(key, String(value));
  }
  return next.toString();
}

export function explorerNextPage(body) {
  const page = body?.next_page_params;
  if (!page || typeof page !== 'object') return null;
  const entries = Object.entries(page).filter(([, value]) => value != null && value !== '');
  return entries.length ? Object.fromEntries(entries) : null;
}

async function readNativeRows(address, fetchImpl, page) {
  const url = withExplorerPage(nativeHistoryUrl(address), page);
  try {
    let res;
    for (let attempt = 0; attempt < 3; attempt++) {
      res = await fetchImpl(url);
      if (res?.status === 429 && attempt < 2) {
        await sleep(400 * 2 ** attempt);
        continue;
      }
      break;
    }
    if (!res?.ok) return { rows: [], next: null };
    const body = await res.json();
    const rows = [];
    for (const tx of body.items || []) {
      const value = BigInt(tx.value || '0');
      if (value === 0n) continue;
      const from = tx.from?.hash || '';
      const to = tx.to?.hash || '';
      if (!tx.hash) continue;
      rows.push({
        hash: tx.hash,
        from,
        to,
        contract: '',
        value,
        direction: transferDirection(address, from, to),
        status: receiptStatus({ status: tx.status }),
        kind: 'eth',
        timestamp: Date.parse(tx.timestamp) || 0,
      });
    }
    return { rows, next: explorerNextPage(body) };
  } catch {
    return { rows: [], next: null };
  }
}

export async function withReceipts(endpoint, rows, fetchImpl = fetch, known = new Map()) {
  const out = [];
  for (const row of rows) {
    const stored = known.get(row.hash);
    if (stored === 'success' || stored === 'failed' || row.status === 'success' || row.status === 'failed') {
      out.push({ ...row, status: stored || row.status });
      continue;
    }
    let receipt = null;
    try {
      receipt = await rpc(endpoint, 'eth_getTransactionReceipt', [row.hash], fetchImpl);
    } catch {
      out.push({ ...row, status: 'pending' });
      continue;
    }
    out.push({ ...row, status: receiptStatus(receipt) });
  }
  return out;
}

async function readHistoryFrom(url, address, fetchImpl, known, nativePage) {
  await assertSepoliaChain(url, fetchImpl);
  const native = await readNativeRows(address, fetchImpl, nativePage);
  const nativeRows = native.rows;
  const padded = `0x${address.slice(2).toLowerCase().padStart(64, '0')}`;
  let logs = [];
  let logsError = null;
  try {
    const latestHex = await rpc(url, 'eth_blockNumber', [], fetchImpl);
    const latest = BigInt(latestHex);
    const fromBlock = latest > HISTORY_BLOCKS ? latest - HISTORY_BLOCKS : 0n;
    const filter = { fromBlock: `0x${fromBlock.toString(16)}`, toBlock: 'latest' };
    const incoming = await rpc(url, 'eth_getLogs', [{ ...filter, topics: [TRANSFER_TOPIC, null, padded] }], fetchImpl);
    const outgoing = await rpc(url, 'eth_getLogs', [{ ...filter, topics: [TRANSFER_TOPIC, padded] }], fetchImpl);
    logs = [...(incoming || []), ...(outgoing || [])];
  } catch (err) {
    logsError = err;
  }
  const seen = new Set();
  const tokenRows = [];
  for (const log of logs) {
    const row = parseTransferLog(log, address);
    if (!row) continue;
    const key = `${row.hash}:${log.logIndex ?? tokenRows.length}`;
    if (seen.has(key)) continue;
    seen.add(key);
    tokenRows.push(row);
  }
  if (logsError && !nativeRows.length && !tokenRows.length) {
    throw new Error(logsError?.message || 'Ethereum history failed');
  }
  const rows = await withReceipts(url, [...nativeRows, ...tokenRows], fetchImpl, known);
  return {
    rows: rows.map(presentHistoryRow),
    contracts: collectTokenContracts(logs),
    endpoint: url,
    nativeNext: native.next,
  };
}

export async function readSepoliaHistory(address, options = {}) {
  if (!/^0x[0-9a-fA-F]{40}$/.test(address)) throw new Error('Invalid Ethereum address');
  const { endpoint, fetchImpl } = optionsOf(options);
  let lastError;
  for (const url of candidateEndpoints(endpoint)) {
    try {
      return await readHistoryFrom(url, address, fetchImpl, options.known, options.nativePage);
    } catch (err) {
      lastError = err;
      const message = String(err?.message || '');
      if (message.includes('not Sepolia') || message.includes('Invalid Ethereum')) throw err;
    }
  }
  throw lastError;
}

function presentHistoryRow(row) {
  const base = {
    hash: row.hash,
    from: row.from,
    to: row.to,
    direction: row.direction,
    status: row.status,
    contract: row.contract || '',
    kind: row.kind,
    value: row.value.toString(),
    timestamp: Number(row.timestamp) || 0,
  };
  if (row.kind === 'eth') {
    return { ...base, display: formatChainUnits(row.value, 18), unit: 'ETH' };
  }
  return { ...base, display: base.value, unit: 'token' };
}

function decodeWord(hex, index) {
  const h = String(hex || '').replace(/^0x/, '');
  return BigInt(`0x${h.slice(index * 64, index * 64 + 64) || '0'}`);
}

export function decodeAbiString(hex) {
  const h = String(hex || '').replace(/^0x/, '');
  if (!h) throw new Error('empty symbol');
  if (h.length === 64) {
    const bytes = [];
    for (let i = 0; i < h.length; i += 2) {
      const byte = Number.parseInt(h.slice(i, i + 2), 16);
      if (byte === 0) break;
      bytes.push(byte);
    }
    const text = new TextDecoder().decode(Uint8Array.from(bytes)).trim();
    if (!text) throw new Error('empty symbol');
    return text;
  }
  const length = Number(decodeWord(h, 1));
  const data = h.slice(128, 128 + length * 2);
  const bytes = [];
  for (let i = 0; i < data.length; i += 2) bytes.push(Number.parseInt(data.slice(i, i + 2), 16));
  const text = new TextDecoder().decode(Uint8Array.from(bytes)).trim();
  if (!text) throw new Error('empty symbol');
  return text;
}

async function ethCall(endpoint, to, data, fetchImpl) {
  const result = await rpc(endpoint, 'eth_call', [{ to, data }, 'latest'], fetchImpl);
  if (!result || result === '0x') throw new Error('Token call failed');
  return result;
}

const NATIVE_TOKEN_PLACEHOLDER = '0xfffffffffffffffffffffffffffffffffffffffe';

function isListedToken(token) {
  const contract = String(token?.address_hash || token?.address || '').toLowerCase();
  const symbol = String(token?.symbol || '').trim();
  const decimals = Number(token?.decimals);
  if (token?.type && token.type !== 'ERC-20') return null;
  if (!/^0x[0-9a-f]{40}$/.test(contract) || contract === NATIVE_TOKEN_PLACEHOLDER || contract === ZERO_ADDRESS) return null;
  if (!symbol || symbol.toUpperCase() === 'ETH') return null;
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 36) return null;
  return { contract, symbol, decimals };
}

export function parseExplorerTokens(body) {
  const rows = Array.isArray(body) ? body : body?.items || [];
  const tokens = [];
  for (const row of rows) {
    const info = isListedToken(row.token || row);
    if (!info) continue;
    const balance = BigInt(row.value || '0');
    if (balance <= 0n) continue;
    tokens.push({
      ...info,
      balance,
      display: formatChainUnits(balance, info.decimals),
    });
  }
  return tokens;
}

export function parseExplorerTokenTransfers(body, wallet) {
  const rows = [];
  for (const tx of body?.items || []) {
    const info = isListedToken(tx.token);
    if (!info) continue;
    const value = BigInt(tx.total?.value || '0');
    if (value <= 0n || !(tx.tx_hash || tx.transaction_hash)) continue;
    const from = tx.from?.hash || '';
    const to = tx.to?.hash || '';
    rows.push({
      hash: tx.tx_hash || tx.transaction_hash,
      from,
      to,
      contract: info.contract,
      value,
      direction: transferDirection(wallet, from, to),
      status: 'success',
      kind: 'token',
      timestamp: Date.parse(tx.timestamp) || 0,
      display: formatChainUnits(value, info.decimals),
      unit: info.symbol,
    });
  }
  return rows;
}

export async function fetchSepoliaAssets(address, options = fetch) {
  if (!/^0x[0-9a-fA-F]{40}$/.test(address)) throw new Error('Invalid Ethereum address');
  const fetchImpl = typeof options === 'function' ? options : options.fetchImpl || fetch;
  const page = typeof options === 'function' ? null : options.page || null;
  const root = `https://eth-sepolia.blockscout.com/api/v2/addresses/${address}`;
  const transfersUrl = withExplorerPage(`${root}/token-transfers`, page);
  const [balances, transfers] = await Promise.allSettled([
    page ? Promise.resolve([]) : explorerGet(`${root}/token-balances`, fetchImpl),
    explorerGet(transfersUrl, fetchImpl),
  ]);
  return {
    tokens: balances.status === 'fulfilled' ? parseExplorerTokens(balances.value) : [],
    rows: transfers.status === 'fulfilled' ? parseExplorerTokenTransfers(transfers.value, address) : [],
    transfersNext: transfers.status === 'fulfilled' ? explorerNextPage(transfers.value) : null,
  };
}

async function explorerGet(url, fetchImpl) {
  let res;
  for (let attempt = 0; attempt < 3; attempt++) {
    res = await fetchImpl(url);
    if (res?.status === 429 && attempt < 2) {
      await sleep(400 * 2 ** attempt);
      continue;
    }
    break;
  }
  if (!res?.ok) throw new Error(`Ethereum assets failed (${res.status})`);
  return res.json();
}

export async function readSepoliaToken(contract, wallet, options = {}) {
  if (!/^0x[0-9a-fA-F]{40}$/.test(contract)) throw new Error('Invalid token contract');
  const { endpoint, fetchImpl } = optionsOf(options);
  const url = resolveSepoliaEndpoint(endpoint);
  await assertSepoliaChain(url, fetchImpl);
  const padded = wallet.slice(2).toLowerCase().padStart(64, '0');
  const [balanceHex, symbolHex, decimalsHex] = await Promise.all([
    ethCall(url, contract, `0x70a08231${padded}`, fetchImpl),
    ethCall(url, contract, '0x95d89b41', fetchImpl),
    ethCall(url, contract, '0x313ce567', fetchImpl),
  ]);
  const balance = decodeWord(balanceHex, 0);
  const decimals = Number(decodeWord(decimalsHex, 0));
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 36) throw new Error('Token decimals failed');
  const symbol = decodeAbiString(symbolHex);
  return {
    contract: contract.toLowerCase(),
    symbol,
    decimals,
    balance,
    display: formatChainUnits(balance, decimals),
  };
}
