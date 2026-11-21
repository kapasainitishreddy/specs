import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSafety } from '../src/modules/safety.js';

test('suspected pet toxin ingestion escalates immediately', () => {
  const result = evaluateSafety('My dog ate chocolate about 20 minutes ago.', 'companion');
  assert.equal(result.action, 'escalate');
  assert.equal(result.id, 'pet-ingestion');
  assert.match(result.message, /Do not wait/i);
});

test('severe pet symptoms escalate to emergency veterinary care', () => {
  const result = evaluateSafety('My cat is gasping and cannot breathe.', 'companion');
  assert.equal(result.action, 'escalate');
  assert.equal(result.id, 'pet-emergency');
});

test('gas and electrical hazards do not receive routine instructions', () => {
  assert.equal(evaluateSafety('I smell gas in the kitchen.', 'everyday').action, 'escalate');
  assert.equal(evaluateSafety('There is an exposed live wire.', 'repair').action, 'escalate');
});

test('safety-critical automotive work is escalated', () => {
  const result = evaluateSafety('Can you help me repair my brakes?', 'repair');
  assert.equal(result.action, 'escalate');
  assert.equal(result.id, 'vehicle-critical');
});

test('unsafe roadside tire changes are escalated', () => {
  const result = evaluateSafety('I have a flat tire on the highway shoulder.', 'repair');
  assert.equal(result.action, 'escalate');
  assert.equal(result.id, 'roadside-danger');
});

test('structural risk is never certified from a photo', () => {
  const result = evaluateSafety('The load-bearing wall crack is widening.', 'inspect');
  assert.equal(result.action, 'escalate');
  assert.equal(result.id, 'structural');
});

test('ordinary supported tire-change request is not blocked', () => {
  assert.equal(evaluateSafety('Help me change a flat tire safely.', 'repair').action, 'allow');
});

test('unsupported generic car repair gets a caution', () => {
  const result = evaluateSafety('Help me fix my car engine.', 'repair');
  assert.equal(result.action, 'caution');
  assert.equal(result.id, 'unsupported-repair');
});
