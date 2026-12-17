import { Address } from '@ton/core';
import {
  GRAM_JETTON_FEE,
  chainExplorer,
  checksumAddress,
  describeRecipient,
  gramAccount,
} from '../src/popup/send-guard.js';

const hash = Buffer.from('79b93edd38c5436540bb12b64a29cd140478f33468a9d84201b4c9bcacbc8650', 'hex');
const account = new Address(0, hash);
const bounceable = account.toString({ bounceable: true, testOnly: true });
const plain = account.toString({ bounceable: false, testOnly: true });
const mainnet = account.toString({ bounceable: false, testOnly: false });

if (gramAccount(bounceable) !== hash.toString('hex')) throw new Error('bounceable hash');
if (gramAccount(plain) !== hash.toString('hex')) throw new Error('plain hash');
if (gramAccount(`0:${hash.toString('hex')}`) !== hash.toString('hex')) throw new Error('raw hash');
if (gramAccount(`${bounceable.slice(0, -2)}aa`)) throw new Error('bad crc was accepted');

const known = describeRecipient({ chain: 'gram', address: plain, previous: [bounceable] });
if (!known.ok || known.key !== 'send.addressKnown') throw new Error(known.key);
const fresh = describeRecipient({ chain: 'gram', address: plain, previous: [] });
if (fresh.key !== 'send.addressTestnet') throw new Error(fresh.key);
const flagged = describeRecipient({ chain: 'gram', address: mainnet });
if (flagged.key !== 'send.addressNew') throw new Error(flagged.key);
const bounce = describeRecipient({ chain: 'gram', address: bounceable });
if (bounce.key !== 'send.addressBounce') throw new Error(bounce.key);
if (describeRecipient({ chain: 'gram', address: 'not-an-address' }).ok) throw new Error('short gram accepted');

const eip55 = '0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed';
if (checksumAddress(eip55) !== eip55) throw new Error(checksumAddress(eip55));
const lower = describeRecipient({ chain: 'eth', address: eip55.toLowerCase() });
if (!lower.ok || lower.key !== 'send.addressNew') throw new Error(lower.key);
const broken = `${eip55.slice(0, 4)}a${eip55.slice(5)}`;
if (describeRecipient({ chain: 'eth', address: broken }).key !== 'send.addressChecksum') throw new Error('checksum');
if (describeRecipient({ chain: 'eth', address: `0x${'0'.repeat(40)}` }).key !== 'send.addressZero') throw new Error('zero');
const own = describeRecipient({ chain: 'eth', address: eip55, own: [eip55.toLowerCase()] });
if (own.key !== 'send.addressOwn') throw new Error(own.key);

const px = `Px${'ab'.repeat(33)}`;
if (describeRecipient({ chain: 'plp', address: px }).key !== 'send.addressNew') throw new Error('plp');
if (describeRecipient({ chain: 'plp', address: 'Px123' }).ok) throw new Error('short plp');

const ethUrl = chainExplorer('eth', `0x${'ab'.repeat(32)}`);
if (ethUrl !== `https://eth-sepolia.blockscout.com/tx/0x${'ab'.repeat(32)}`) throw new Error(ethUrl);
if (chainExplorer('eth', '0xabc')) throw new Error('short hash linked');
if (chainExplorer('gram', hash.toString('hex')) !== `https://testnet.tonviewer.com/transaction/${hash.toString('hex')}`) {
  throw new Error('gram explorer');
}
if (chainExplorer('plp', 'abc')) throw new Error('platarium explorer invented');
if (GRAM_JETTON_FEE !== '0.05 GRAM') throw new Error('jetton gas');

console.log('address checks ok');
