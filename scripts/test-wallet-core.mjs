import { createWalletCore } from '../src/wallet-core.js';
import { deriveEthereumAccount } from '../src/crypto/multichain-keys.js';
import { publicNetworkAccounts } from '../src/crypto/network-accounts.js';
import { receiveText } from '../src/crypto/receive-text.js';

function memoryStorage() {
  let wallets = [];
  let settings = {};
  return {
    async getState() {
      return { wallets, settings };
    },
    async setWallets(next) {
      wallets = next;
    },
    async getSettings() {
      return settings;
    },
    async setSettings(next) {
      settings = next;
    },
    dump() {
      return JSON.stringify({ wallets, settings });
    },
  };
}

const storage = memoryStorage();
const core = createWalletCore(storage);
const password = 'wallet-password';

await core.handleApi({ method: 'unlock', params: { password } });
const created = await core.handleApi({
  method: 'createWallet',
  params: { name: 'Main' },
});
const phrase = created.wallet.mnemonic;
const code = created.wallet.alphanumeric;
const words = phrase.trim().split(/\s+/);
if (words.length !== 24) throw new Error(`expected 24 words, got ${words.length}`);
if (code.length !== 12) throw new Error(`expected 12-char code, got ${code.length}`);
if (storage.dump().includes(phrase)) throw new Error('plaintext phrase stored');
if (storage.dump().includes(code)) throw new Error('plaintext code stored');

const nets = await core.handleApi({
  method: 'networkAccounts',
  params: { walletId: created.wallet.id },
});
if (nets.platarium !== created.wallet.address) throw new Error('platarium address mismatch');
if (nets.ethereum !== deriveEthereumAccount(phrase, 0).address) throw new Error('ethereum mismatch');
if (nets.ethereum !== publicNetworkAccounts(phrase, 0).ethereum) throw new Error('public eth mismatch');
if (!nets.ton || nets.ton === nets.ethereum) throw new Error('ton address missing');

await core.handleApi({ method: 'lock' });
let locked = false;
try {
  await core.handleApi({
    method: 'networkAccounts',
    params: { walletId: created.wallet.id },
  });
} catch (err) {
  locked = String(err.message).includes('locked');
}
if (!locked) throw new Error('locked wallet still returned addresses');

const published = await core.handleApi({
  method: 'publicAddresses',
  params: { address: created.wallet.address },
});
if (published.ethereum !== nets.ethereum || published.ton !== nets.ton) throw new Error('public addresses were dropped after lock');
if (published.mnemonic || published.alphanumeric || JSON.stringify(published).includes(phrase)) {
  throw new Error('public address response included a secret');
}

const accounts = { platarium: created.wallet.address, ethereum: nets.ethereum, ton: nets.ton };
if (receiveText('PLP', accounts) !== created.wallet.address) throw new Error('platarium receive');
if (receiveText('ETH', accounts) !== nets.ethereum) throw new Error('ethereum receive');
if (receiveText('GRAM', accounts) !== nets.ton) throw new Error('gram receive');
if (receiveText('ETH', accounts) === receiveText('PLP', accounts)) throw new Error('receive payloads match');

await core.handleApi({
  method: 'setSepoliaRpc',
  params: { sepoliaRpcUrl: 'https://sepolia.example/rpc' },
});
const settings = await core.handleApi({ method: 'getSettings' });
if (settings.sepoliaRpcUrl !== 'https://sepolia.example/rpc') throw new Error('saved sepolia endpoint');
if (settings.privateKey || JSON.stringify(settings).includes(phrase)) throw new Error('secret stored in settings');
await core.handleApi({ method: 'setSepoliaRpc', params: { sepoliaRpcUrl: '  ' } });
const cleared = await core.handleApi({ method: 'getSettings' });
if (cleared.sepoliaRpcUrl !== '') throw new Error('empty sepolia endpoint was not stored');
await core.handleApi({ method: 'setTonRpc', params: { tonRpcUrl: 'https://ton-testnet.example' } });
const withTon = await core.handleApi({ method: 'getSettings' });
if (withTon.tonRpcUrl !== 'https://ton-testnet.example') throw new Error('saved ton endpoint');
if (JSON.stringify(withTon).includes(phrase)) throw new Error('secret stored with ton endpoint');

await core.handleApi({ method: 'unlock', params: { password } });
const second = await core.handleApi({
  method: 'addAccount',
  params: { name: 'Account', sourceWalletId: created.wallet.id },
});
const secondNets = await core.handleApi({
  method: 'networkAccounts',
  params: { walletId: second.wallet.id },
});
if (secondNets.platarium === nets.platarium) throw new Error('accounts share a platarium address');
if (secondNets.ethereum === nets.ethereum) throw new Error('accounts share an ethereum wallet');
if (secondNets.ton === nets.ton) throw new Error('accounts share a gram wallet');

const { wallets } = await storage.getState();
const moved = wallets.find((item) => item.id === second.wallet.id);
moved.seedIndex = 0;
await storage.setWallets(wallets);
const repaired = await core.handleApi({
  method: 'networkAccounts',
  params: { walletId: second.wallet.id },
});
if (repaired.ethereum !== secondNets.ethereum || repaired.ton !== secondNets.ton) {
  throw new Error('account index was not recovered');
}
const saved = (await storage.getState()).wallets.find((item) => item.id === second.wallet.id);
if (saved.seedIndex !== 1) throw new Error(`index stayed ${saved.seedIndex}`);

const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  const href = String(url);
  const body = init?.body ? String(init.body) : '';
  const json = (payload) => ({ ok: true, status: 200, json: async () => payload });
  if (href.includes('/pg-bal/')) return json({ balance: '2500000' });
  if (body.includes('eth_chainId')) return json({ result: '0xaa36a7' });
  if (body.includes('eth_getBalance')) return json({ result: '0x0' });
  if (href.includes('getAddressBalance')) return json({ ok: true, result: '0' });
  throw new Error(`unexpected ${href} ${body.slice(0, 80)}`);
};
try {
  const listed = await core.handleApi({
    method: 'networkBalances',
    params: { address: created.wallet.address },
  });
  const { WALLET_NETWORKS } = await import('../src/networks/catalog.js');
  const ids = listed.networks.map((row) => row.id);
  for (const net of WALLET_NETWORKS) {
    if (!ids.includes(net.id)) throw new Error(`balance list missed ${net.id}`);
  }
  const platarium = listed.networks.find((row) => row.id === 'platarium');
  if (!platarium.display.includes('PLP')) throw new Error('platarium display');
  if (JSON.stringify(listed).includes(phrase) || JSON.stringify(listed).includes(code)) {
    throw new Error('network balances leaked a secret');
  }
  let missing = false;
  try {
    await core.handleApi({ method: 'networkBalances', params: { address: 'not-a-wallet' } });
  } catch (err) {
    missing = String(err.message).includes('not found');
  }
  if (!missing) throw new Error('unknown address returned balances');
  const selected = await core.handleApi({ method: 'networkBalances', params: {} });
  if (!selected.networks.some((row) => row.id === 'platarium' && row.display.includes('PLP'))) {
    throw new Error('selected wallet did not return a balance');
  }
} finally {
  globalThis.fetch = realFetch;
}

console.log('wallet-core tests: OK');
