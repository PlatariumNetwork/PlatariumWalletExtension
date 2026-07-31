import {
  deriveKeyPair,
  generateMnemonicPair,
  validateMnemonicPhrase,
  signWithBothKeys,
  signGatewayTransaction,
  signLegacyTransferMessage,
  verifySignature,
} from './crypto/platarium-crypto.js';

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
 * Portable wallet core — storage-agnostic vault, unlock, and API handlers.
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
        return signGatewayTransaction(tx, sec.mnemonic, sec.alphanumeric);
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
      case 'getWalletSecrets':
      case 'getWalletSecretsForMessenger': {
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
          throw new Error(typeof data === 'string' ? data : JSON.stringify(data));
        }
        return data;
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
