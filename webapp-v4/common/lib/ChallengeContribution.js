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
    const review       = get(contribution, 'review', null);
    this.review        = review === null ? null : review.map(entry => ({...entry}));
    this.createdAt     = get(contribution, 'createdAt', null);
    this.updatedAt     = get(contribution, 'updatedAt', null);
  }
}

export {ChallengeContribution};