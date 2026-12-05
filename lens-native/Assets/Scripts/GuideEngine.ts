/** SPECS Field Guide — pure state engine, no platform or camera dependencies. */
export type GuidePhase = 'choose' | 'guide' | 'review' | 'complete' | 'stopped';
export type GuideEvent = 'start' | 'confirm' | 'next' | 'back' | 'stop' | 'reset';

export type Step = {
  id: string;
  label: string;
  anchor: 'chain' | 'derailleur' | 'sprocket' | 'crank' | 'wheel';
  instruction: string;
  verification: string;
  stopIf: string;
};

// Training-only steps. Does not diagnose or guide riding a moving bike.
export const CHAIN_STEPS: ReadonlyArray<Step> = [
  {
    id: 'stationary', label: 'Make the bicycle safe', anchor: 'wheel',
    instruction: 'Move away from traffic. Support the bike so it cannot roll or tip. Keep all hands clear of moving gears.',
    verification: 'I confirm the bike is stationary and stable.',
    stopIf: 'Stop if the bike is unstable, in traffic, or moving.'
  },
  {
    id: 'inspect', label: 'Check for visible damage', anchor: 'chain',
    instruction: 'Look for a twisted chain, damaged link, bent derailleur or broken tooth. Do not force a jammed part.',
    verification: 'I do not see damage or a hard jam.',
    stopIf: 'Stop and see a mechanic if any component is bent, cracked or jammed.'
  },
  {
    id: 'slack', label: 'Make slack carefully', anchor: 'derailleur',
    instruction: 'If equipped, move the rear derailleur cage gently forward. Keep fingers clear of the chain and gear teeth.',
    verification: 'There is enough slack to guide the chain without force.',
    stopIf: 'Stop if the mechanism resists or your fingers approach a pinch point.'
  },
  {
    id: 'reseat', label: 'Reseat the chain', anchor: 'sprocket',
    instruction: 'Trace the gold route from the rear sprocket to the front chainring. On a stable bike, seat the chain with the drivetrain still.',
    verification: 'The chain is seated on the teeth without binding.',
    stopIf: 'Stop if the chain does not align or becomes stuck.'
  },
  {
    id: 'check', label: 'Check before riding', anchor: 'crank',
    instruction: 'Turn the crank slowly by hand and inspect tracking. Check wheel security and brakes. If the chain skips, arrange qualified inspection.',
    verification: 'I checked alignment, wheel security and brakes. I know to stop if the chain slips again.',
    stopIf: 'Do not ride with repeated slipping, damaged parts or a failed brake check.'
  }
];

export type GuideSnapshot = {
  phase: GuidePhase;
  stepIndex: number;
  confirmed: number[];
  target: string | null;
  stoppedReason: string | null;
  updatedAt: number;
};

export type GuideResult = { ok: boolean; reason?: string; snapshot: GuideSnapshot };

export class GuideEngine {
  private phase: GuidePhase = 'choose';
  private current: number = 0;
  private confirmed: Set<number> = new Set<number>();
  private target: string | null = null;
  private stoppedReason: string | null = null;
  private updatedAt: number = 0;
  readonly steps: ReadonlyArray<Step>;

  constructor(steps: ReadonlyArray<Step> = CHAIN_STEPS) {
    if (steps.length === 0) throw new Error('Guide needs at least one step');
    if (new Set(steps.map((step) => step.id)).size !== steps.length) throw new Error('Step IDs must be unique');
    this.steps = steps.map((step) => ({ ...step }));
  }

  getSnapshot(): GuideSnapshot {
    return {
      phase: this.phase,
      stepIndex: this.current,
      confirmed: [...this.confirmed].sort((a, b) => a - b),
      target: this.target,
      stoppedReason: this.stoppedReason,
      updatedAt: this.updatedAt
    };
  }

  getStep(): Step | null {
    return this.phase === 'choose' || this.phase === 'stopped' || this.phase === 'complete'
      ? null : this.steps[this.current];
  }

  private result(ok: boolean, reason?: string): GuideResult {
    return { ok, ...(reason ? { reason } : {}), snapshot: this.getSnapshot() };
  }

