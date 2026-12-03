import assert from 'node:assert/strict';
import test from 'node:test';
import { FieldActivities } from '../Assets/Scripts/FieldActivities.ts';

function saved(activity) {
  return JSON.parse(activity.serialize());
}

test('inspection requires review and saves only distinct training categories', () => {
  const activity = new FieldActivities();
  activity.open('inspect');
  assert.equal(activity.choose('save'), false);
  assert.match(activity.getCard().body, /training example/);
  assert.equal(activity.choose('loose'), true);
  assert.equal(activity.getCard().title, 'Review example');
  assert.equal(saved(activity).inspected.loose, false);
  assert.equal(activity.choose('another'), true);
  assert.equal(activity.choose('cracked'), true);
  assert.equal(activity.choose('save'), true);
  assert.equal(activity.getCard().title, 'Issue saved');

  const restored = new FieldActivities(activity.serialize());
  assert.deepEqual(saved(restored).inspected, { loose: false, cracked: true });
  assert.match(restored.getCard().hint, /1\/2 categories/);
});

test('everyday laundry checks advance sequentially and restart cleanly', () => {
  const activity = new FieldActivities();
  activity.open('everyday');
  assert.match(activity.getCard().title, /^1\/3/);
  assert.equal(activity.choose('restart'), false);
  for (const n of [2, 3]) {
    assert.equal(activity.choose('continue'), true);
    assert.match(activity.getCard().title, new RegExp(`^${n}/3`));
  }
  assert.equal(activity.choose('continue'), true);
  assert.equal(activity.getCard().title, 'Laundry ready');
  assert.equal(activity.choose('continue'), false);
  assert.equal(activity.choose('restart'), true);
  assert.match(activity.getCard().title, /^1\/3/);
});

test('sightings require confirmation, survive reopening, and clear only on confirmation', () => {
  const activity = new FieldActivities();
  activity.open('nature');
  assert.equal(activity.choose('add'), false);
  assert.equal(activity.choose('dogs'), true);
  assert.equal(activity.choose('cancel'), true);
  assert.deepEqual(saved(activity).sightings, { dogs: 0, flowers: 0 });
  assert.equal(activity.choose('dogs'), true);
  assert.equal(activity.choose('add'), true);
  assert.equal(activity.choose('add'), false);
  assert.equal(activity.choose('flowers'), true);
  assert.equal(activity.choose('add'), true);

  const restored = new FieldActivities(activity.serialize());
  restored.open('nature');
  assert.match(restored.getCard().body, /Dog sightings: 1\nFlower sightings: 1/);
  assert.equal(restored.choose('clear'), false);
  assert.equal(restored.choose('ask-clear'), true);
  assert.equal(restored.choose('cancel'), true);
  assert.deepEqual(saved(restored).sightings, { dogs: 1, flowers: 1 });
  assert.equal(restored.choose('ask-clear'), true);
  assert.equal(restored.choose('clear'), true);
  assert.deepEqual(saved(restored).sightings, { dogs: 0, flowers: 0 });
});

test('switching modes drops unconfirmed actions', () => {
  const activity = new FieldActivities();
  assert.equal(activity.choose('loose'), true);
  activity.open('nature');
  assert.equal(activity.choose('dogs'), true);
  activity.open('inspect');
  assert.equal(activity.choose('save'), false);
  activity.open('nature');
  assert.equal(activity.choose('add'), false);
  assert.deepEqual(saved(activity).sightings, { dogs: 0, flowers: 0 });
});

test('the three original patterns reward a match and let learners retry or replay', () => {
  const activity = new FieldActivities();
  activity.open('play');
  assert.equal(activity.choose('match-2'), true);
  assert.match(activity.getCard().title, /1\/3/);
  assert.match(activity.getCard().hint, /same order/);
  for (const [index, answer] of [0, 2, 1].entries()) {
    const card = activity.getCard();
    assert.match(card.title, new RegExp(`${index + 1}/3`));
    assert.equal(card.choices.length, 3);
    assert.equal(card.choices[answer].label, card.body.split('\n')[0]);
    assert.equal(activity.choose(`match-${answer}`), true);
  }
  assert.equal(activity.getCard().title, 'All cards matched');
  assert.equal(activity.choose('replay'), true);
  assert.match(activity.getCard().title, /1\/3/);
});

test('restore accepts only bounded aggregate fields and handles invalid data', () => {
  const activity = new FieldActivities(JSON.stringify({
    version: 1,
    inspected: { loose: true, cracked: 'true', owner: 'ignore' },
    sightings: { dogs: 10000, flowers: -5, address: 'ignore' },
    photo: 'ignore',
  }));
  assert.deepEqual(saved(activity), {
    version: 1,
    inspected: { loose: true, cracked: false },
    sightings: { dogs: 9999, flowers: 0 },
  });
  activity.open('nature');
  assert.equal(activity.choose('dogs'), false);
  const empty = saved(new FieldActivities());
  for (const invalid of ['{', 'null', '{"version":2}', 'x'.repeat(1025)]) {
    assert.deepEqual(saved(new FieldActivities(invalid)), empty);
  }
});
