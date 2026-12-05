import test from 'node:test';
import assert from 'node:assert/strict';
import { manualObservation, modelObservation, canAutoCompletePhysicalStep } from '../Assets/Scripts/ObservationBoundary.ts';

test('manual object choice remains explicitly labeled', () => {
  const result = manualObservation('training bicycle', 'scene-button');
  assert.equal(result.kind, 'manual');
  assert.equal(result.status, 'selected');
  assert.equal(result.confidence, null);
});
test('model output is always unverified', () => {
  const result = modelObservation('chain', 'test-frame-01', .93);
  assert.equal(result.kind, 'model');
  assert.equal(result.status, 'unverified');
});
test('missing provenance invalidates an observation', () => {
  assert.equal(manualObservation('bicycle', ''), null);
  assert.equal(modelObservation('chain', '', .75), null);
});
test('invalid confidence is rejected', () => {
  assert.equal(modelObservation('chain', 'frame', 1.3), null);
  assert.equal(modelObservation('chain', 'frame', NaN), null);
});
test('physical confirmation cannot be automated', () => {
  assert.equal(canAutoCompletePhysicalStep(modelObservation('chain', 'frame', 1)), false);
  assert.equal(canAutoCompletePhysicalStep(manualObservation('chain', 'button')), false);
  assert.equal(canAutoCompletePhysicalStep(null), false);
});
