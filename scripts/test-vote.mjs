import assert from 'node:assert/strict';
import { sha256 } from '@noble/hashes/sha2.js';
import {
  dealVoteMessage,
  deriveKeyPair,
  hashCanonicalPayload,
  signDealVote,
  verifySignature,
} from '../src/crypto/platarium-crypto.js';

const mnemonic =
  'vintage about season rally essence answer music twice ridge among space awkward skate load invest deliver news skull case desk seminar quality blue raise';
const alphanumeric = 'LZ9T6Z8Z3QIN';
const vote = { escrowId: 'deal-1', stage: 'first', termsHash: 'ab'.repeat(32), verdict: 'fulfilled' };

const out = signDealVote(vote, mnemonic, alphanumeric, 0);
const keys = deriveKeyPair(mnemonic, alphanumeric, 0);
assert.equal(out.volunteer, keys.publicKey);
assert.equal(out.signature.length, 128);
assert.equal(out.write, `vote:first:${keys.publicKey}:fulfilled:${out.signature}`);
assert.ok(verifySignature(dealVoteMessage(vote), out.signature, keys.publicKey.slice(2)));
// The signature does not carry over to another verdict, stage or deal.
for (const other of [{ verdict: 'not-fulfilled' }, { stage: 'second' }, { escrowId: 'deal-2' }]) {
  assert.ok(!verifySignature(dealVoteMessage({ ...vote, ...other }), out.signature, keys.publicKey.slice(2)));
}
assert.throws(() => signDealVote({ ...vote, verdict: 'maybe' }, mnemonic, alphanumeric));
assert.throws(() => signDealVote({ ...vote, stage: 'third' }, mnemonic, alphanumeric));

// What Core must see: the exact bytes that were hashed.
const hex = (b) => Buffer.from(b).toString('hex');
console.log(
  JSON.stringify({
    volunteer: out.volunteer,
    signature: out.signature,
    digest: hex(hashCanonicalPayload(dealVoteMessage(vote))),
    text: `PlatariumSignature:${JSON.stringify(dealVoteMessage(vote))}`,
    check: hex(sha256(new TextEncoder().encode('x'))).slice(0, 4),
  }),
);
console.log('vote signing ok');
