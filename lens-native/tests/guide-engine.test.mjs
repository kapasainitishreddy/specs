import test from 'node:test';
import assert from 'node:assert/strict';
import { GuideEngine, CHAIN_STEPS, getGuidePresentation } from '../Assets/Scripts/GuideEngine.ts';

const start = () => {
  const engine = new GuideEngine();
  assert.equal(engine.transition('start', { target: 'training-bicycle' }).ok, true);
  return engine;
};

test('guide starts in choose and does not claim recognition', () => {
  const e = new GuideEngine();
  assert.equal(e.getSnapshot().phase, 'choose');
  assert.match(getGuidePresentation(e).body, /Scan a stationary bicycle/);
  assert.match(getGuidePresentation(e).footer, /virtual rig/);
  assert.equal(getGuidePresentation(e).showChainRoute, false);
});
test('only explicit known target starts training', () => {
  const e = new GuideEngine();
  assert.equal(e.transition('start', { target: 'car' }).reason, 'unsupported_target');
  assert.equal(e.getSnapshot().phase, 'choose');
  assert.equal(e.transition('start', { target: 'training-bicycle' }).ok, true);
});
test('the camera target starts the same confirmation-gated safety checks', () => {
  const e = new GuideEngine();
  assert.equal(e.transition('start', { target: 'camera-bicycle' }).ok, true);
  assert.equal(e.getStep().id, 'stationary');
  assert.equal(e.transition('next').reason, 'confirmation_required');
});
test('cannot advance before user confirms step', () => {
  const e = start();
  assert.equal(e.transition('next').reason, 'confirmation_required');
  assert.equal(e.getSnapshot().stepIndex, 0);
});
test('confirmation enables next step and highlights its anchor', () => {
  const e = start();
  assert.equal(e.transition('confirm').ok, true);
  assert.equal(getGuidePresentation(e).canAdvance, true);
  assert.equal(e.transition('next').ok, true);
  assert.equal(e.getSnapshot().stepIndex, 1);
  assert.equal(getGuidePresentation(e).target, CHAIN_STEPS[1].anchor);
});
test('back invalidates later confirmations', () => {
  const e = start();
  e.transition('confirm'); e.transition('next');
  e.transition('confirm'); e.transition('next');
  const result = e.transition('back');
  assert.equal(result.snapshot.stepIndex, 1);
  assert.deepEqual(result.snapshot.confirmed, [0]);
});
test('completing every step requires explicit confirmation and separate final next', () => {
  const e = start();
  for (let i = 0; i < CHAIN_STEPS.length; i++) {
    assert.equal(e.transition('confirm').ok, true);
    if (i !== CHAIN_STEPS.length - 1) assert.equal(e.transition('next').ok, true);
  }
  assert.equal(e.getSnapshot().phase, 'review');
  assert.equal(e.transition('next').ok, true);
  assert.equal(e.getSnapshot().phase, 'complete');
});
test('stop is immediate and blocks progression', () => {
  const e = start();
  assert.equal(e.transition('stop', { reason: 'Chain is bent' }).ok, true);
  assert.match(getGuidePresentation(e).title, /STOPPED/);
  assert.equal(e.transition('confirm').reason, 'reset_required');
  assert.equal(e.transition('next').reason, 'reset_required');
});
test('reset clears target, state, and confirmations after stop', () => {
  const e = start(); e.transition('confirm'); e.transition('stop');
  const result = e.transition('reset');
  assert.equal(result.snapshot.target, null);
  assert.deepEqual(result.snapshot.confirmed, []);
  assert.equal(result.snapshot.phase, 'choose');
});
test('repeated start is rejected', () => {
  const e = start();
  assert.equal(e.transition('start', { target: 'training-bicycle' }).reason, 'already_started');
});
test('unknown events are not executed', () => {
  const e = start();
  assert.equal(e.transition('hack', {}).reason, 'unknown_event');
});
test('duplicate step IDs are rejected', () => {
  assert.throws(() => new GuideEngine([CHAIN_STEPS[0], CHAIN_STEPS[0]]), /unique/);
});
test('empty step lists are rejected', () => {
  assert.throws(() => new GuideEngine([]), /at least one/);
});
test('current step is hidden outside guide and review', () => {
  const e = new GuideEngine();
  assert.equal(e.getStep(), null);
  e.transition('start', { target: 'training-bicycle' });
  assert.equal(e.getStep()?.id, 'stationary');
  e.transition('stop');
  assert.equal(e.getStep(), null);
});
test('step arrays are copied and do not mutate the canonical source', () => {
  const e = new GuideEngine();
  e.steps[0].label = 'changed';
  assert.notEqual(CHAIN_STEPS[0].label, 'changed');
});
test('confirmation record does not include photos or transcripts', () => {
  const e = start();
  e.transition('confirm');
  const snap = e.getSnapshot();
  assert.deepEqual(Object.keys(snap).sort(), ['confirmed','phase','stepIndex','stoppedReason','target','updatedAt']);
});

test('the thread appears at reseating and clears on advance, back, stop and reset', () => {
  const e = start();
  for (let i = 0; i < 3; i++) {
    assert.equal(getGuidePresentation(e).showChainRoute, false);
    e.transition('confirm'); e.transition('next');
  }
  assert.equal(getGuidePresentation(e).showChainRoute, true);
  assert.equal(getGuidePresentation(e).target, 'sprocket');
  e.transition('confirm'); e.transition('next');
  assert.equal(getGuidePresentation(e).showChainRoute, false);
  e.transition('back');
  assert.equal(getGuidePresentation(e).showChainRoute, true);
  e.transition('back');
  assert.equal(getGuidePresentation(e).showChainRoute, false);
  e.transition('confirm'); e.transition('next');
  e.transition('stop');
  assert.equal(getGuidePresentation(e).showChainRoute, false);
  e.transition('reset');
  assert.equal(getGuidePresentation(e).showChainRoute, false);
});
