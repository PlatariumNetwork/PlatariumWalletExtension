import {
  deriveKeyPair,
  generateMnemonicPair,
  validateMnemonicPhrase,
  signWithBothKeys,
  signGatewayTransaction,
  signDealVote,
  signLegacyTransferMessage,
  verifySignature,
} from './crypto/platarium-crypto.js';
import { deriveEthereumAccount, deriveTonMultichainKey } from './crypto/multichain-keys.js';
import { publicNetworkAccounts } from './crypto/network-accounts.js';
import { WALLET_NETWORKS, accountBook, readNetworkDisplay } from './networks/catalog.js';
import { tonTrustAddress } from './crypto/ton-v4r2.js';
import { broadcastGramTransfer } from './crypto/ton-send.js';
import { fetchSepoliaBalance, fetchSepoliaAssets } from './networks/sepolia.js';
import { fetchTonJettons } from './networks/testnet-balances.js';
import { broadcastSepoliaTransfer } from './networks/sepolia-send.js';

function bufToB64(buf) {
  let s = '';
  for (const b of buf) s += String.fromCharCode(b);
  return btoa(s);
}

function b64ToBuf(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveKeyFromPassword(password, salt) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey'],
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 210_000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

async function encryptJson(obj, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKeyFromPassword(password, salt);
  const pt = new TextEncoder().encode(JSON.stringify(obj));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, pt);
  return {
    salt: bufToB64(salt),
    iv: bufToB64(iv),
    data: bufToB64(new Uint8Array(ct)),
  };
}

async function decryptJson(blob, password) {
  const salt = b64ToBuf(blob.salt);
  const iv = b64ToBuf(blob.iv);
  const data = b64ToBuf(blob.data);
  const key = await deriveKeyFromPassword(password, salt);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
  return JSON.parse(new TextDecoder().decode(pt));
}

const VALID_LOCALES = ['en', 'uk', 'ru', 'de', 'pl'];

function defaultRpc() {
  return 'https://rpc-melancholy-testnet.platarium.network';
}

/**
 * Portable wallet core - storage-agnostic vault, unlock, and API handlers.
 * @param {{
 *   getState: () => Promise<{ wallets: any[], settings: Record<string, unknown> }>,
 *   setWallets: (wallets: any[]) => Promise<void>,
 *   getSettings: () => Promise<Record<string, unknown>>,
 *   setSettings: (settings: Record<string, unknown>) => Promise<void>,
 * }} storage
 */
