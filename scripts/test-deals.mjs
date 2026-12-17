import assert from 'node:assert/strict';
import { tallyCasts, disputeActions, bondStatus } from '../src/popup/deals.js';

const A = 'Px' + 'a'.repeat(66);
const B = 'Px' + 'b'.repeat(66);
const V = 'Px' + 'c'.repeat(66);
const cast = (verdict) => ({ verdict });
const base = {
  signedVerdicts: true, status: 'Locked', creator: A, beneficiary: B,
  complained: false, appealed: false, panelNoResult: false, secondSeated: false,
  active: false, casts: [], deadline: 1000, serverTime: 500,
};
const keys = (p, who = A) => disputeActions(p, who).map((a) => a.outcome);

// tally: three matching votes decide, a 2-2 split does not
assert.equal(tallyCasts([cast('fulfilled'), cast('fulfilled'), cast('fulfilled')]).winner, 'fulfilled');
assert.equal(tallyCasts([cast('not-fulfilled'), cast('not-fulfilled'), cast('not-fulfilled'), cast('fulfilled')]).winner, 'not-fulfilled');
assert.equal(tallyCasts([cast('fulfilled'), cast('fulfilled'), cast('not-fulfilled'), cast('not-fulfilled')]).winner, '');
assert.equal(tallyCasts(undefined).winner, '');

// a fresh locked deal: only a complaint, and it carries the terms
assert.deepEqual(keys(base), ['complaint']);
assert.equal(disputeActions(base, A)[0].terms, true);
// strangers and volunteers get nothing; legacy and closed deals get nothing
assert.deepEqual(keys(base, V), []);
assert.deepEqual(keys({ ...base, signedVerdicts: false }), []);
assert.deepEqual(keys({ ...base, status: 'Settled' }), []);

// voting open: nothing to press; three matching votes: record the verdict
const voting = { ...base, complained: true, active: true, casts: [cast('fulfilled')] };
assert.deepEqual(keys(voting), []);
const decided = { ...voting, casts: [cast('fulfilled'), cast('fulfilled'), cast('fulfilled')] };
assert.deepEqual(keys(decided), ['dispute-fulfilled']);
assert.deepEqual(keys({ ...voting, casts: Array(3).fill(cast('not-fulfilled')) }), ['dispute-not-fulfilled']);
// window over, no verdict: report the silent panel
assert.deepEqual(keys({ ...voting, serverTime: 1500 }), ['panel-no-result']);
// a verdict in hand beats a late "silent" report
assert.deepEqual(keys({ ...decided, serverTime: 1500 }), ['dispute-fulfilled']);

// silent panel: draw a second one, then give up
const silent = { ...base, complained: true, panelNoResult: true };
assert.deepEqual(keys(silent), ['seat-second-panel']);
assert.deepEqual(keys({ ...silent, secondSeated: true }), ['dispute-unresolved']);

// pending verdict: appeal only until the appeal window closes
const pending = { ...base, complained: true, pendingOutcome: 'dispute-fulfilled', pendingDeadline: 900 };
assert.deepEqual(keys(pending), ['appeal']);
assert.equal(disputeActions(pending, A)[0].premium, true);
assert.deepEqual(keys({ ...pending, serverTime: 901 }), []);

// appeal: record the appeal verdict once three agree
const appeal = { ...base, complained: true, appealed: true, active: true, casts: Array(3).fill(cast('not-fulfilled')) };
assert.deepEqual(keys(appeal), ['appeal-not-fulfilled']);
assert.deepEqual(keys({ ...appeal, casts: [cast('fulfilled')] }), []);

// bond status: none, maturing, active, cut
const roster = {
  terms: { bondUplp: 100_000_000 },
  bonds: [
    { address: A, amount: 100_000_000, seats: true },
    { address: B, amount: 100_000_000, seats: false, seatsAt: 999 },
    { address: V, amount: 40_000_000, seats: false, seatsAt: 0 },
  ],
};
assert.equal(bondStatus(roster, A).state, 'active');
assert.equal(bondStatus(roster, B).state, 'maturing');
assert.equal(bondStatus(roster, V).state, 'cut');
assert.equal(bondStatus(roster, 'Px' + 'd'.repeat(66)).state, 'none');
assert.equal(bondStatus(roster, 'Px' + 'd'.repeat(66)).terms.bondUplp, 100_000_000);

console.log('deals ok');
