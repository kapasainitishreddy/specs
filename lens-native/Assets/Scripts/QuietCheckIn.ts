type Phase = 'closed' | 'menu' | 'demo' | 'prompt' | 'grounding' | 'breathing';
type Action = 'start' | 'demo' | 'trigger-demo' | 'later' | 'dismiss' | 'grounding' | 'breathing' | 'done';

type Choice = { id: Action; label: string };
type QuietCard = { title: string; body: string; hint: string; choices: readonly Choice[] };

const CARDS: Record<Phase, QuietCard> = {
  closed: { title: 'Quiet check-in', body: '', hint: '', choices: [] },
  menu: {
    title: 'Quiet check-in',
    body: 'Take a moment to notice what is around you, at your own pace.',
    hint: 'Available anytime. This mode uses no health readings.',
    choices: [{ id: 'start', label: 'Take a break' }, { id: 'demo', label: 'Sensor demo' }]
  },
  demo: {
    title: 'Wearable prompt demo',
    body: 'Send a sample event to see the optional check-in prompt.',
    hint: 'Simulated event. No wearable is connected and no readings are used.',
    choices: [{ id: 'trigger-demo', label: 'Send sample' }, { id: 'done', label: 'Done' }]
  },
  prompt: {
    title: 'Want a quiet moment?',
    body: 'You can pause here if it would feel helpful.',
    hint: 'Simulated wearable event.',
    choices: [{ id: 'start', label: 'Start' }, { id: 'later', label: 'Later' }, { id: 'dismiss', label: 'Dismiss' }]
  },
  grounding: {
    title: 'Notice what is here',
    body: 'Notice one color nearby and the points where the chair or floor supports you.',
    hint: 'Take as long as you like.',
    choices: [{ id: 'breathing', label: 'Breathing' }, { id: 'done', label: 'Done' }]
  },
  breathing: {
    title: 'Breathe at your pace',
    body: 'If it feels comfortable, let your breathing settle into its own rhythm.',
    hint: 'You can stop whenever you like.',
    choices: [{ id: 'grounding', label: 'Grounding' }, { id: 'done', label: 'Done' }]
  }
};

const NEXT_PHASE: Record<Action, Phase> = {
  start: 'grounding',
  demo: 'demo',
  'trigger-demo': 'prompt',
  later: 'menu',
  dismiss: 'menu',
  grounding: 'grounding',
  breathing: 'breathing',
  done: 'menu'
};

export class QuietCheckIn {
  private phase: Phase = 'closed';
  private notice = '';

  open(): void {
    this.phase = 'menu';
    this.notice = '';
  }

  close(): void {
    this.phase = 'closed';
    this.notice = '';
  }

  choose(id: string, _now: number): boolean {
    const choice = CARDS[this.phase].choices.find((entry) => entry.id === id);
    if (!choice) return false;

    this.phase = NEXT_PHASE[choice.id];
    this.notice = choice.id === 'later' ? 'A quiet moment is available whenever you want one.' : '';
    return true;
  }

  getCard(_now: number): QuietCard {
    const card = CARDS[this.phase];
    return {
      ...card,
      hint: this.notice || card.hint,
      choices: card.choices.map((choice) => ({ ...choice }))
    };
  }
}
