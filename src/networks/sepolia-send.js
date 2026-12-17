/**
 * Broadcast a Sepolia transfer. The private key is used to sign and is not returned.
 * A chain id other than Sepolia is refused before eth_sendRawTransaction.
 */
import { SEPOLIA_CHAIN_ID, SEPOLIA_RPCS, DEFAULT_SEPOLIA_RPC, assertSepoliaChain, resolveSepoliaEndpoint, sepoliaRpc } from './sepolia.js';
import { bytesToHex, erc20TransferData, signEip1559 } from '../crypto/eth-tx.js';
import { parseUnits } from '../crypto/amount.js';

function quantity(value) {
  return `0x${value.toString(16)}`;
}

function isTransport(err) {
  const message = String(err?.message || '');
  return message.includes('429') || /failed \(5\d\d\)/.test(message) || message.includes('timed out') || message.includes('Failed to fetch');
}

function candidateEndpoints(endpoint) {
  const primary = endpoint == null || endpoint === '' ? DEFAULT_SEPOLIA_RPC : resolveSepoliaEndpoint(endpoint);
  return [primary, ...SEPOLIA_RPCS.filter((url) => url !== primary)];
}

async function feeFields(url, fetchImpl) {
  const gasPrice = BigInt(await sepoliaRpc(url, 'eth_gasPrice', [], fetchImpl));
  let priority = 1_500_000_000n;
  try {
    priority = BigInt(await sepoliaRpc(url, 'eth_maxPriorityFeePerGas', [], fetchImpl));
  } catch (err) {
    if (!isTransport(err) && !/method/i.test(String(err?.message || ''))) throw err;
  }
  const maxFee = gasPrice * 2n > priority + gasPrice ? gasPrice * 2n : priority + gasPrice;
  return { maxPriorityFeePerGas: priority, maxFeePerGas: maxFee };
}

export async function broadcastSepoliaTransfer({
  from,
  privateKey,
  to,
  amount,
  decimals,
  token = '',
  symbol = '',
  endpoint,
  fetchImpl = fetch,
}) {
  const tokenContract = String(token || '').trim();
  const sendingToken = tokenContract.length > 0;
  const places = sendingToken ? Number(decimals) : 18;
  const value = sendingToken ? 0n : parseUnits(amount, 18);
  const data = sendingToken ? erc20TransferData(to, parseUnits(amount, places)) : new Uint8Array();
  const txTo = sendingToken ? tokenContract : to;
  const urls = candidateEndpoints(endpoint);
  let last;
  let chosen = '';
  for (const url of urls) {
    try {
      await assertSepoliaChain(url, fetchImpl);
      chosen = url;
      break;
    } catch (err) {
      last = err;
      if (!isTransport(err)) throw err;
    }
  }
  if (!chosen) throw last || new Error('Sepolia endpoint failed');

  const nonceHex = await sepoliaRpc(chosen, 'eth_getTransactionCount', [from, 'pending'], fetchImpl);
  const fees = await feeFields(chosen, fetchImpl);
  let gasLimit = sendingToken ? 100_000n : 21_000n;
  try {
    const estimate = await sepoliaRpc(chosen, 'eth_estimateGas', [{
      from,
      to: txTo,
      value: quantity(value),
      data: data.length ? bytesToHex(data) : '0x',
    }], fetchImpl);
    const estimated = BigInt(estimate);
    const padded = (estimated * 12n) / 10n;
    if (padded > gasLimit) gasLimit = padded;
  } catch (err) {
    if (isTransport(err)) throw err;
    throw new Error(err?.message || 'Sepolia gas estimate failed');
  }
  const raw = signEip1559({
    chainId: SEPOLIA_CHAIN_ID,
    nonce: Number(BigInt(nonceHex)),
    ...fees,
    gasLimit,
    to: txTo,
    value,
    data,
    privateKey,
  });
  const hash = await sepoliaRpc(chosen, 'eth_sendRawTransaction', [raw], fetchImpl);
  return {
    hash: String(hash),
    from,
    to,
    amount: String(amount).trim(),
    asset: symbol || (sendingToken ? 'USDT' : 'ETH'),
    network: 'Sepolia',
  };
}
