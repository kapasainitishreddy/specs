import test from 'node:test';
import assert from 'node:assert/strict';
import { MODULES, getModule, getScenario, inferScenario, listScenariosForModule } from '../src/modules/planner.js';

test('all six SPECS capability modules are defined', () => {
  assert.deepEqual(MODULES.map((item) => item.id), ['communicate', 'repair', 'everyday', 'companion', 'inspect', 'learn']);
});

test('module lookup has a safe fallback', () => {
  assert.equal(getModule('repair').label, 'Repair');
  assert.equal(getModule('not-a-module').id, 'communicate');
});

test('intent routing selects the supported flat tire playbook', () => {
  const scenario = inferScenario('Can you help me change a flat tire?', 'repair');
  assert.equal(scenario.id, 'tire-change');
  assert.equal(scenario.steps.length, 7);
  assert.equal(scenario.steps[0].done, false);
});

test('intent routing selects laundry, pet and inspection playbooks', () => {
  assert.equal(inferScenario('How do I sort laundry?', 'everyday').id, 'laundry-sort');
  assert.equal(inferScenario('Help me with my dog care routine', 'companion').id, 'pet-routine');
  assert.equal(inferScenario('Document a wall crack', 'inspect').id, 'document-issue');
  assert.equal(inferScenario('My bicycle chain slipped off', 'repair').id, 'bicycle-chain');
  assert.equal(inferScenario('Help me reset the kitchen', 'everyday').id, 'kitchen-reset');
  assert.equal(inferScenario('Help me with daily cat care', 'companion').id, 'cat-routine');
});

test('module defaults are used only for empty prompts', () => {
  assert.equal(inferScenario('', 'repair').id, 'tire-change');
  assert.equal(inferScenario('', 'everyday').id, 'laundry-sort');
  assert.equal(inferScenario('something unknown', 'everyday'), null);
});

test('scenario copies do not mutate the canonical playbook', () => {
  const first = getScenario('laundry-sort');
  first.steps[0].done = true;
  const second = getScenario('laundry-sort');
  assert.equal(second.steps[0].done, false);
  assert.equal(listScenariosForModule('repair').length, 2);
});
