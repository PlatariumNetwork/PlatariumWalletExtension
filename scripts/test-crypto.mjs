import {
  deriveKeyPair,
  generateMnemonicPair,
  signWithBothKeys,
  signGatewayTransaction,
  validateMnemonicPhrase,
} from '../src/crypto/platarium-crypto.js';
import { gramPhraseFromPlatarium, isNativeTonMnemonic, nativeTonSeed } from '../src/crypto/ton-mnemonic.js';
import { mnemonicToSeedSync } from '@scure/bip39';
import { ed25519 } from '@noble/curves/ed25519';
import {
  deriveEthereumAccount,
  deriveNativeTonKey,
  deriveTonMultichainKey,
  otherChainSeed,
  slip10Ed25519,
} from '../src/crypto/multichain-keys.js';
import { publicNetworkAccounts } from '../src/crypto/network-accounts.js';
import { TON_V4R2_WALLET_ID, tonTrustAddress } from '../src/crypto/ton-v4r2.js';
import {
  TON_MAINNET_GLOBAL_ID,
  TON_TESTNET_GLOBAL_ID,
  TON_V5R1_CODE_HASH,
  TON_V5R1_MAINNET_WALLET_ID,
  TON_V5R1_TESTNET_WALLET_ID,
  tonTestnetAddress,
  walletIdV5R1,
} from '../src/crypto/ton-v5r1.js';

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

const mnemonic =
  'vintage about season rally essence answer music twice ridge among space awkward skate load invest deliver news skull case desk seminar quality blue raise';
const alphanumeric = 'LZ9T6Z8Z3QIN';

const keys = deriveKeyPair(mnemonic, alphanumeric, 0);
const expectedPk =
  'Px03653d80153e8bc20d9f648e0ce65a978858693747108442a74e54dbdb46811a49';
console.assert(keys.publicKey === expectedPk, `PK mismatch: ${keys.publicKey}`);
console.assert(
  keys.signatureKey ===
    'Sx690a07fd14989e52ac1ac682b705144de3333c4182b38a359fce296e6a7076dc',
  `SigKey mismatch: ${keys.signatureKey}`,
);

const msg = {
  from: keys.publicKey,
  to: 'Pxtest',
  amount: '100',
  nonce: 1,
  timestamp: 1234567890,
  type: 'transfer',
};
const dual = signWithBothKeys(msg, mnemonic, alphanumeric);
console.assert(
  dual.hash ===
    '2a31f18cb4ae2fd1dd3259e66e6b4b7afdf6069836914eeb9c8e5a8da925d4c1',
  `msg hash mismatch: ${dual.hash}`,
);
console.assert(
  dual.signatures[0].signature_compact.startsWith(
    '83199e868570039d5a6109257dcbb8d238d82340b65954537a9e942b575c4a197e5cd341ad91695a9a848f92d493a24a0262d4efe080bd2cf073e396f9bc5bbf01',
  ),
  'main compact sig mismatch',
);

const gw = signGatewayTransaction(
  {
    from: keys.publicKey,
    to: 'Pxtest',
    asset: 'PLP',
    amount: 100,
    fee_uplp: 1,
    nonce: 2,
    reads: [],
    writes: [],
  },
  mnemonic,
  alphanumeric,
);
console.assert(
  gw.hash === '3ef8c40f23a19118fff55becbd64b1d92cd8019bec57fe3e253635c2d0860549',
  `gateway hash mismatch: ${gw.hash}`,
);
console.assert(gw.sig_main.length === 130, `sig_main length ${gw.sig_main.length}`);
console.assert(/^[0-9a-f]{66}$/.test(gw.pub_main), `pub_main invalid: ${gw.pub_main}`);
console.assert(/^[0-9a-f]{66}$/.test(gw.pub_derived), `pub_derived invalid: ${gw.pub_derived}`);
console.assert(gw.pub_main === gw.from.slice(2), `from is not bound to pub_main: ${gw.from} ${gw.pub_main}`);
console.assert(gw.pub_main !== gw.pub_derived, 'pub keys must differ');

const eth = deriveEthereumAccount(mnemonic, 0);
console.assert(eth.path === "m/44'/60'/0'/0/0", eth.path);
console.assert(eth.address.startsWith('0x') && eth.address.length === 42, eth.address);
console.assert(
  eth.privateKey.length === 32 && bytesToHex(eth.privateKey) !== keys.privateKey.slice(3),
  'Ethereum key must not be the Platarium key',
);
console.assert(
  deriveEthereumAccount(mnemonic, 0).address === eth.address,
  'Ethereum address drifted',
);

const abandon =
  'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
const abandonEth = deriveEthereumAccount(abandon, 0);
console.assert(
  abandonEth.address === '0x9858EfFD232B4033E47d90003D41EC34EcaEda94',
  `BIP44 vector mismatch: ${abandonEth.address}`,
);

