import test from 'node:test';
import assert from 'node:assert/strict';
import { answerBikePractice, getPracticeCard, startBikePractice } from '../Assets/Scripts/BikePractice.ts';

test('a wrong part can be retried and the right part reveals its purpose', () => {
  const start = startBikePractice();
  const wrong = answerBikePractice(start, 'crank');
  assert.equal(getPracticeCard(wrong).answered, 0);
  assert.equal(getPracticeCard(wrong).target, 'derailleur');
  assert.match(getPracticeCard(wrong).footer, /front chainring/);
  assert.equal(answerBikePractice(wrong, 'show-jam'), wrong);

  const correct = answerBikePractice(wrong, 'derailleur');
  assert.equal(getPracticeCard(correct).answered, 1);
  assert.match(getPracticeCard(correct).body, /takes up slack/);
});

test('only stopping clears the simulated jam, and replay starts fresh', () => {
  const identified = answerBikePractice(startBikePractice(), 'derailleur');
  const jam = answerBikePractice(identified, 'show-jam');
  const unsafe = answerBikePractice(jam, 'keep-going');
  assert.equal(unsafe.stage, 'jam');
  assert.equal(getPracticeCard(unsafe).target, 'chain');
  assert.match(getPracticeCard(unsafe).footer, /Keep the drivetrain still/);

  const finished = answerBikePractice(unsafe, 'stop-for-jam');
  assert.equal(getPracticeCard(finished).answered, 2);
  assert.equal(getPracticeCard(finished).target, null);
  assert.equal(answerBikePractice(finished, 'keep-going'), finished);
  assert.deepEqual(startBikePractice(), { stage: 'identify', feedback: '' });
});
