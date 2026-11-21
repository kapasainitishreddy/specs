const KEY = 'specs.evidence.v1';
const MAX_RECORDS = 100;
const KINDS = new Set(['observation', 'hypothesis', 'action']);

function storageTarget(storage) {
  if (storage) return storage;
  try { return globalThis.localStorage; } catch { return null; }
}

function normalizeRecord(record) {
  const kind = KINDS.has(record?.kind) ? record.kind : 'observation';
  const note = String(record?.note ?? '').trim().slice(0, 600);
  const objectLabel = String(record?.objectLabel ?? 'Unspecified').trim().slice(0, 80) || 'Unspecified';
  if (!note) return null;
  const createdAt = new Date(record?.createdAt || Date.now());
  if (Number.isNaN(createdAt.getTime())) return null;
  return {
    id: String(record?.id || `${createdAt.getTime()}-${Math.random().toString(36).slice(2, 8)}`).slice(0, 100),
    kind,
    objectLabel,
    note,
    createdAt: createdAt.toISOString(),
    sourceFrameAvailable: Boolean(record?.sourceFrameAvailable)
  };
}

export function listEvidence(storage) {
  const target = storageTarget(storage);
  if (!target) return [];
  try {
    const parsed = JSON.parse(target.getItem(KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeRecord).filter(Boolean).slice(0, MAX_RECORDS);
  } catch {
    return [];
  }
}

export function addEvidence(record, storage) {
  const target = storageTarget(storage);
  if (!target) return false;
  const safeRecord = normalizeRecord(record);
  if (!safeRecord) return false;
  try {
    const records = [safeRecord, ...listEvidence(target)].slice(0, MAX_RECORDS);
    target.setItem(KEY, JSON.stringify(records));
    return safeRecord;
  } catch {
    return false;
  }
}

export function deleteEvidence(id, storage) {
  const target = storageTarget(storage);
  if (!target) return false;
  try {
    const records = listEvidence(target).filter((record) => record.id !== String(id));
    target.setItem(KEY, JSON.stringify(records));
    return true;
  } catch {
    return false;
  }
}

export function clearEvidence(storage) {
  const target = storageTarget(storage);
  if (!target) return false;
  try { target.removeItem(KEY); return true; } catch { return false; }
}

export function exportEvidence(storage) {
  return JSON.stringify({ schemaVersion: 1, exportedAt: new Date().toISOString(), records: listEvidence(storage) }, null, 2);
}
