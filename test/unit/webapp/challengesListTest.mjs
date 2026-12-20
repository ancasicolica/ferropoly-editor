import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {compileScript, parse} from '@vue/compiler-sfc';
import {computed, ref, watch} from 'vue';

const filename = new URL('../../../webapp-v4/common/components/challenges/challengesList.vue', import.meta.url);
const {descriptor} = parse(readFileSync(filename, 'utf8'));
const script = compileScript(descriptor, {id: 'challenges-list-test'}).content
  .replace(/^import .*;?$/gm, '')
  .replace('export default', 'return');

test('Challenge-Liste reagiert auf gespeicherte Filter und Sortierung', () => {
  const saved = new Map();
  const challenges = [
    {_id: 'late', schedule: {start: '2026-12-20T12:00:00Z'}, isActive: () => false},
    {_id: 'early', schedule: {start: '2026-12-20T10:00:00Z'}, isActive: () => true}
  ];
  const component = new Function('computed', 'ref', 'watch', 'useChallengesStore', 'ChallengesListEntry', 'getItem', 'setBoolean', script)(
    computed, ref, watch, () => ({challenges}), {},
    (key, fallback) => saved.has(key) ? saved.get(key) : fallback,
    (key, value) => saved.set(key, value)
  );
  const setup = () => component.setup({showActiveFilter: true}, {expose: () => {}});
  const state = setup();
  state.sortByStart.value = true;
  assert.deepEqual(state.displayedChallenges.value.map(c => c._id), ['early', 'late']);
  assert.equal(saved.get('challenges-sort-by-start'), true);
  state.onlyActive.value = true;
  assert.deepEqual(state.displayedChallenges.value.map(c => c._id), ['early']);
  assert.equal(saved.get('challenges-show-only-active'), true);
  const restored = setup();
  assert.equal(restored.sortByStart.value, true);
  assert.equal(restored.onlyActive.value, true);
  state.onlyActive.value = false;
  state.sortByStart.value = false;
  assert.deepEqual(state.displayedChallenges.value.map(c => c._id), ['late', 'early']);
  assert.equal(saved.get('challenges-sort-by-start'), false);
  assert.equal(saved.get('challenges-show-only-active'), false);
});