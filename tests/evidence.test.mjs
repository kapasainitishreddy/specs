import test from 'node:test';
import assert from 'node:assert/strict';
import { addEvidence, listEvidence, deleteEvidence, clearEvidence, exportEvidence } from '../src/modules/evidence.js';

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => data.has(key) ? data.get(key) : null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key)
  };
}

test('evidence ledger stores only whitelisted, bounded fields', () => {
  const storage = memoryStorage();
  const saved = addEvidence({ id: 'e1', kind: 'observation', objectLabel: 'Door frame', note: 'Paint is peeling near the lower hinge.', sourceFrameAvailable: true, imageDataUrl: 'data:image/png;base64,secret', transcript: 'private' }, storage);
  assert.equal(saved.id, 'e1');
  const [record] = listEvidence(storage);
  assert.equal(record.note, 'Paint is peeling near the lower hinge.');
  assert.equal(record.sourceFrameAvailable, true);
  assert.equal('imageDataUrl' in record, false);
  assert.equal('transcript' in record, false);
});

test('hypotheses remain explicitly typed and notes are length bounded', () => {
  const storage = memoryStorage();
  addEvidence({ kind: 'hypothesis', objectLabel: 'Wall', note: 'x'.repeat(900) }, storage);
  const [record] = listEvidence(storage);
  assert.equal(record.kind, 'hypothesis');
  assert.equal(record.note.length, 600);
});

test('empty notes are rejected and invalid kinds normalize to observation', () => {
  const storage = memoryStorage();
  assert.equal(addEvidence({ note: '   ' }, storage), false);
  addEvidence({ kind: 'not-a-kind', note: 'A visible mark is present.' }, storage);
  assert.equal(listEvidence(storage)[0].kind, 'observation');
});

test('evidence ledger is bounded, deletable and clearable', () => {
  const storage = memoryStorage();
  for (let i = 0; i < 110; i += 1) addEvidence({ id: `e${i}`, note: `Record ${i}` }, storage);
  assert.equal(listEvidence(storage).length, 100);
  assert.equal(deleteEvidence('e109', storage), true);
  assert.equal(listEvidence(storage).some((item) => item.id === 'e109'), false);
  assert.equal(clearEvidence(storage), true);
  assert.deepEqual(listEvidence(storage), []);
});

test('export contains records and schema metadata but no media payloads', () => {
  const storage = memoryStorage();
  addEvidence({ note: 'Observed water staining.' }, storage);
  const parsed = JSON.parse(exportEvidence(storage));
  assert.equal(parsed.schemaVersion, 1);
  assert.equal(parsed.records.length, 1);
  assert.equal('imageDataUrl' in parsed.records[0], false);
});
