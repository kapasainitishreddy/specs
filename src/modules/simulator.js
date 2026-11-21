const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Illustrative teaching model only. It is not calibrated hydrology and must not
 * be used for flood forecasting, property decisions, or engineering design.
 */
export function simulateFlood({ rainfall = 50, drainage = 50, barrier = 50 } = {}) {
  const rain = clamp(Number(rainfall) || 0, 0, 100);
  const drain = clamp(Number(drainage) || 0, 0, 100);
  const wall = clamp(Number(barrier) || 0, 0, 100);
  const runoff = rain * 0.78;
  const drainageCredit = drain * 0.34;
  const barrierCredit = wall * 0.30;
  const waterLevel = clamp(Math.round(8 + runoff - drainageCredit - barrierCredit), 0, 100);
  const affectedHomes = Math.min(6, Math.round((waterLevel / 100) * 6));
  const risk = waterLevel >= 68 ? 'High' : waterLevel >= 36 ? 'Moderate' : 'Low';
  const explanation = waterLevel >= 68
    ? 'Runoff overwhelms the simplified drainage and barrier capacity in this scenario.'
    : waterLevel >= 36
      ? 'Some water accumulates. Improving drainage or raising the barrier reduces the illustrative level.'
      : 'The simplified system keeps most water away from the town in this scenario.';
  return { rainfall: rain, drainage: drain, barrier: wall, runoff: Math.round(runoff), waterLevel, affectedHomes, risk, explanation };
}
