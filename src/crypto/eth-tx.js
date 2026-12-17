/**
 * EIP-1559 signer for Sepolia only. Chain id 1 is refused.
 * The signed bytes are a public transaction. The private key is not returned.
 */
import { secp256k1 } from '@noble/curves/secp256k1';
import { keccak_256 } from '@noble/hashes/sha3.js';
import { SEPOLIA_CHAIN_ID } from '../networks/sepolia.js';
import { parseUnits } from './amount.js';

export { parseUnits };

const TRANSFER_SELECTOR = 'a9059cbb';

function concat(parts) {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function hexToBytes(hex) {
  const clean = String(hex).replace(/^0x/, '');
  if (clean.length % 2) throw new Error('Invalid hex');
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  return out;
}

export function bytesToHex(bytes) {
  let hex = '0x';
  for (const byte of bytes) hex += byte.toString(16).padStart(2, '0');
  return hex;
}

function lengthBytes(length) {
  let hex = length.toString(16);
  if (hex.length % 2) hex = `0${hex}`;
  return hexToBytes(hex);
}

function rlp(item) {
  if (Array.isArray(item)) {
    const payload = concat(item.map(rlp));
    if (payload.length < 56) return concat([Uint8Array.of(0xc0 + payload.length), payload]);
    const len = lengthBytes(payload.length);
    return concat([Uint8Array.of(0xf7 + len.length), len, payload]);
  }
  const bytes = item instanceof Uint8Array ? item : unsignedBytes(item);
  if (bytes.length === 1 && bytes[0] < 0x80) return bytes;
  if (bytes.length < 56) return concat([Uint8Array.of(0x80 + bytes.length), bytes]);
  const len = lengthBytes(bytes.length);
  return concat([Uint8Array.of(0xb7 + len.length), len, bytes]);
}

function unsignedBytes(value) {
  if (typeof value !== 'bigint' || value < 0n) throw new Error('Invalid transaction integer');
  if (value === 0n) return new Uint8Array();
  let hex = value.toString(16);
  if (hex.length % 2) hex = `0${hex}`;
  return hexToBytes(hex);
}

export function ethereumAddressBytes(address) {
  const text = String(address || '').trim();
  if (!/^0x[0-9a-fA-F]{40}$/.test(text) || /^0x0{40}$/i.test(text)) {
    throw new Error('Invalid Ethereum address');
  }
  return hexToBytes(text);
}

/** ERC-20 transfer(address,uint256). */
export function erc20TransferData(to, amount) {
  const address = bytesToHex(ethereumAddressBytes(to)).slice(2).toLowerCase().padStart(64, '0');
  const value = amount.toString(16).padStart(64, '0');
  return hexToBytes(TRANSFER_SELECTOR + address + value);
}

function unsignedFields(tx) {
  return [
    BigInt(tx.chainId),
    BigInt(tx.nonce),
    tx.maxPriorityFeePerGas,
    tx.maxFeePerGas,
    tx.gasLimit,
    ethereumAddressBytes(tx.to),
    tx.value,
    tx.data instanceof Uint8Array ? tx.data : new Uint8Array(),
    [],
  ];
}

export function eip1559Digest(tx) {
  if (tx.chainId !== SEPOLIA_CHAIN_ID) throw new Error('Refusing Ethereum chain id: not Sepolia');
  return keccak_256(concat([Uint8Array.of(0x02), rlp(unsignedFields(tx))]));
}

export function signEip1559(tx) {
  if (!(tx.privateKey instanceof Uint8Array) || tx.privateKey.length !== 32) {
    throw new Error('Invalid Ethereum key');
  }
  const digest = eip1559Digest(tx);
  const signature = secp256k1.sign(digest, tx.privateKey);
  if (signature.recovery == null) throw new Error('Ethereum signature failed');
  const fields = unsignedFields(tx);
  fields.push(BigInt(signature.recovery), signature.r, signature.s);
  return bytesToHex(concat([Uint8Array.of(0x02), rlp(fields)]));
}
