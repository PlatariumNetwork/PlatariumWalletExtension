/**
 * Wallet V4R2 address for a GRAM key.
 * Contract id 698983191, non-bounceable, testnet flag.
 * The GRAM phrase is 24 TON-native words. A TON wallet on V4R2 opens this address from those words.
 */
import { WalletContractV4 } from '@ton/ton';

export const TON_V4R2_WALLET_ID = 698983191;

/**
 * @param {Uint8Array} publicKey 32-byte Ed25519 key
 * @returns {{ walletId: number, nonBounceable: string, bounceable: string, hash: string }}
 */
export function tonTrustAddress(publicKey) {
  if (!(publicKey instanceof Uint8Array) || publicKey.length !== 32) {
    throw new Error('TON public key must be 32 bytes');
  }
  const wallet = WalletContractV4.create({
    workchain: 0,
    publicKey: Buffer.from(publicKey),
  });
  if (wallet.walletId !== TON_V4R2_WALLET_ID) throw new Error('Unexpected V4R2 wallet id');
  return {
    walletId: wallet.walletId,
    nonBounceable: wallet.address.toString({ bounceable: false, testOnly: true }),
    bounceable: wallet.address.toString({ bounceable: true, testOnly: true }),
    hash: wallet.address.hash.toString('hex'),
  };
}