  transition(event: GuideEvent, context: { target?: string; reason?: string } = {}): GuideResult {
    if (event === 'reset') {
      this.phase = 'choose'; this.current = 0; this.confirmed.clear();
      this.target = null; this.stoppedReason = null; this.updatedAt++;
      return this.result(true);
    }
    if (event === 'stop') {
      this.phase = 'stopped'; this.stoppedReason = (context.reason || 'User chose to stop').slice(0, 120);
      this.updatedAt++; return this.result(true);
    }
    if (this.phase === 'stopped' || this.phase === 'complete') return this.result(false, 'reset_required');
    if (event === 'start') {
      if (this.phase !== 'choose') return this.result(false, 'already_started');
      if (context.target !== 'training-bicycle' && context.target !== 'camera-bicycle') return this.result(false, 'unsupported_target');
      this.target = context.target; this.phase = 'guide'; this.updatedAt++;
      return this.result(true);
    }
    if (this.phase === 'choose') return this.result(false, 'target_required');
    if (event === 'confirm') {
      if (this.phase !== 'guide') return this.result(false, 'not_guiding');
      this.confirmed.add(this.current); this.updatedAt++;
      if (this.current === this.steps.length - 1) this.phase = 'review';
      return this.result(true);
    }
    if (event === 'next') {
      if (this.phase === 'review') {
        if (this.confirmed.size !== this.steps.length) return this.result(false, 'incomplete');
        this.phase = 'complete'; this.updatedAt++; return this.result(true);
      }
      if (!this.confirmed.has(this.current)) return this.result(false, 'confirmation_required');
      if (this.current >= this.steps.length - 1) return this.result(false, 'end_of_steps');
      this.current++; this.updatedAt++; return this.result(true);
    }
    if (event === 'back') {
      if (this.phase === 'review') this.phase = 'guide';
      if (this.current === 0) return this.result(false, 'at_first_step');
      this.current--;
      for (const index of [...this.confirmed]) if (index >= this.current) this.confirmed.delete(index);
      this.updatedAt++; return this.result(true);
    }
    return this.result(false, 'unknown_event');
  }
}

export function getGuidePresentation(engine: GuideEngine): {
  title: string; body: string; footer: string; target: Step['anchor'] | null; canAdvance: boolean; showChainRoute: boolean;
} {
  const state = engine.getSnapshot();
  if (state.phase === 'choose') return {
    title: 'ARIADNE’S THREAD',
    body: 'Ariadne had a thread. You have a slipped chain. Scan a stationary bicycle to follow the repair guide.',
    footer: 'Choose Training for the virtual rig or Practice to learn the parts.', target: null, canAdvance: false, showChainRoute: false
  };
  if (state.phase === 'stopped') return {
    title: 'STOPPED — GET HELP', body: state.stoppedReason || 'User stopped the session',
    footer: 'Inspect the situation. RESET only when safe.', target: null, canAdvance: false, showChainRoute: false
  };
  if (state.phase === 'complete') return {
    title: 'TRAINING COMPLETE', body: 'Five checks, zero Minotaurs. You confirmed the training checklist.',
    footer: 'Practice result only. For a real bike, follow its manual or ask a mechanic.', target: null, canAdvance: false, showChainRoute: false
  };
  const step = engine.steps[state.stepIndex];
  if (state.phase === 'review') return {
    title: 'REVIEW BEFORE RIDING', body: step.verification + ' Follow the manual and get a mechanic if anything is uncertain.',
    footer: 'Pinch NEXT only if you personally checked all steps.', target: step.anchor, canAdvance: true, showChainRoute: false
  };
  return {
    title: `${state.stepIndex + 1}/${engine.steps.length} · ${step.label}`,
    body: step.instruction,
    footer: state.confirmed.includes(state.stepIndex)
      ? 'Confirmed by you · pinch NEXT to continue.'
      : `Stop condition: ${step.stopIf} Pinch CONFIRM after checking: ${step.verification}`,
    target: step.anchor, canAdvance: state.confirmed.includes(state.stepIndex), showChainRoute: step.id === 'reseat'
  };
}
