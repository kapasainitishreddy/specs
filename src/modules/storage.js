const KEY = 'specs.sessions.v1';
const MAX_SESSIONS = 24;

function getStorage(storage) {
  if (storage) return storage;
  try { return globalThis.localStorage; } catch { return null; }
}

export function listSessions(storage) {
  const target = getStorage(storage);
  if (!target) return [];
  try {
    const parsed = JSON.parse(target.getItem(KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveSession(record, storage) {
  const target = getStorage(storage);
  if (!target) return false;
  const safeRecord = {
    id: String(record.id || `${Date.now()}`),
    scenarioId: String(record.scenarioId || 'unknown').slice(0, 80),
    title: String(record.title || 'Saved session').slice(0, 100),
    completedSteps: Math.max(0, Math.min(100, Number(record.completedSteps) || 0)),
    totalSteps: Math.max(0, Math.min(100, Number(record.totalSteps) || 0)),
    savedAt: new Date(record.savedAt || Date.now()).toISOString()
  };
  const sessions = [safeRecord, ...listSessions(target)].slice(0, MAX_SESSIONS);
  try {
    target.setItem(KEY, JSON.stringify(sessions));
    return true;
  } catch {
    return false;
  }
}

export function clearSessions(storage) {
  const target = getStorage(storage);
  if (!target) return false;
  try { target.removeItem(KEY); return true; } catch { return false; }
}
