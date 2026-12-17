/**
 * Native TON mnemonic (tonlib / Tonkeeper).
 * Word count follows the Platarium phrase: 12, 15, 18, 21, or 24.
 * When those words are a TON basic seed, the GRAM key is the TON key,
 * so the same phrase restores the wallet in a TON wallet.
 */
import { hmac } from '@noble/hashes/hmac.js';
import { pbkdf2 } from '@noble/hashes/pbkdf2.js';
import { sha512 } from '@noble/hashes/sha2.js';
import { mnemonicToEntropy } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english';

export const TON_MNEMONIC_LENGTHS = [12, 15, 18, 21, 24];
const PBKDF_ITERATIONS = 100000;
const WORD_SET = new Set(wordlist);

export function mnemonicWords(mnemonic) {
  return String(mnemonic || '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

/** BIP39 entropy size for a TON-compatible word count. */
export function entropyBytesForWordCount(wordCount) {
  if (!TON_MNEMONIC_LENGTHS.includes(wordCount)) {
    throw new Error('Mnemonic length must be 12, 15, 18, 21, or 24 words');
  }
  return (wordCount * 4) / 3;
}

function tonEntropy(words) {
  return hmac(sha512, words.join(' '), '');
}

function isBasicSeed(entropy) {
  const seed = pbkdf2(sha512, entropy, 'TON seed version', {
    c: Math.max(1, Math.floor(PBKDF_ITERATIONS / 256)),
    dkLen: 64,
  });
  return seed[0] === 0;
}

/** True when the phrase is a passwordless TON mnemonic of the same length. */
export function isNativeTonMnemonic(mnemonic) {
  const words = mnemonicWords(mnemonic);
  if (!TON_MNEMONIC_LENGTHS.includes(words.length)) return false;
  for (const word of words) {
    if (!WORD_SET.has(word)) return false;
  }
  return isBasicSeed(tonEntropy(words));
}

const GRAM_WORDS = 24;
const gramPhraseCache = new Map();

function bytesToBits(bytes) {
  let bits = '';
  for (const byte of bytes) bits += byte.toString(2).padStart(8, '0');
  return bits;
}

function indexesToWords(bytes, wordsCount) {
  const bits = bytesToBits(bytes);
  const words = [];
  for (let i = 0; i < wordsCount; i++) {
    const index = Number.parseInt(bits.slice(i * 11, i * 11 + 11), 2);
    const word = wordlist[index];
    if (!word) throw new Error('GRAM word index out of range');
    words.push(word);
  }
  return words;
}

/**
 * 24-word TON mnemonic from the BIP39 word indexes of a Platarium phrase.
 * The words differ from the Platarium phrase. A TON wallet imports these 24.
 * @param {string} mnemonic Platarium BIP39 phrase
 * @returns {string}
 */
export function gramPhraseFromPlatarium(mnemonic) {
  const normalized = mnemonicWords(mnemonic).join(' ');
  const cached = gramPhraseCache.get(normalized);
  if (cached) return cached;
  const entropy = mnemonicToEntropy(normalized, wordlist);
  const bytesLength = Math.ceil((GRAM_WORDS * 11) / 8);
  let current = entropy;
  for (let attempt = 0; attempt < 4096; attempt++) {
    const block = pbkdf2(sha512, current, 'TON mnemonic seed', {
      c: Math.max(1, Math.floor(PBKDF_ITERATIONS / 256)),
      dkLen: bytesLength,
    });
    const phrase = indexesToWords(block, GRAM_WORDS).join(' ');
    if (isNativeTonMnemonic(phrase)) {
      gramPhraseCache.set(normalized, phrase);
      return phrase;
    }
    current = block;
  }
  throw new Error('Failed to derive a GRAM phrase');
}

/**
 * 64-byte seed from salt "TON default seed", or null when the phrase
 * cannot be restored in a TON wallet.
 * @returns {Uint8Array | null}
 */
export function nativeTonSeed(mnemonic) {
  const words = mnemonicWords(mnemonic);
  if (!TON_MNEMONIC_LENGTHS.includes(words.length)) return null;
  for (const word of words) {
    if (!WORD_SET.has(word)) return null;
  }
  const entropy = tonEntropy(words);
  if (!isBasicSeed(entropy)) return null;
  return pbkdf2(sha512, entropy, 'TON default seed', {
    c: PBKDF_ITERATIONS,
    dkLen: 64,
  });
}
