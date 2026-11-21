import test from 'node:test';
import assert from 'node:assert/strict';
import { simulateFlood } from '../src/modules/simulator.js';

test('RIPPLE model clamps input values', () => {
  const result = simulateFlood({ rainfall: 150, drainage: -10, barrier: 200 });
  assert.equal(result.rainfall, 100);
  assert.equal(result.drainage, 0);
  assert.equal(result.barrier, 100);
  assert.ok(result.waterLevel >= 0 && result.waterLevel <= 100);
});

test('more rainfall does not reduce the illustrative water level', () => {
  const low = simulateFlood({ rainfall: 20, drainage: 50, barrier: 50 });
  const high = simulateFlood({ rainfall: 80, drainage: 50, barrier: 50 });
  assert.ok(high.waterLevel > low.waterLevel);
});

test('better drainage reduces the illustrative water level', () => {
  const low = simulateFlood({ rainfall: 70, drainage: 10, barrier: 20 });
  const high = simulateFlood({ rainfall: 70, drainage: 90, barrier: 20 });
  assert.ok(high.waterLevel < low.waterLevel);
});

test('a higher barrier reduces the illustrative water level', () => {
  const low = simulateFlood({ rainfall: 70, drainage: 30, barrier: 10 });
  const high = simulateFlood({ rainfall: 70, drainage: 30, barrier: 90 });
  assert.ok(high.waterLevel < low.waterLevel);
});

test('risk band is bounded and explanatory', () => {
  const result = simulateFlood({ rainfall: 100, drainage: 0, barrier: 0 });
  assert.equal(result.risk, 'High');
  assert.match(result.explanation, /simplified/i);
  assert.ok(result.affectedHomes >= 0 && result.affectedHomes <= 6);
});
