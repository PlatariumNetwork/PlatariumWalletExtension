/**
 * Keys for networks other than Platarium.
 * The 24-word phrase is the BIP39 mnemonic with an empty passphrase.
 * The alphanumeric code stays on the Platarium seed only (see platarium-crypto.js).
 * This file does not derive, hash, or sign a Platarium transaction.
 */
import { HDKey } from '@scure/bip32';
import { mnemonicToSeedSync } from '@scure/bip39';
import { ed25519 } from '@noble/curves/ed25519';
import { hmac } from '@noble/hashes/hmac.js';
import { sha512 } from '@noble/hashes/sha2.js';
import { keccak_256 } from '@noble/hashes/sha3.js';
import * as secp256k1 from '@noble/secp256k1';
import { validateMnemonicPhrase } from './platarium-crypto.js';
import { gramPhraseFromPlatarium, mnemonicWords, nativeTonSeed } from './ton-mnemonic.js';

const ED25519_SEED_KEY = new TextEncoder().encode('ed25519 seed');
const HARDENED = 0x80000000;

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** BIP39 seed of the 24 words alone. The alphanumeric is not a passphrase here. */
export function otherChainSeed(mnemonic) {
  if (!validateMnemonicPhrase(mnemonic)) {
    throw new Error('Invalid BIP39 mnemonic');
  }
  return Uint8Array.from(mnemonicToSeedSync(mnemonic, ''));
}

function eip55Address(raw20) {
  const hex = bytesToHex(raw20);
  const hash = bytesToHex(keccak_256(new TextEncoder().encode(hex)));
  let out = '0x';
  for (let i = 0; i < hex.length; i++) {
    out += parseInt(hash[i], 16) >= 8 ? hex[i].toUpperCase() : hex[i];
  }
  return out;
}

/**
 * Ethereum account at m/44'/60'/0'/0/{index} from the 24 words.
 * @returns {{ path: string, address: string, privateKey: Uint8Array }}
 */
export function deriveEthereumAccount(mnemonic, index = 0) {
  if (!Number.isInteger(index) || index < 0 || index > 0x7fffffff) {
    throw new Error('Account index out of range');
  }
  const path = `m/44'/60'/0'/0/${index}`;
  const node = HDKey.fromMasterSeed(otherChainSeed(mnemonic)).derive(path);
  if (!node.privateKey) throw new Error('Failed to derive Ethereum key');
  const uncompressed = secp256k1.getPublicKey(node.privateKey, false);
  const hash = keccak_256(uncompressed.subarray(1));
  return {
    path,
    address: eip55Address(hash.subarray(12)),
    privateKey: node.privateKey,
  };
}

function slip10Master(seed) {
  const I = hmac(sha512, ED25519_SEED_KEY, seed);
  return { privateKey: I.slice(0, 32), chainCode: I.slice(32) };
}

function slip10HardenedChild(parent, index) {
  if (index < HARDENED) {
    throw new Error('Ed25519 derivation requires a hardened index');
  }
  const data = new Uint8Array(37);
  data[0] = 0;
  data.set(parent.privateKey, 1);
  new DataView(data.buffer).setUint32(33, index);
  const I = hmac(sha512, parent.chainCode, data);
  return { privateKey: I.slice(0, 32), chainCode: I.slice(32) };
}

/** SLIP-0010 Ed25519. Every index is hardened. Used to check the TON path. */
export function slip10Ed25519(seed, hardenedIndexes) {
  let node = slip10Master(seed);
  for (const index of hardenedIndexes) node = slip10HardenedChild(node, HARDENED + index);
  return node;
}

function assertAccountIndex(index) {
  if (!Number.isInteger(index) || index < 0 || index > 0x7fffffff) {
    throw new Error('Account index out of range');
  }
}

/**
 * Key a TON wallet derives from these words.
 * Index 0 is the tonlib key (first 32 bytes of the TON seed).
 * A later Platarium account uses m/44'/607'/{index}' from that same seed.
 * @returns {{ path: string, publicKey: Uint8Array, privateKey: Uint8Array }}
 */
function keyFromTonSeed(seed, wordCount, index) {
  if (index === 0) {
    const privateKey = seed.slice(0, 32);
    return {
      path: `native/${wordCount}`,
      publicKey: ed25519.getPublicKey(privateKey),
      privateKey,
    };
  }
  const node = slip10Ed25519(seed, [44, 607, index]);
  return {
    path: `m/44'/607'/${index}'`,
    publicKey: ed25519.getPublicKey(node.privateKey),
    privateKey: node.privateKey,
  };
}

/**
 * GRAM key for a Platarium phrase.
 * The 24-word TON phrase is derived from the BIP39 word indexes, then the
 * key is the TON-native key of those 24 words. Index 0 is what a TON wallet
 * opens. A later account uses m/44'/607'/{index}' from that TON seed.
 * @returns {{ path: string, publicKey: Uint8Array, privateKey: Uint8Array }}
 */
export function deriveTonMultichainKey(mnemonic, index = 0) {
  assertAccountIndex(index);
  const gramPhrase = gramPhraseFromPlatarium(mnemonic);
  const seed = nativeTonSeed(gramPhrase);
  if (!seed) throw new Error('GRAM phrase is not a TON mnemonic');
  return keyFromTonSeed(seed, mnemonicWords(gramPhrase).length, index);
}

/** Native TON key. Throws when the phrase cannot be restored in a TON wallet. */
export function deriveNativeTonKey(mnemonic, index = 0) {
  assertAccountIndex(index);
  const seed = nativeTonSeed(mnemonic);
  if (!seed) throw new Error('Phrase is not a TON mnemonic');
  return keyFromTonSeed(seed, mnemonicWords(mnemonic).length, index);
}