const slipSeed = hexToBytes('000102030405060708090a0b0c0d0e0f');
const slipMaster = slip10Ed25519(slipSeed, []);
console.assert(
  bytesToHex(slipMaster.privateKey) ===
    '2b4be7f19ee27bbf30c667b642d5f4aa69fd169872f8fc3059c08ebae2eb19e7',
  'SLIP-0010 master private key mismatch',
);
console.assert(
  bytesToHex(ed25519.getPublicKey(slipMaster.privateKey)) ===
    'a4b2856bfec510abab89753fac1ac0e1112364e7d250545963f135f2a33188ed',
  'SLIP-0010 master public key mismatch',
);
const slipChild = slip10Ed25519(slipSeed, [0]);
console.assert(
  bytesToHex(slipChild.privateKey) ===
    '68e0fe46dfb67e368c75379acec591dad19df3cde26e63b93a8e704f1dade7a3',
  'SLIP-0010 m/0\' private key mismatch',
);

const ton = deriveTonMultichainKey(mnemonic, 0);
console.assert(ton.path === 'native/24', ton.path);
console.assert(ton.publicKey.length === 32, 'TON public key length');
const gramPhrase = gramPhraseFromPlatarium(mnemonic);
console.assert(gramPhrase.split(' ').length === 24, 'GRAM phrase length');
console.assert(gramPhrase !== mnemonic.trim(), 'GRAM phrase differs from Platarium words');
console.assert(isNativeTonMnemonic(gramPhrase), 'GRAM phrase is a TON mnemonic');
console.assert(
  bytesToHex(ton.privateKey) === bytesToHex(nativeTonSeed(gramPhrase).slice(0, 32)),
  'GRAM key is the TON seed of the derived phrase',
);
const tonFromWords = deriveTonMultichainKey(abandon, 0);
const tonIfPassphrase = slip10Ed25519(
  Uint8Array.from(mnemonicToSeedSync(abandon, alphanumeric)),
  [44, 607, 0],
);
console.assert(
  bytesToHex(tonFromWords.privateKey) !== bytesToHex(tonIfPassphrase.privateKey),
  'TON key must ignore the Platarium alphanumeric',
);
let nativeThrew = false;
try {
  deriveNativeTonKey(mnemonic, 0);
} catch (err) {
  nativeThrew = String(err.message).includes('not a TON');
}
console.assert(nativeThrew, 'BIP39-only phrase must not use the TON key');

const after = deriveKeyPair(mnemonic, alphanumeric, 0);
console.assert(after.publicKey === expectedPk, 'Platarium key changed');
const gwAfter = signGatewayTransaction(
  {
    from: keys.publicKey,
    to: 'Pxtest',
    asset: 'PLP',
    amount: 100,
    fee_uplp: 1,
    nonce: 2,
    reads: [],
    writes: [],
  },
  mnemonic,
  alphanumeric,
);
console.assert(
  gwAfter.hash === gw.hash && gwAfter.sig_main === gw.sig_main && gwAfter.sig_derived === gw.sig_derived,
  'Platarium signature changed',
);

let invalidThrew = false;
try {
  otherChainSeed('abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon');
} catch (err) {
  invalidThrew = String(err.message).includes('Invalid BIP39');
}
console.assert(invalidThrew, 'invalid phrase must throw');
console.assert(otherChainSeed.length === 1, 'seed helper takes only the phrase');
const seed = otherChainSeed(abandon);
console.assert(seed.length === 64, 'seed length');
console.assert(
  bytesToHex(seed) !== bytesToHex(Uint8Array.from(mnemonicToSeedSync(abandon, alphanumeric))),
  'alphanumeric leaked into the other-network seed',
);
let negativeThrew = false;
try {
  deriveEthereumAccount(abandon, -1);
} catch {
  negativeThrew = true;
}
console.assert(negativeThrew, 'negative index must throw');
const eth1 = deriveEthereumAccount(abandon, 1);
console.assert(eth1.path === "m/44'/60'/0'/0/1", eth1.path);
console.assert(bytesToHex(eth1.privateKey) !== bytesToHex(abandonEth.privateKey), 'index 1 key');
console.assert(
  bytesToHex(slipChild.chainCode) !== bytesToHex(slipMaster.chainCode),
  'child chain code',
);
let unhardenedThrew = false;
try {
  slip10Ed25519(slipSeed, [-1]);
} catch (err) {
  unhardenedThrew = String(err.message).includes('hardened');
}
console.assert(unhardenedThrew, 'non-hardened index must throw');
const ton1 = deriveTonMultichainKey(abandon, 1);
console.assert(ton1.path === "m/44'/607'/1'", ton1.path);
console.assert(bytesToHex(ton1.publicKey) !== bytesToHex(tonFromWords.publicKey), 'ton index 1');
let nativeMessage = '';
try {
  deriveNativeTonKey('', 0);
} catch (err) {
  nativeMessage = String(err.message);
}
console.assert(nativeMessage.includes('not a TON'), nativeMessage);
console.assert(walletIdV5R1(TON_TESTNET_GLOBAL_ID) === TON_V5R1_TESTNET_WALLET_ID, 'testnet wallet id');
console.assert(walletIdV5R1(TON_MAINNET_GLOBAL_ID) === TON_V5R1_MAINNET_WALLET_ID, 'mainnet wallet id');
const tonAddr = tonTestnetAddress(tonFromWords.publicKey);
const tonAddrAgain = tonTestnetAddress(tonFromWords.publicKey);
const tonAddrOther = tonTestnetAddress(ton1.publicKey);
console.assert(tonAddr.walletId === TON_V5R1_TESTNET_WALLET_ID, 'address wallet id');
console.assert(tonAddr.workchain === 0, 'workchain');
console.assert(tonAddr.codeHash === TON_V5R1_CODE_HASH, tonAddr.codeHash);
console.assert(tonAddr.bounceable === tonAddrAgain.bounceable, 'stable address');
console.assert(tonAddr.hash.length === 64, 'hash');
console.assert(tonAddr.bounceable !== tonAddr.nonBounceable, 'bounce forms differ');
console.assert(tonAddr.hash === tonAddrAgain.hash, 'same hash');
console.assert(tonAddr.hash !== tonAddrOther.hash, 'different key, different address');

