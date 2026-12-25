/**
 * The store for the challenges
 * Christian Kuster, CH-8342 Wernetshausen, christian@kusti.ch
 * Created: 20.11.2026
 **/

import {defineStore} from 'pinia'
import {computed, ref} from 'vue'
import axios from 'axios';
import {Challenge, createNewChallenge} from '../lib/Challenge.js';
import {ChallengeContribution} from '../lib/ChallengeContribution.js';
import {onGameDate, defaultChallengeStart, challengeEndForDuration} from '../lib/challengeSchedule.js';
import {getAuthToken} from '../adapters/authToken.js';
import {createChallengeTracker} from '../lib/challengeChanges.js';

export const useChallengesStore = defineStore('Challenges', () => {
  const gameId           = ref('')
  const gameDate         = ref(null);
  const gameStart        = ref(null);
  const gameEnd          = ref(null);
  const challenges       = ref([]);
  const currentChallenge = ref(null);
  let challengeTracker   = createChallengeTracker();

  /**
   * Returns true when a challenge is active
   * @type {ComputedRef<boolean>}
   */
  const challengeActive = computed(() => {
    const now = Date.now();
    return challenges.value.some(c =>
      new Date(c.schedule.start).getTime() <= now &&
      now <= new Date(c.schedule.end).getTime()
    );
  });

  /**
   * Returns the number of contributions that still require a review.
   * @return {ComputedRef<number>}
   */
  const reviewsRequired = computed(() => challenges.value.reduce((count, challenge) => count +
    (challenge.contributions || []).filter(contribution => contribution.reviewRequired()).length, 0));


  /**
   * Fetches the data from the server
   * @param _gameId
   * @return {Promise<void>}
   */
  async function fetchData(_gameId) {
    gameId.value               = _gameId;
    gameDate.value             = null;
    gameStart.value            = null;
    gameEnd.value              = null;
    challenges.value           = [];
    currentChallenge.value     = null;
    challengeTracker           = createChallengeTracker();
    const [resp, gameplayResp] = await Promise.all([
      axios.get(`/challenges/all/${_gameId}`),
      axios.get(`/gameplay/info/${_gameId}`)
    ]);
    gameDate.value             = new Date(gameplayResp.data.scheduling.gameDate);
    gameStart.value            = gameplayResp.data.scheduling.gameStart;
    gameEnd.value              = gameplayResp.data.scheduling.gameEnd;
    if (Number.isNaN(gameDate.value.getTime())) {
      gameDate.value = null;
      throw new Error('Der Spieltag ist ungültig.');
    }
    challenges.value = resp.data.map(challenge => new Challenge({
      ...challenge,
      schedule: {
        start: onGameDate(gameDate.value, challenge.schedule?.start),
        end:   onGameDate(gameDate.value, challenge.schedule?.end)
      }
    }));
    challenges.value.forEach(challenge => challengeTracker.markSaved(challenge));
    currentChallenge.value = null;
    console.log('challenges read', challenges.value);
  }

  /**
   * Fetches the current challenges only
   * @param _gameId
   * @return {Promise<void>}
   */
  async function fetchCurrentChallenges(_gameId = null) {
    gameId.value       = gameId.value || _gameId;
    const resp         = await axios.get(`/challenges/current/${gameId.value}`);
    const incomingById = new Map(resp.data.map(challenge => [challenge._id, challenge]));
    for (let index = challenges.value.length - 1; index >= 0; index--) {
      const challenge = challenges.value[index];
      if (incomingById.has(challenge._id)) {
        const incoming = incomingById.get(challenge._id);
        Object.assign(challenge, incoming);
        if (incoming.contributions) {
          challenge.contributions = new Challenge(incoming).contributions;
        }
        incomingById.delete(challenge._id);
      } else {
        challenges.value.splice(index, 1);
      }
    }
    challenges.value.push(...Array.from(incomingById.values(), challenge => new Challenge(challenge)));
    if (currentChallenge.value && !challenges.value.includes(currentChallenge.value)) {
      currentChallenge.value = challenges.value[0] ?? null;
    }
  }

  /**
   * Loads contributions for this game's challenges and updates matching challenges in the store.
   * @param {{challengeId?: string|null, teamId?: string|null}} [filters] Optional challenge and team filters.
   * @returns {Promise<ChallengeContribution[]>} The matching contributions as model instances.
   */
  async function loadContributions({challengeId = null, teamId = null} = {}) {
    if (!gameId.value) {
      return [];
    }

    const url = [`/challengeContribute/${encodeURIComponent(gameId.value)}`];
    if (challengeId) {
      url.push(encodeURIComponent(challengeId));
    } else if (teamId) {
      url.push('team');
    }
    if (teamId) {
      url.push(encodeURIComponent(teamId));
    }

    const response = await axios.get(url.join('/'));
    const contributions = response.data.map(item => new ChallengeContribution(item));
    const challengesToUpdate = challengeId
      ? challenges.value.filter(challenge => challenge._id === challengeId)
      : challenges.value;

    challengesToUpdate.forEach(challenge => {
      const challengeContributions = contributions.filter(contribution => contribution.challengeId === challenge._id);
      if (teamId) {
        challenge.contributions = [
          ...(challenge.contributions || []).filter(contribution => contribution.teamId !== teamId),
          ...challengeContributions
        ];
        challenge.teamContributionsLoaded = true;
      } else {
        challenge.contributions = challengeContributions;
      }
    });

    return contributions;
  }

  /**
   * Removes expired challenges
   */
  function cleanChallenges() {
    const now = Date.now();
    challenges.value = challenges.value.filter(item => {
      const end = item.schedule?.end;
      if (end == null) {
        return true;
      }
      const endTime = new Date(end).getTime();
      return !Number.isFinite(endTime) || endTime >= now;
    });
    if (currentChallenge.value && !challenges.value.includes(currentChallenge.value)) {
      currentChallenge.value = challenges.value[0] ?? null;
    }
  }

  /**
   * Adds a challenge and removes expired challenges
   * @param {Challenge|Object} challenge
   */
  function addChallenge(challenge) {
    const newChallenge = challenge instanceof Challenge ? challenge : new Challenge(challenge);
    challenges.value = [...challenges.value, newChallenge];
    cleanChallenges();
  }

  /**
   * Adds a new challenge
   */
  function addNewChallenge() {
    const challenge          = createNewChallenge(gameId.value, {title: `Challenge ${challenges.value.length + 1}`});
    challenge.reward.max     = challenge.reward.min;
    challenge.schedule.start = defaultChallengeStart(gameDate.value);
    challenge.schedule.end   = challengeEndForDuration(gameDate.value, challenge.schedule.start, 60,
      gameStart.value, gameEnd.value);
    challenges.value.push(challenge);
    currentChallenge.value = challenge;
  }

  function isChallengeUnsaved(challenge) {
    return challengeTracker.isUnsaved(challenge);
  }


  /**
   * Saves the current challenge
   * @return {Promise<*|Challenge>}
   */
  async function saveCurrentChallenge() {
    const challenge = currentChallenge.value;
    if (!challenge) {
      return;
    }
    const authToken = await getAuthToken();
    console.log('Saving challenge', gameId.value);
    const resp = await axios.post(`/challenges/${gameId.value}`, {authToken, challenge});
    Object.assign(challenge, resp.data);
    if (resp.data.contributions) {
      challenge.contributions = new Challenge(resp.data).contributions;
    }
    challengeTracker.markSaved(challenge);
    return challenge;
  }

  async function deleteCurrentChallenge() {
    const challenge = currentChallenge.value;
    if (!challenge) {
      return;
    }
    if (challenge._id) {
      const authToken = await getAuthToken();
      await axios.delete(`/challenges/${gameId.value}/${challenge._id}`, {data: {authToken}});
    }
    const index = challenges.value.indexOf(challenge);
    if (index !== -1) {
      challenges.value.splice(index, 1);
      if (currentChallenge.value === challenge) {
        currentChallenge.value = challenges.value[index] ?? challenges.value[index - 1] ?? null;
      }
    }
  }

  return {
    gameId,
    gameDate,
    gameStart,
    gameEnd,
    challenges,
    challengeActive,
    fetchData,
    fetchCurrentChallenges,
    loadContributions,
    addChallenge,
    cleanChallenges,
    currentChallenge,
    addNewChallenge,
    saveCurrentChallenge,
    deleteCurrentChallenge,
    isChallengeUnsaved,
    reviewsRequired
  }
})
