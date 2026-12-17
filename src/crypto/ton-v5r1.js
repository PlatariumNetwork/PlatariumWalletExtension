/**
 * Wallet V5R1 testnet address from an Ed25519 public key.
 * wallet id 2147483645 is the published client context:
 * network global id -3, workchain 0, version 0, subwallet 0.
 */
import { beginCell } from '@ton/core';
import { WalletContractV5R1 } from '@ton/ton';
import { storeWalletIdV5R1 } from '@ton/ton/dist/wallets/v5r1/WalletV5R1WalletId.js';

export const TON_TESTNET_GLOBAL_ID = -3;
export const TON_MAINNET_GLOBAL_ID = -239;
export const TON_V5R1_TESTNET_WALLET_ID = 2147483645;
export const TON_V5R1_MAINNET_WALLET_ID = 2147483409;
export const TON_V5R1_CODE_HASH =
  '20834b7b72b112147e1b2fb457b84e74d1a30f04f737d4f62a668e9552d2b72f';

const TESTNET_CONTEXT = {
  walletVersion: 'v5r1',
  workchain: 0,
  subwalletNumber: 0,
};

export function walletIdV5R1(networkGlobalId) {
  const cell = beginCell()
    .store(
      storeWalletIdV5R1({
        networkGlobalId,
        context: TESTNET_CONTEXT,
      }),
    )
    .endCell();
  return cell.beginParse().loadInt(32);
}

/**
 * @param {Uint8Array} publicKey 32-byte Ed25519 key
 */
export function tonTestnetAddress(publicKey) {
  if (!(publicKey instanceof Uint8Array) || publicKey.length !== 32) {
    throw new Error('TON public key must be 32 bytes');
  }
  const walletId = walletIdV5R1(TON_TESTNET_GLOBAL_ID);
  if (walletId !== TON_V5R1_TESTNET_WALLET_ID) {
    throw new Error('Unexpected testnet wallet id');
  }
  const wallet = WalletContractV5R1.create({
    publicKey: Buffer.from(publicKey),
    walletId: {
      networkGlobalId: TON_TESTNET_GLOBAL_ID,
      context: TESTNET_CONTEXT,
    },
  });
  const codeHash = wallet.init.code.hash().toString('hex');
  if (codeHash !== TON_V5R1_CODE_HASH) {
    throw new Error('Unexpected V5R1 code hash');
  }
  const hash = Buffer.from(wallet.address.hash).toString('hex');
  return {
    walletId,
    workchain: wallet.address.workChain,
    hash,
    codeHash,
    bounceable: wallet.address.toString({ bounceable: true, testOnly: true }),
    nonBounceable: wallet.address.toString({ bounceable: false, testOnly: true }),
  };
}
