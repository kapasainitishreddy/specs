/**
 * ObservationBoundary preserves provenance and safety.
 * Manual selection is not perception, and an AI inference is not a verified fact.
 */
export type Observation = {
  kind: 'manual' | 'model';
  objectLabel: string;
  sourceId: string;
  status: 'selected' | 'unverified';
  confidence: number | null;
};

export function manualObservation(objectLabel: string, sourceId: string): Observation | null {
  const label = String(objectLabel || '').trim().slice(0, 80);
  const source = String(sourceId || '').trim().slice(0, 80);
  if (!label || !source) return null;
  return { kind: 'manual', objectLabel: label, sourceId: source, status: 'selected', confidence: null };
}

export function modelObservation(objectLabel: string, sourceId: string, confidence: number): Observation | null {
  const label = String(objectLabel || '').trim().slice(0, 80);
  const source = String(sourceId || '').trim().slice(0, 80);
  if (!label || !source || !Number.isFinite(confidence) || confidence < 0 || confidence > 1) return null;
  return { kind: 'model', objectLabel: label, sourceId: source, status: 'unverified', confidence };
}

export function canAutoCompletePhysicalStep(_: Observation | null): boolean {
  // No sensor or model result can complete a physical task for the user.
  return false;
}
