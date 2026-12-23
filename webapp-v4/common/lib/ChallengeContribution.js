/**
 * The contributions of a team to a challenge
 **/

import lodash from 'lodash';

const {get} = lodash;

class ChallengeContribution {
  constructor(contribution = {}) {
    this._id           = get(contribution, '_id', null);
    this.gameId        = get(contribution, 'gameId', '');
    this.teamId        = get(contribution, 'teamId', '');
    this.challengeId   = get(contribution, 'challengeId', '');
    this.contributions = get(contribution, 'contributions', []).map(entry => ({...entry}));
    this.previouslyRejected = get(contribution, 'previouslyRejected', false);
    const review       = get(contribution, 'review', null);
    this.review        = review === null ? null : {...review};
    this.createdAt     = get(contribution, 'createdAt', null);
    this.updatedAt     = get(contribution, 'updatedAt', null);
  }

  /**
   * Returns true if the challenge contribution needs a review from the game hosts
   * @return {boolean}
   */
  reviewRequired() {
    if (!this.contributions || this.contributions.length < 1) {
      return false;
    }
    // We have contributions. Check if they're reviewed
    return this.review === null;
  }
}

export {ChallengeContribution};
