const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const {getContributions} = require('../../common/models/challengeContributionModel');

describe('Challenge contributions', () => {
  const model = mongoose.model('ChallengeContribution');
  const originalFind = model.find;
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