const fixtureEth = deriveEthereumAccount(mnemonic, 0);
const fixtureTon = deriveTonMultichainKey(mnemonic, 0);
const fixtureAddr = tonTestnetAddress(fixtureTon.publicKey);
console.assert(fixtureEth.address === '0x5c2d53ed41E29ec5d3424462f7EA4e3f58247B68', fixtureEth.address);
console.assert(fixtureAddr.hash.length === 64, 'fixture hash');
console.assert(fixtureAddr.bounceable !== fixtureAddr.nonBounceable, 'fixture bounce forms');

const trustFromWords = tonTrustAddress(tonFromWords.publicKey);
const trustFromFixture = tonTrustAddress(fixtureTon.publicKey);
const trustWithAlpha = tonTrustAddress(deriveTonMultichainKey(mnemonic, 0).publicKey);
console.assert(trustFromWords.walletId === TON_V4R2_WALLET_ID, 'trust wallet id');
console.assert(trustWithAlpha.nonBounceable === trustFromFixture.nonBounceable, 'alphanumeric ignored');
console.assert(publicNetworkAccounts(mnemonic, 0).ton === trustFromFixture.nonBounceable, 'restored gram address');
console.assert(trustFromWords.hash !== tonAddr.hash, 'trust contract differs from v5 testnet');

const tonPhrase =
  'hospital stove relief fringe tongue always charge angry urge sentence again match nerve inquiry senior coconut label tumble carry category beauty bean road solution';
const tonKey = deriveNativeTonKey(tonPhrase, 0);
console.assert(tonKey.path === 'native/24', tonKey.path);
console.assert(
  bytesToHex(tonKey.privateKey) ===
    '9d659a6c2234db7f6e4f977e6e8653b9f5946d557163f31034011375d8f3f97d',
  'ton seed',
);
console.assert(
  bytesToHex(tonKey.publicKey) ===
    'f6c450a16bb1c514e22f1977e390a3025599aa1e7b00068a6aacf2119484c1bd',
  'ton pub',
);
console.assert(
  tonTrustAddress(deriveNativeTonKey(tonPhrase, 0).publicKey).nonBounceable ===
    tonTrustAddress(tonKey.publicKey).nonBounceable,
  'native phrase uses the TON key',
);
const tonAccount = deriveNativeTonKey(tonPhrase, 1);
console.assert(tonAccount.path === "m/44'/607'/1'", tonAccount.path);
console.assert(bytesToHex(tonAccount.publicKey) !== bytesToHex(tonKey.publicKey), 'ton account 1');

const pair15 = generateMnemonicPair(15);
const words15 = pair15.mnemonic.trim().split(/\s+/);
console.assert(words15.length === 15, `expected 15 words, got ${words15.length}`);
console.assert(validateMnemonicPhrase(pair15.mnemonic), '15-word phrase must stay BIP39');
console.assert(!isNativeTonMnemonic(pair15.mnemonic), 'Platarium words stay a BIP39 phrase');
const gram15 = gramPhraseFromPlatarium(pair15.mnemonic);
console.assert(gram15.split(/\s+/).length === 24, 'GRAM phrase is 24 words');
console.assert(isNativeTonMnemonic(gram15), 'derived GRAM phrase is a TON mnemonic');
const native15 = deriveNativeTonKey(gram15, 0);
console.assert(native15.path === 'native/24', native15.path);
console.assert(
  bytesToHex(deriveTonMultichainKey(pair15.mnemonic, 0).privateKey) === bytesToHex(native15.privateKey),
  '15 words derive the TON key of the GRAM phrase',
);
console.assert(
  publicNetworkAccounts(pair15.mnemonic, 0).ton === tonTrustAddress(native15.publicKey).nonBounceable,
  '15-word GRAM address',
);

console.log('platarium-crypto tests: OK');
