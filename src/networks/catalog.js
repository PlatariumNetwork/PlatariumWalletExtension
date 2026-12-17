/**
 * Networks shown in the wallet. Ads reads this same list through networkBalances.
 * Add a row here and an address on the account book. A row without a reader still appears.
 */
import { formatUplpAsPlp } from '../lib/units.js';
import { fetchSepoliaBalance } from './sepolia.js';
import { fetchTonTestnetBalance } from './testnet-balances.js';

export const WALLET_NETWORKS = [
  { id: 'platarium', name: 'Platarium', asset: 'PLP', account: 'platarium' },
  { id: 'ethereum', name: 'Ethereum', asset: 'ETH', account: 'ethereum' },
  { id: 'ton', name: 'GRAM', asset: 'GRAM', account: 'ton' },
];

export function accountBook(platarium, derived) {
  return {
    platarium,
    ethereum: derived?.ethereum || '',
    ton: derived?.ton || '',
    tonNonBounceable: derived?.tonNonBounceable || '',
  };
}

export function rowsFromAccounts(accounts) {
  return WALLET_NETWORKS.map((net) => ({
    id: net.id,
    name: net.name,
    asset: net.asset,
    address: String(accounts?.[net.account] || ''),
  })).filter((row) => row.address);
}

export async function readNetworkDisplay(net, address, settings) {
  if (net.id === 'platarium') {
    const base = String(settings?.rpcBaseUrl || 'https://rpc-melancholy-testnet.platarium.network').replace(/\/$/, '');
    const res = await fetch(`${base}/pg-bal/${encodeURIComponent(address)}`);
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(typeof body?.error === 'string' ? body.error : 'Platarium balance failed');
    return `${formatUplpAsPlp(body.balance)} PLP`;
  }
  if (net.id === 'ethereum') {
    const balance = await fetchSepoliaBalance(address, { endpoint: settings?.sepoliaRpcUrl });
    return `${balance.display} ETH`;
  }
  if (net.id === 'ton') {
    const balance = await fetchTonTestnetBalance(address, { endpoint: settings?.tonRpcUrl });
    return `${balance.display} GRAM`;
  }
  throw new Error('Balance reader is not connected yet');
}