export function createWalletCore(storage) {
  let sessionPassword = null;
  /** @type {Map<string, { mnemonic: string, alphanumeric: string, seedIndex?: number }>} */
  const unlockedVault = new Map();

  function requireUnlock() {
    if (!sessionPassword) throw new Error('Wallet locked - enter password');
  }

  function sameSeed(a, b) {
    return a.mnemonic === b.mnemonic && a.alphanumeric === b.alphanumeric;
  }

  function secretsForWallet(walletId) {
    const sec = unlockedVault.get(walletId);
    if (!sec) throw new Error('Wallet locked - enter password');
    return sec;
  }

  function storedAccountIndex(wallet, sec) {
    if (typeof wallet.seedIndex === 'number') return wallet.seedIndex;
    if (typeof sec.seedIndex === 'number') return sec.seedIndex;
    return 0;
  }

  function resolveAccountIndex(wallet, sec) {
    const stored = storedAccountIndex(wallet, sec);
    if (deriveKeyPair(sec.mnemonic, sec.alphanumeric, stored).publicKey === wallet.address) {
      return stored;
    }
    for (let index = 0; index <= 32; index += 1) {
      if (index === stored) continue;
      if (deriveKeyPair(sec.mnemonic, sec.alphanumeric, index).publicKey === wallet.address) {
        return index;
      }
    }
    return stored;
  }

  async function rememberAccountIndex(wallet, index) {
    const sec = unlockedVault.get(wallet.id);
    if (sec) sec.seedIndex = index;
    if (wallet.seedIndex === index) return index;
    const { wallets } = await storage.getState();
    const row = wallets.find((item) => item.id === wallet.id);
    if (row && row.seedIndex !== index) {
      row.seedIndex = index;
      await storage.setWallets(wallets);
    }
    return index;
  }

  async function nextSeedIndexForSource(wallets, sourceWalletId) {
    const source = wallets.find((w) => w.id === sourceWalletId);
    if (!source) throw new Error('No source wallet');
    const sourceSec = secretsForWallet(sourceWalletId);
    let maxIdx = -1;
    for (const w of wallets) {
      const sec = unlockedVault.get(w.id);
      if (!sec || !sameSeed(sec, sourceSec)) continue;
      const idx =
        typeof w.seedIndex === 'number'
          ? w.seedIndex
          : typeof sec.seedIndex === 'number'
            ? sec.seedIndex
            : 0;
      maxIdx = Math.max(maxIdx, idx);
    }
    return maxIdx + 1;
  }

  const published = new Map();

  function publishWallet(wallet, sec) {
    if (!wallet?.id || !sec?.mnemonic) return;
    const index = typeof sec.seedIndex === 'number' ? sec.seedIndex : 0;
    const nets = publicNetworkAccounts(sec.mnemonic, index);
    published.set(wallet.id, {
      platarium: wallet.address,
      ethereum: nets.ethereum,
      ton: nets.ton,
    });
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      chrome.storage.local.set({ publicAddressBooks: Object.fromEntries(published) }).catch(() => {});
    }
  }

  async function loadPublished() {
    if (published.size || typeof chrome === 'undefined' || !chrome.storage?.local) return;
    const stored = await chrome.storage.local.get('publicAddressBooks');
    const books = stored?.publicAddressBooks;
    if (!books || typeof books !== 'object') return;
    for (const [id, book] of Object.entries(books)) {
      if (book?.ethereum || book?.ton) published.set(id, book);
    }
  }

  async function unlockAll(password) {
    const { wallets } = await storage.getState();
    unlockedVault.clear();
    sessionPassword = password;
    if (wallets.length === 0) return;
    for (const w of wallets) {
      if (!w.vault) continue;
      try {
        const secrets = await decryptJson(w.vault, password);
        unlockedVault.set(w.id, {
          mnemonic: secrets.mnemonic,
          alphanumeric: secrets.alphanumeric,
          seedIndex: secrets.seedIndex ?? 0,
        });
      } catch {
        sessionPassword = null;
        unlockedVault.clear();
        throw new Error('Wrong password');
      }
    }
    const { wallets: saved } = await storage.getState();
    for (const wallet of saved) {
      const sec = unlockedVault.get(wallet.id);
      if (sec) publishWallet(wallet, sec);
    }
  }

  function lock() {
    sessionPassword = null;
    unlockedVault.clear();
  }

  async function setRpcUrl(url) {
    const s = await storage.getSettings();
    s.rpcBaseUrl = url;
    await storage.setSettings(s);
  }

  async function setSepoliaRpc(url) {
    const s = await storage.getSettings();
    s.sepoliaRpcUrl = typeof url === 'string' ? url.trim() : '';
    await storage.setSettings(s);
  }

  async function setTonRpc(url) {
    const s = await storage.getSettings();
    s.tonRpcUrl = typeof url === 'string' ? url.trim() : '';
    await storage.setSettings(s);
  }

  async function setLocale(locale) {
    const s = await storage.getSettings();
    s.locale = VALID_LOCALES.includes(locale) ? locale : 'en';
    await storage.setSettings(s);
    return s.locale;
  }

  async function handleApi(payload) {
    const { method, params = {} } = payload;

    switch (method) {
      case 'getSettings':
        return storage.getSettings();
      case 'setRpcUrl':
        await setRpcUrl(params.rpcBaseUrl);
        return { ok: true };
      case 'setSepoliaRpc':
        await setSepoliaRpc(params.sepoliaRpcUrl);
        return { ok: true };
      case 'setTonRpc':
        await setTonRpc(params.tonRpcUrl);
        return { ok: true };
      case 'setLocale':
        return { locale: await setLocale(params.locale) };
      case 'lock':
        lock();
        return { ok: true };
      case 'unlock':
        await unlockAll(params.password);
        return { ok: true, walletCount: unlockedVault.size };
      case 'isUnlocked':
        return { unlocked: !!sessionPassword };
      case 'sepoliaBalance': {
        requireUnlock();
        const { wallets } = await storage.getState();
        const wallet = wallets.find((w) => w.id === params.walletId);
        if (!wallet) throw new Error('Wallet not found');
        const sec = secretsForWallet(wallet.id);
        const index = await rememberAccountIndex(wallet, resolveAccountIndex(wallet, sec));
        const account = deriveEthereumAccount(sec.mnemonic, index);
        const settings = await storage.getSettings();
        const balance = await fetchSepoliaBalance(account.address, {
          endpoint: settings.sepoliaRpcUrl,
        });
        return { address: account.address, display: balance.display };
      }
      case 'sendSepolia': {
        requireUnlock();
        const { wallets } = await storage.getState();
        const wallet = wallets.find((w) => w.id === params.walletId);
        if (!wallet) throw new Error('Wallet not found');
        const sec = secretsForWallet(wallet.id);
        const index = await rememberAccountIndex(wallet, resolveAccountIndex(wallet, sec));
        const account = deriveEthereumAccount(sec.mnemonic, index);
        const settings = await storage.getSettings();
        return broadcastSepoliaTransfer({
          from: account.address,
          privateKey: account.privateKey,
          to: params.to,
          amount: params.amount,
          decimals: params.decimals,
          token: params.token || '',
          symbol: params.symbol || '',
          endpoint: settings.sepoliaRpcUrl || undefined,
        });
      }
      case 'sendGram': {
        requireUnlock();
        const { wallets } = await storage.getState();
        const wallet = wallets.find((w) => w.id === params.walletId);
        if (!wallet) throw new Error('Wallet not found');
        const sec = secretsForWallet(wallet.id);
        const index = await rememberAccountIndex(wallet, resolveAccountIndex(wallet, sec));
        const key = deriveTonMultichainKey(sec.mnemonic, index);
        const from = tonTrustAddress(key.publicKey).nonBounceable;
        const settings = await storage.getSettings();
        return broadcastGramTransfer({
          publicKey: key.publicKey,
          privateKey: key.privateKey,
          from,
          to: params.to,
          amount: params.amount,
          decimals: params.decimals,
          symbol: params.symbol || '',
          jettonWallet: params.jettonWallet || '',
          jettonMaster: params.jettonMaster || '',
          endpoint: settings.tonRpcUrl || undefined,
        });
      }
      case 'networkAccounts': {
        requireUnlock();
        const { wallets } = await storage.getState();
        const wallet = wallets.find((w) => w.id === params.walletId);
        if (!wallet) throw new Error('Wallet not found');
        const sec = secretsForWallet(wallet.id);
        const index = await rememberAccountIndex(wallet, resolveAccountIndex(wallet, sec));
        const nets = publicNetworkAccounts(sec.mnemonic, index);
        return accountBook(wallet.address, nets);
      }
      case 'portfolio': {
        requireUnlock();
        const { wallets } = await storage.getState();
        const wallet = wallets.find((item) => item.id === params.walletId);
        if (!wallet) throw new Error('Wallet not found');
        const sec = secretsForWallet(wallet.id);
        const index = await rememberAccountIndex(wallet, resolveAccountIndex(wallet, sec));
        const accounts = accountBook(wallet.address, publicNetworkAccounts(sec.mnemonic, index));
        const settings = await storage.getSettings();
        const [eth, gram] = await Promise.all([
          fetchSepoliaAssets(accounts.ethereum).catch(() => ({ tokens: [] })),
          fetchTonJettons(accounts.ton, { endpoint: settings.tonRpcUrl }).catch(() => ({ jettons: [] })),
        ]);
        const assets = [
          ...(eth.tokens || []).map((token) => ({
            network: 'ethereum',
            asset: token.symbol,
            contract: token.contract,
            decimals: token.decimals,
            display: token.display,
          })),
          ...(gram.jettons || []).map((token) => ({
            network: 'ton',
            asset: token.symbol,
            contract: token.master || token.contract,
            decimals: token.decimals,
            display: token.display,
          })),
        ];
        return { ...accounts, assets };
      }
      case 'networkBalances': {
        requireUnlock();
        const address = String(params.address || '').trim();
        const { wallets } = await storage.getState();
        let wallet = address ? wallets.find((item) => item.address === address) : null;
        if (!wallet && !address) {
          let preferred = '';
          if (typeof chrome !== 'undefined' && chrome.storage?.local) {
            try {
              const stored = await chrome.storage.local.get('selectedWalletId');
              if (typeof stored?.selectedWalletId === 'string') preferred = stored.selectedWalletId;
            } catch {
              /* the selected account is optional */
            }
          }
          wallet = wallets.find((item) => item.id === preferred) || wallets[0] || null;
        }
        if (!wallet) throw new Error(address ? 'Wallet not found' : 'No wallet');
        const sec = secretsForWallet(wallet.id);
        const index = await rememberAccountIndex(wallet, resolveAccountIndex(wallet, sec));
        const accounts = accountBook(wallet.address, publicNetworkAccounts(sec.mnemonic, index));
        const settings = await storage.getSettings();
        const networks = [];
        for (const net of WALLET_NETWORKS) {
          const rowAddress = String(accounts[net.account] || '');
          const row = { id: net.id, name: net.name, asset: net.asset, address: rowAddress, display: '', status: 'ok', error: '' };
          if (!rowAddress) {
            row.status = 'error';
            row.error = 'No address';
          } else {
            try {
              row.display = await readNetworkDisplay(net, rowAddress, settings);
            } catch (err) {
              row.status = 'error';
              row.error = err?.message || 'Balance unavailable';
            }
          }
          networks.push(row);
        }
        return { networks };
      }
      case 'listWallets': {
        const { wallets } = await storage.getState();
        return wallets.map((w) => ({
          id: w.id,
          name: w.name,
          address: w.address,
          createdAt: w.createdAt,
          seedIndex: typeof w.seedIndex === 'number' ? w.seedIndex : undefined,
        }));
      }
      case 'getNextSeedIndex': {
        requireUnlock();
        const { wallets } = await storage.getState();
        if (!wallets.length) return { seedIndex: 0 };
        const sourceWalletId = params.sourceWalletId || wallets[0].id;
        const seedIndex = await nextSeedIndexForSource(wallets, sourceWalletId);
        return { seedIndex };
      }
      case 'createWallet': {
        requireUnlock();
        const { name, seedIndex = 0 } = params;
        const pair = generateMnemonicPair();
        const keys = deriveKeyPair(pair.mnemonic, pair.alphanumeric, seedIndex);
        const id = crypto.randomUUID();
        const vault = await encryptJson(
          {
            mnemonic: pair.mnemonic,
            alphanumeric: pair.alphanumeric,
            seedIndex,
          },
          sessionPassword,
        );
        const entry = {
          id,
          name,
          address: keys.publicKey,
          createdAt: new Date().toISOString(),
          seedIndex,
          vault,
        };
        const { wallets } = await storage.getState();
        wallets.push(entry);
        await storage.setWallets(wallets);
        unlockedVault.set(id, {
          mnemonic: pair.mnemonic,
          alphanumeric: pair.alphanumeric,
          seedIndex,
        });
        publishWallet(entry, { mnemonic: pair.mnemonic, seedIndex });
        return {
          wallet: {
            id,
            name,
            address: keys.publicKey,
            mnemonic: pair.mnemonic,
            alphanumeric: pair.alphanumeric,
            derivationPath: keys.derivationPaths.mainPath,
          },
        };
      }
      case 'addAccount': {
        requireUnlock();
        const { name, seedIndex, sourceWalletId } = params;
        const { wallets } = await storage.getState();
        if (!wallets.length) throw new Error('No existing wallet');
        const sourceId = sourceWalletId || wallets[0].id;
        const sourceSec = secretsForWallet(sourceId);
        const index =
          typeof seedIndex === 'number' && Number.isFinite(seedIndex)
            ? seedIndex
            : await nextSeedIndexForSource(wallets, sourceId);
        const keys = deriveKeyPair(sourceSec.mnemonic, sourceSec.alphanumeric, index);
        if (wallets.some((w) => w.address === keys.publicKey)) {
          throw new Error('Account already exists at this index');
        }
        const id = crypto.randomUUID();
        const vault = await encryptJson(
          {
            mnemonic: sourceSec.mnemonic,
            alphanumeric: sourceSec.alphanumeric,
            seedIndex: index,
          },
          sessionPassword,
        );
        const entry = {
          id,
          name,
          address: keys.publicKey,
          createdAt: new Date().toISOString(),
          seedIndex: index,
          vault,
        };
        wallets.push(entry);
        await storage.setWallets(wallets);
        unlockedVault.set(id, {
          mnemonic: sourceSec.mnemonic,
          alphanumeric: sourceSec.alphanumeric,
          seedIndex: index,
        });
        publishWallet(entry, { mnemonic: sourceSec.mnemonic, seedIndex: index });
        return {
          wallet: {
            id,
            name,
            address: keys.publicKey,
            derivationPath: keys.derivationPaths.mainPath,
          },
        };
      }
      case 'restoreWallet': {
        requireUnlock();
        const { name, mnemonic, alphanumeric, seedIndex = 0 } = params;
        if (!validateMnemonicPhrase(mnemonic)) {
          throw new Error('Invalid mnemonic');
        }
        const keys = deriveKeyPair(mnemonic, alphanumeric, seedIndex);
        const id = crypto.randomUUID();
        const vault = await encryptJson(
          { mnemonic, alphanumeric, seedIndex },
          sessionPassword,
        );
        const entry = {
          id,
          name,
          address: keys.publicKey,
          createdAt: new Date().toISOString(),
          seedIndex,
          vault,
        };
        const { wallets } = await storage.getState();
        wallets.push(entry);
        await storage.setWallets(wallets);
        unlockedVault.set(id, { mnemonic, alphanumeric, seedIndex });
        publishWallet(entry, { mnemonic, seedIndex });
        return {
          wallet: {
            id,
            name,
            address: keys.publicKey,
            derivationPath: keys.derivationPaths.mainPath,
          },
        };
      }
      case 'deleteWallet': {
        const { id } = params;
        const { wallets } = await storage.getState();
        await storage.setWallets(wallets.filter((w) => w.id !== id));
        unlockedVault.delete(id);
        published.delete(id);
        return { ok: true };
      }
      case 'signCanonicalMessage': {
        requireUnlock();
        const { walletId, message } = params;
        const sec = unlockedVault.get(walletId);
        if (!sec) throw new Error('Wallet not unlocked');
        return signWithBothKeys(message, sec.mnemonic, sec.alphanumeric);
      }
      case 'signGatewayTx': {
        requireUnlock();
        const { walletId, tx } = params;
        const sec = unlockedVault.get(walletId);
        if (!sec) throw new Error('Wallet not unlocked');
        const { wallets } = await storage.getState();
        const wallet = wallets.find((item) => item.id === walletId);
        const index = wallet ? await rememberAccountIndex(wallet, resolveAccountIndex(wallet, sec)) : sec.seedIndex ?? 0;
        return signGatewayTransaction(tx, sec.mnemonic, sec.alphanumeric, index);
      }
      case 'signDealVote': {
        requireUnlock();
        const { walletId, vote } = params;
        const sec = unlockedVault.get(walletId);
        if (!sec) throw new Error('Wallet not unlocked');
        const { wallets } = await storage.getState();
        const wallet = wallets.find((item) => item.id === walletId);
        const index = wallet ? await rememberAccountIndex(wallet, resolveAccountIndex(wallet, sec)) : sec.seedIndex ?? 0;
        return signDealVote(vote, sec.mnemonic, sec.alphanumeric, index);
      }
      case 'signLegacyTransfer': {
        requireUnlock();
        const { walletId, tx } = params;
        const sec = unlockedVault.get(walletId);
        if (!sec) throw new Error('Wallet not unlocked');
        return signLegacyTransferMessage(tx, sec.mnemonic, sec.alphanumeric);
      }
      case 'verifySignature': {
        const { message, signature, pubkey } = params;
        return {
          valid: verifySignature(
            message,
            signature.replace(/^0x/, ''),
            pubkey,
          ),
        };
      }
      case 'getSelectedWallet': {
        requireUnlock();
        const { wallets } = await storage.getState();
        if (!wallets.length) return null;
        let preferred = typeof params.walletId === 'string' ? params.walletId : '';
        if (!preferred && typeof chrome !== 'undefined' && chrome.storage?.local) {
          try {
            const stored = await chrome.storage.local.get('selectedWalletId');
            if (typeof stored?.selectedWalletId === 'string') preferred = stored.selectedWalletId;
          } catch {
            /* popup selection is optional */
          }
        }
        const wallet = wallets.find((item) => item.id === preferred) || wallets[0];
        const sec = unlockedVault.get(wallet.id);
        let seedIndex = typeof wallet.seedIndex === 'number' ? wallet.seedIndex : 0;
        if (sec) {
          seedIndex = await rememberAccountIndex(wallet, resolveAccountIndex(wallet, sec));
        }
        return {
          id: wallet.id,
          name: wallet.name || '',
          address: wallet.address,
          seedIndex,
        };
      }
      case 'getWalletSecrets': {
        requireUnlock();
        const { walletId } = params;
        const sec = unlockedVault.get(walletId);
        if (!sec) throw new Error('Wallet not unlocked');
        return {
          mnemonic: sec.mnemonic,
          alphanumeric: sec.alphanumeric,
          seedIndex: sec.seedIndex ?? 0,
        };
      }
      case 'getWalletSecretsForMessenger': {
        requireUnlock();
        const { walletId } = params;
        const sec = unlockedVault.get(walletId);
        if (!sec) throw new Error('Wallet not unlocked');
        const { wallets } = await storage.getState();
        const wallet = wallets.find((item) => item.id === walletId);
        const seedIndex = wallet
          ? await rememberAccountIndex(wallet, resolveAccountIndex(wallet, sec))
          : sec.seedIndex ?? 0;
        return {
          mnemonic: sec.mnemonic,
          alphanumeric: sec.alphanumeric,
          seedIndex,
        };
      }
      case 'rpc': {
        const settings = await storage.getSettings();
        const base = params.baseUrl || settings.rpcBaseUrl || defaultRpc();
        const path = params.path;
        const init = {
          method: params.method || 'GET',
          headers: { 'Content-Type': 'application/json', ...params.headers },
        };
        if (params.body !== undefined) init.body = JSON.stringify(params.body);
        const res = await fetch(`${base.replace(/\/$/, '')}${path}`, init);
        const text = await res.text();
        let data;
        try {
          data = JSON.parse(text);
        } catch {
          data = text;
        }
        if (!res.ok) {
          const msg =
            data && typeof data === 'object' && data.error
              ? String(data.error)
              : typeof data === 'string'
                ? data
                : JSON.stringify(data);
          throw new Error(msg);
        }
        return data;
      }
      case 'publicAddresses': {
        await loadPublished();
        const { wallets } = await storage.getState();
        const address = String(params.address || '');
        const wallet = wallets.find((item) => address && item.address === address)
          || wallets.find((item) => item.id === params.walletId)
          || wallets[0]
          || null;
        if (!wallet) throw new Error('This wallet has no account yet.');
        if (!published.has(wallet.id)) {
          const sec = unlockedVault.get(wallet.id);
          if (sec) publishWallet(wallet, sec);
        }
        const book = published.get(wallet.id);
        if (!book?.ethereum && !book?.ton) throw new Error('Public addresses are not available');
        return { platarium: book.platarium, ethereum: book.ethereum, ton: book.ton };
      }
      default:
        throw new Error(`Unknown method: ${method}`);
    }
  }

  return {
    handleApi,
    lock,
    unlockAll,
    isUnlocked: () => !!sessionPassword,
    encryptJson,
    decryptJson,
  };
}

export { encryptJson, decryptJson, VALID_LOCALES, defaultRpc };
