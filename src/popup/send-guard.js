/**
 * Recipient checks and explorer links for the send screen.
 * Address parsing stays local. Nothing here signs or broadcasts.
 */
import { keccak_256 } from '@noble/hashes/sha3.js';

export const GRAM_NATIVE_FEE = '0.01 GRAM';
export const GRAM_JETTON_FEE = '0.05 GRAM';

export function describeRecipient({ chain, address, own = [], previous = [] }) {
  const text = String(address || '').trim();
  if (!text) return { ok: false, tone: 'idle', key: '' };
  if (chain === 'eth') return describeEth(text, own, previous);
  if (chain === 'gram') return describeGram(text, own, previous);
  if (chain === 'plp') return describePlp(text, own, previous);
  return { ok: true, tone: 'idle', key: '' };
}

function describeEth(address, own, previous) {
  if (!/^0x[0-9a-fA-F]{40}$/.test(address)) return { ok: false, tone: 'bad', key: 'send.invalidEth' };
  if (/^0x0{40}$/i.test(address)) return { ok: false, tone: 'bad', key: 'send.addressZero' };
  const checksum = checksumAddress(address);
  const body = address.slice(2);
  const mixed = body !== body.toLowerCase() && body !== body.toUpperCase();
  if (mixed && address !== checksum) return { ok: false, tone: 'bad', key: 'send.addressChecksum' };
  return standing('eth', checksum, own, previous);
}

function describeGram(address, own, previous) {
  const id = gramAccount(address);
  if (!id) return { ok: false, tone: 'bad', key: 'send.invalidGram' };
  if (own.some((item) => gramAccount(item) === id)) return { ok: true, tone: 'warn', key: 'send.addressOwn' };
  if (previous.some((item) => gramAccount(item) === id)) return { ok: true, tone: 'ok', key: 'send.addressKnown' };
  const flags = gramFlags(address);
  if (flags && flags.bounceable) return { ok: true, tone: 'warn', key: 'send.addressBounce' };
  if (flags && flags.testnet) return { ok: true, tone: 'warn', key: 'send.addressTestnet' };
  return { ok: true, tone: 'warn', key: 'send.addressNew' };
}

function describePlp(address, own, previous) {
  if (!/^Px[0-9a-fA-F]{66}$/.test(address)) return { ok: false, tone: 'bad', key: 'send.invalidPlp' };
  return standing('plp', address, own, previous);
}

function standing(chain, canonical, own, previous) {
  if (own.some((item) => sameAccount(chain, canonical, item))) return { ok: true, tone: 'warn', key: 'send.addressOwn' };
  if (previous.some((item) => sameAccount(chain, canonical, item))) return { ok: true, tone: 'ok', key: 'send.addressKnown' };
  return { ok: true, tone: 'warn', key: 'send.addressNew' };
}

function sameAccount(chain, left, right) {
  if (!left || !right) return false;
  if (chain === 'eth' || chain === 'plp') return String(left).toLowerCase() === String(right).toLowerCase();
  return false;
}

export function checksumAddress(address) {
  const hex = String(address).slice(2).toLowerCase();
  const hash = keccak_256(new TextEncoder().encode(hex));
  let out = '0x';
  for (let i = 0; i < 40; i += 1) {
    const nibble = (hash[i >> 1] >> (i % 2 === 0 ? 4 : 0)) & 0xf;
    out += nibble >= 8 ? hex[i].toUpperCase() : hex[i];
  }
  return out;
}

function crc16(bytes) {
  let crc = 0;
  for (const byte of bytes) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc;
}

function fromBase64(text) {
  const normalized = String(text).replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const raw = atob(padded);
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

export function gramAccount(address) {
  const text = String(address || '').trim();
  const raw = text.match(/^-?\d+:([0-9a-fA-F]{64})$/);
  if (raw) return raw[1].toLowerCase();
  let bytes;
  try {
    bytes = fromBase64(text);
  } catch {
    return null;
  }
  if (bytes.length !== 36) return null;
  const crc = (bytes[34] << 8) | bytes[35];
  if (crc16(bytes.subarray(0, 34)) !== crc) return null;
  return [...bytes.subarray(2, 34)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function gramFlags(address) {
  let bytes;
  try {
    bytes = fromBase64(String(address || '').trim());
  } catch {
    return null;
  }
  if (bytes.length !== 36) return null;
  return { bounceable: (bytes[0] & 0x40) === 0, testnet: (bytes[0] & 0x80) !== 0 };
}

export function chainExplorer(kind, hash) {
  const value = String(hash || '').trim();
  if (!value) return '';
  if (kind === 'eth' || kind === 'token') {
    if (!/^0x[0-9a-fA-F]{64}$/.test(value)) return '';
    return `https://eth-sepolia.blockscout.com/tx/${value}`;
  }
  if (kind === 'gram' || kind === 'jetton') {
    const hex = gramHashHex(value);
    return hex ? `https://testnet.tonviewer.com/transaction/${hex}` : '';
  }
  return '';
}

export function gramHashHex(hash) {
  const text = String(hash || '').trim();
  if (/^[0-9a-fA-F]{64}$/.test(text)) return text.toLowerCase();
  try {
    const bytes = fromBase64(text);
    if (bytes.length !== 32) return '';
    return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  } catch {
    return '';
  }
}
