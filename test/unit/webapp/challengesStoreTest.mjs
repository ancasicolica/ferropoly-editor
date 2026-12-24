import assert from 'node:assert/strict';
import {test} from 'node:test';
import axios from 'axios';
import {createPinia, setActivePinia} from 'pinia';
import {Challenge, createNewChallenge} from '../../../webapp-v4/common/lib/Challenge.js';
import {ChallengeContribution} from '../../../webapp-v4/common/lib/ChallengeContribution.js';
import {useChallengesStore} from '../../../webapp-v4/common/store/challengesStore.js';

const data = {
  _id: 'challenge-1', gameId: 'game-1', title: 'Challenge', description: 'Beschreibung', revision: 3,
  schedule: {start: '2026-11-20T10:00:00.000Z', end: '2026-11-20T11:00:00.000Z'},
  proof: {picture: false, video: true, call: true, text: true}, reward: {min: 2000, max: 5000},
  createdAt: '2026-11-19T10:00:00.000Z', updatedAt: '2026-11-19T11:00:00.000Z'
};

test('Challenge übernimmt die Modellfelder und deren Standardwerte', () => {
  assert.deepEqual({...new Challenge(data)}, {...data, contributions: []});
  const challenge = createNewChallenge('game-1');
  assert.ok(challenge instanceof Challenge);
  assert.equal(challenge.revision, 0);
  assert.deepEqual(challenge.proof, {picture: true, video: false, call: false, text: false});
  assert.equal(new Challenge({proof: {picture: false}}).proof.video, false);
  assert.deepEqual(challenge.reward, {min: 1000, max: 10000});
});

test('neue Challenges verwenden standardmässig einen fixen Betrag', () => {
  setActivePinia(createPinia());
  const store = useChallengesStore();
  store.gameId = 'game-1';
  store.gameDate = new Date('2026-11-20T00:00:00.000Z');
  store.gameStart = '08:00';
  store.gameEnd = '18:00';

  store.addNewChallenge();

  assert.equal(store.currentChallenge.reward.min, store.currentChallenge.reward.max);
});

test('Store speichert einen Video-Nachweis und übernimmt die Serverantwort', async () => {
  const originalGet = axios.get;
  const originalPost = axios.post;
  try {
    axios.get = async () => ({data: {authToken: 'token'}});
    axios.post = async (url, body) => {
      assert.equal(body.challenge.proof.video, true);
      assert.equal(body.challenge.proof.picture, false);
      return {data: {...body.challenge, _id: 'challenge-video'}};
    };
    setActivePinia(createPinia());
    const store = useChallengesStore();
    store.gameId = 'game-1';
    store.currentChallenge = new Challenge({gameId: 'game-1', proof: {picture: false, video: true}});
    await store.saveCurrentChallenge();
    assert.equal(store.currentChallenge.proof.video, true);
    assert.equal(store.currentChallenge._id, 'challenge-video');
  } finally {
    axios.get = originalGet;
    axios.post = originalPost;
  }
});

test('Store verwendet Challenge-Instanzen beim Laden, Aktualisieren, Anlegen und Speichern', async () => {
  const originalGet = axios.get;
  const originalPost = axios.post;
  let current = [];
  try {
    axios.get = async url => {
      if (url.startsWith('/challenges/all/')) return {data: [data]};
      if (url.startsWith('/gameplay/info/')) return {data: {scheduling: {
        gameDate: '2026-11-20', gameStart: '08:00', gameEnd: '18:00'
      }}};
      if (url.startsWith('/challenges/current/')) return {data: current};
      if (url === '/authtoken') return {data: {authToken: 'token'}};
      throw new Error(`Unexpected URL: ${url}`);
    };
    axios.post = async (url, body) => ({data: {...body.challenge, _id: 'challenge-3', revision: 1}});
    setActivePinia(createPinia());
    const store = useChallengesStore();
    await store.fetchData('game-1');
    const loaded = store.challenges[0];
    assert.ok(loaded instanceof Challenge);
    assert.equal(loaded.revision, 3);
    assert.ok(loaded.schedule.start instanceof Date);
    assert.equal(store.isChallengeUnsaved(loaded), false);

    current = [{...data, title: 'Aktualisiert', revision: 4, contributions: [{teamId: 'team-1'}]}, {...data, _id: 'challenge-2'}];
    await store.fetchCurrentChallenges();
    assert.strictEqual(store.challenges[0], loaded);
    assert.strictEqual(store.currentChallenge, loaded);
    assert.equal(loaded.revision, 4);
    assert.equal(loaded.title, 'Aktualisiert');
    assert.ok(loaded.contributions[0] instanceof ChallengeContribution);
    assert.ok(store.challenges[1] instanceof Challenge);

    store.addNewChallenge();
    const added = store.currentChallenge;
    assert.ok(added instanceof Challenge);
    assert.ok(store.challenges.includes(added));
    added.addContribution({teamId: 'team-2'});
    await store.saveCurrentChallenge();
    assert.strictEqual(store.currentChallenge, added);
    assert.ok(added instanceof Challenge);
    assert.equal(added.revision, 1);
    assert.ok(added.contributions[0] instanceof ChallengeContribution);
    assert.equal(store.isChallengeUnsaved(added), false);

    current = [];
    await store.fetchCurrentChallenges();
    assert.equal(store.challenges.length, 0);
    assert.equal(store.currentChallenge, null);
  } finally {
    axios.get = originalGet;
    axios.post = originalPost;
  }
});