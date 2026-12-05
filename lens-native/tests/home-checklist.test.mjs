import test from 'node:test';
import assert from 'node:assert/strict';
import { HomeChecklist } from '../Assets/Scripts/HomeChecklist.ts';

test('Lens grocery progression and last saved place survive a restart', async () => {
  let saved;
  const home = new HomeChecklist(undefined, data => { saved = data; });
  await home.open();
  await home.choose('groceries', 0);
  await home.choose('Eggs', 0);
  for (const outcome of ['To buy', 'Bought', 'Stocked']) {
    await home.choose('update-stock', 1000);
    assert.equal(home.card(1000).body, outcome);
  }
  home.back();
  home.back();
  await home.choose('places', 1500);
  await home.choose('Nightstand', 1500);
  const reloaded = new HomeChecklist(saved, () => {});
  await reloaded.open();
  await reloaded.choose('places', 1600);
  assert.equal(reloaded.card(1600).body, 'Last saved: Nightstand');
});

test('the Lens reloads paired data and only shows a remote save after acknowledgment', async () => {
  const actions = [];
  const savedHome = { version: 1, groceries: [], laundry: [], places: [] };
  const checklist = new HomeChecklist(undefined, () => assert.fail('Paired data should stay off the local Lens store.'), async action => {
    if (!action) return { home: savedHome };
    actions.push(action);
    return { home: { ...savedHome, places: [{ id: 'specs glasses', name: 'SPECS glasses', where: action.where, savedAt: 1000 }] } };
  });
  await checklist.open();
  await checklist.choose('places', 0);
  await checklist.choose('Desk', 1000);
  assert.deepEqual(actions, [{ type: 'place-save', name: 'SPECS glasses', where: 'Desk' }]);
  assert.equal(checklist.card(1000).body, 'Last saved: Desk');
  assert.match(checklist.card(1000).hint, /Saved to your paired checklist/);
});
