const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const {addContribution, addReview, getContributions} = require('../../common/models/challengeContributionModel');

describe('Challenge contributions', () => {
  const model = mongoose.model('ChallengeContribution');
  const collection = model.collection;
  const originalFind = model.find;
  const originalFindOne = model.findOne;
  const originalFindOneAndUpdate = collection.findOneAndUpdate;
  const originalSave = model.prototype.save;
  const entries = [{_id: 'entry-1'}, {_id: 'entry-2'}];
  let filter;

  beforeEach(() => {
    model.find = async query => {
      filter = query;
      return entries;
    };
  });

  afterEach(() => {
    model.find = originalFind;
    model.findOne = originalFindOne;
    collection.findOneAndUpdate = originalFindOneAndUpdate;
    model.prototype.save = originalSave;
  });

  it('adds text and picture contributions to the team record', async () => {
    const record = new model({_id: 'entry-1', gameId: 'game-1', challengeId: 'challenge-1', teamId: 'team-1'});
    model.findOne = async () => record;
    model.prototype.save = async function () {
      return this;
    };

    await addContribution('game-1', 'challenge-1', 'team-1', {text: 'Submitted text'});
    await addContribution('game-1', 'challenge-1', 'team-1', {picBucketId: 'picture-1'});

    assert.equal(record.contributions.length, 2);
    assert.equal(record.contributions[0].text, 'Submitted text');
    assert.equal(record.contributions[1].picBucketId, 'picture-1');
    assert.ok(record.contributions.every(contribution => contribution.timestamp instanceof Date));
    assert.ok(record.contributions.every(contribution => contribution._id));
  });

  it('sets one review atomically when contributions exist', async () => {
    let update;
    collection.findOneAndUpdate = async (...args) => { update = args; return null; };

    assert.equal(await addReview('game-1', 'challenge-1', 'team-1', {accomplished: true, reward: 1000}), null);
    assert.deepEqual(update[0], {gameId: 'game-1', challengeId: 'challenge-1', teamId: 'team-1', 'contributions.0': {$exists: true}, review: null});
    assert.equal(Array.isArray(update[1]), false);
    assert.equal(update[1].$set.review.accomplished, true);
    assert.equal(update[1].$set.review.reward, 1000);
    assert.ok(update[1].$set.review.timestamp instanceof Date);
    assert.ok(update[1].$set.review._id instanceof mongoose.Types.ObjectId);
  });

  for (const [challengeId, teamId, expected] of [
    [null, null, {gameId: 'game-1'}],
    ['challenge-1', null, {gameId: 'game-1', challengeId: 'challenge-1'}],
    [null, 'team-1', {gameId: 'game-1', teamId: 'team-1'}],
    ['challenge-1', 'team-1', {gameId: 'game-1', challengeId: 'challenge-1', teamId: 'team-1'}]
  ]) {
    it(`filters by challenge ${challengeId} and team ${teamId}`, async () => {
      assert.equal(await getContributions('game-1', challengeId, teamId), entries);
      assert.deepEqual(filter, expected);
    });
  }

  it('rejects a missing game ID', async () => {
    await assert.rejects(getContributions(), /gameId/);
  });
});