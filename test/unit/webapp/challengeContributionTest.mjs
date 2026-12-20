import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Challenge} from '../../../webapp-v4/common/lib/Challenge.js';
import {ChallengeContribution} from '../../../webapp-v4/common/lib/ChallengeContribution.js';

test('ChallengeContribution übernimmt die Modellfelder und Standardwerte', () => {
  const data = {
    _id: 'contribution-1', gameId: 'game-1', teamId: 'team-1', challengeId: 'challenge-1',
    contributions: [{_id: 'entry-1', timestamp: '2026-12-20', text: 'Text', picBucketId: 'pic-1'}],
    review: [{_id: 'review-1', timestamp: '2026-12-20', accomplished: false, reward: 0, comment: 'Kommentar'}],
    createdAt: '2026-12-20', updatedAt: '2026-12-21'
  };
  const contribution = new ChallengeContribution(data);
  assert.deepEqual({...contribution}, data);
  assert.notStrictEqual(contribution.contributions, data.contributions);
  assert.notStrictEqual(contribution.review, data.review);
  const empty = new ChallengeContribution();
  assert.deepEqual(empty.contributions, []);
  assert.equal(empty.review, null);
  assert.equal(empty._id, null);
});

test('Challenge lädt und ergänzt ChallengeContribution-Instanzen', () => {
  const existing = new ChallengeContribution({teamId: 'team-1'});
  const challenge = new Challenge({contributions: [existing, {teamId: 'team-2'}]});
  assert.strictEqual(challenge.contributions[0], existing);
  assert.ok(challenge.contributions[1] instanceof ChallengeContribution);
  const added = challenge.addContribution({teamId: 'team-3'});
  assert.ok(added instanceof ChallengeContribution);
  assert.strictEqual(challenge.contributions[2], added);
  assert.strictEqual(challenge.addContribution(existing), existing);
  assert.deepEqual(new Challenge().contributions, []);
});