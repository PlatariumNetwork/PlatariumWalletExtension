/**
 * Public addresses for one Platarium phrase.
 * Ethereum uses the words as BIP39. GRAM uses a separate 24-word TON phrase
 * derived from the wordlist indexes. The alphanumeric stays on the Platarium key.
 */
import { deriveEthereumAccount, deriveTonMultichainKey } from './multichain-keys.js';
import { tonTrustAddress } from './ton-v4r2.js';

export function publicNetworkAccounts(mnemonic, index = 0) {
  const ethereum = deriveEthereumAccount(mnemonic, index);
  const tonKey = deriveTonMultichainKey(mnemonic, index);
  const ton = tonTrustAddress(tonKey.publicKey);
  return {
    ethereum: ethereum.address,
    ton: ton.nonBounceable,
    tonNonBounceable: ton.nonBounceable,
    tonHash: ton.hash,
    tonWalletId: ton.walletId,
  };
}
