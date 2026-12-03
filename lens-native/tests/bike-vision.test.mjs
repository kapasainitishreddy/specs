import assert from 'node:assert/strict';
import test from 'node:test';
import { findBicycle } from '../Assets/Scripts/BikeVisionCore.ts';

const grids = () => [52, 26, 13].map(size => new Float32Array(size * size * 85));

function candidate(head, size, x, y, objectness, bicycle) {
  const offset = (y * size + x) * 85;
  head.set([0.5, 0.5, Math.log(6), Math.log(4), objectness, 0, bicycle], offset);
}

test('vision maps the strongest bicycle to the correct grid location', () => {
  const heads = grids();
  candidate(heads[1], 26, 12, 15, 0.8, 0.8);
  candidate(heads[2], 13, 6, 7, 0.99, 0.95);
  const bike = findBicycle(heads);
  assert.ok(bike.score > 0.93);
  assert.ok(Math.abs(bike.left - 3.5 / 13) < 1e-6);
  assert.ok(Math.abs(bike.top - 5.5 / 13) < 1e-6);
});

test('empty, low-confidence, unrelated, and malformed outputs fail closed', () => {
  const heads = grids();
  assert.equal(findBicycle(heads), null);
  candidate(heads[0], 52, 5, 5, 0.99, 0.08);
  heads[0][(5 * 52 + 5) * 85 + 5] = 0.99;
  assert.equal(findBicycle(heads), null);
  assert.equal(findBicycle([heads[0], heads[1], new Float32Array(5)]), null);
});

test('detection is clamped to image edges and rejects invalid boxes', () => {
  const heads = grids();
  candidate(heads[2], 13, 0, 0, 0.99, 0.99);
  candidate(heads[2], 13, 1, 1, 1, 1);
  heads[2][(1 * 13 + 1) * 85 + 2] = Infinity;
  const bike = findBicycle(heads);
  assert.equal(bike.left, 0);
  assert.equal(bike.top, 0);
  assert.ok(bike.right > 0.2);
});
