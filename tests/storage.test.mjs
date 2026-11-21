import test from 'node:test';
import assert from 'node:assert/strict';
import { listSessions, saveSession, clearSessions } from '../src/modules/storage.js';

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => data.has(key) ? data.get(key) : null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key)
  };
}

test('session history stores only the whitelisted task metadata', () => {
  const storage = memoryStorage();
  assert.equal(saveSession({ id: 's1', scenarioId: 'tire-change', title: 'Flat tire', completedSteps: 2, totalSteps: 7, transcript: 'private words', imageDataUrl: 'data:image/jpeg;base64,secret' }, storage), true);
  const [saved] = listSessions(storage);
  assert.equal(saved.title, 'Flat tire');
  assert.equal('transcript' in saved, false);
  assert.equal('imageDataUrl' in saved, false);
});

test('session history is bounded and clearable', () => {
  const storage = memoryStorage();
  for (let i = 0; i < 30; i += 1) saveSession({ id: `s${i}`, scenarioId: 'laundry-sort', title: `Session ${i}`, completedSteps: 1, totalSteps: 6 }, storage);
  assert.equal(listSessions(storage).length, 24);
  assert.equal(clearSessions(storage), true);
  assert.deepEqual(listSessions(storage), []);
});

test('corrupt local history fails closed', () => {
  const storage = memoryStorage();
  storage.setItem('specs.sessions.v1', '{bad json');
  assert.deepEqual(listSessions(storage), []);
});
