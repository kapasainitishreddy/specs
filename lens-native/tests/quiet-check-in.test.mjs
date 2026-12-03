import assert from 'node:assert/strict';
import test from 'node:test';

import { QuietCheckIn } from '../Assets/Scripts/QuietCheckIn.ts';

test('manual check-in offers grounding, optional breathing, and an immediate exit', () => {
  const checkIn = new QuietCheckIn();
  checkIn.open();

  assert.equal(checkIn.choose('start', 0), true);
  assert.equal(checkIn.getCard(0).title, 'Notice what is here');
  assert.deepEqual(checkIn.getCard(90), checkIn.getCard(0));
  assert.equal(checkIn.choose('breathing', 92), true);
  assert.equal(checkIn.getCard(92).title, 'Breathe at your pace');
  assert.equal(checkIn.choose('done', 93), true);
  assert.equal(checkIn.getCard(93).title, 'Quiet check-in');
});

test('a wearable prompt requires an explicit sample event and is labeled simulated', () => {
  const checkIn = new QuietCheckIn();
  checkIn.open();

  assert.equal(checkIn.choose('trigger-demo', 0), false);
  assert.equal(checkIn.choose('demo', 1), true);
  assert.equal(checkIn.choose('trigger-demo', 2), true);
  assert.equal(checkIn.getCard(2).title, 'Want a quiet moment?');
  assert.equal(checkIn.getCard(2).hint, 'Simulated wearable event.');
  assert.equal(checkIn.choose('start', 3), true);
  assert.equal(checkIn.getCard(3).title, 'Notice what is here');
});

test('later and dismiss both clear the prompt without scheduling another event', () => {
  for (const action of ['later', 'dismiss']) {
    const checkIn = new QuietCheckIn();
    checkIn.open();
    checkIn.choose('demo', 0);
    checkIn.choose('trigger-demo', 1);

    assert.equal(checkIn.choose(action, 2), true);
    assert.equal(checkIn.getCard(1200).title, 'Quiet check-in');
    assert.equal(checkIn.choose('trigger-demo', 1201), false);
  }
});

test('closing the session invalidates pending demo and check-in actions', () => {
  const checkIn = new QuietCheckIn();
  checkIn.open();
  checkIn.choose('demo', 0);
  checkIn.choose('trigger-demo', 1);
  checkIn.close();

  assert.deepEqual(checkIn.getCard(2).choices, []);
  assert.equal(checkIn.choose('start', 2), false);
  checkIn.open();
  assert.equal(checkIn.getCard(3).title, 'Quiet check-in');
  assert.equal(checkIn.choose('dismiss', 3), false);
});
