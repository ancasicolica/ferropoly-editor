/**
 * The challenge object
 * Christian Kuster, CH-8342 Wernetshausen, christian@kusti.ch
 * Created: 20.11.2026
 **/

import lodash from 'lodash';
import {DateTime} from 'luxon';
import {ChallengeContribution} from './ChallengeContribution.js';

const {get} = lodash;

class Challenge {
  constructor(challenge = {}) {
    this._id           = get(challenge, '_id', null);
    this.gameId        = get(challenge, 'gameId', '');
    this.title         = get(challenge, 'title', '');
    this.description   = get(challenge, 'description', '');
    this.revision      = get(challenge, 'revision', 0);
    this.schedule      = {
      start: get(challenge, 'schedule.start', null),
      end:   get(challenge, 'schedule.end', null),
    };
    this.proof         = {
      picture: get(challenge, 'proof.picture', true),
      video:   get(challenge, 'proof.video', false),
      call:    get(challenge, 'proof.call', false),
      text:    get(challenge, 'proof.text', false),
    };
    this.reward        = {
      min: get(challenge, 'reward.min', 20000),
      max: get(challenge, 'reward.max', 20000),
    };
    this.contributions = get(challenge, 'contributions', []).map(contribution =>
      contribution instanceof ChallengeContribution ? contribution : new ChallengeContribution(contribution));
    this.createdAt     = get(challenge, 'createdAt', null);
    this.updatedAt     = get(challenge, 'updatedAt', null);
  }

  addContribution(contribution) {
    const item = contribution instanceof ChallengeContribution ? contribution : new ChallengeContribution(contribution);
    this.contributions.push(item);
    return item;
  }

  /**
   * A challenge is either active if we're in the current time frame of the challenge
   * OR if there are any contributions of teams which have to be reviewed
   * @return {boolean}
   */
  isActive() {
    let active = false;

    if (this.schedule?.start != null && this.schedule?.end != null) {
      const now = Date.now();
      active = new Date(this.schedule.start).getTime() <= now && now <= new Date(this.schedule.end).getTime();
    }

    if (this.contributions && this.contributions.length > 0) {
      this.contributions.forEach(c => {
        if (c.reviewRequired()) {
          active = true;
        }
      })
    }
    return active;
  }
}

/**
 * Creates a new challenge
 * @param gameId
 * @param options
 * @return {Challenge|void}
 */
const createNewChallenge = function (gameId, options = {}) {
  if (!gameId) {
    return console.error('createNewChallenge expects a gameId');
  }
  return new Challenge({
    gameId,
    createdAt: DateTime.now().toJSDate(),
    updatedAt: DateTime.now().toJSDate(),
    title:     options.title || ''
  })
}

export {Challenge, createNewChallenge};
