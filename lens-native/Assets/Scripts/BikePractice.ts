import type { Step } from './GuideEngine';

export type PracticeAnswer = 'chain' | 'derailleur' | 'crank' | 'show-jam' | 'keep-going' | 'stop-for-jam';
export type PracticeControl = PracticeAnswer | 'practice' | 'replay-practice' | 'exit-practice';
type PracticeStage = 'identify' | 'found' | 'jam' | 'done';

export type BikePractice = {
  stage: PracticeStage;
  feedback: string;
};

type PracticeCard = {
  title: string;
  body: string;
  footer: string;
  target: Step['anchor'] | null;
  answered: number;
  controls: readonly PracticeControl[];
};

const CARDS: Record<PracticeStage, PracticeCard> = {
  identify: {
    title: '1/2 · Name the part',
    body: 'Look at the gold circle on the practice bike. Which part is inside it?',
    footer: 'Choose the part you see.',
    target: 'derailleur',
    answered: 0,
    controls: ['chain', 'derailleur', 'crank', 'exit-practice']
  },
  found: {
    title: 'Derailleur found',
    body: 'The rear derailleur moves the chain between gears and takes up slack.',
    footer: 'Choose NEXT SCENARIO to practice a stop decision.',
    target: 'derailleur',
    answered: 1,
    controls: ['show-jam', 'exit-practice']
  },
  jam: {
    title: '2/2 · Chain jam',
    body: 'Imagine the chain is wedged and will not move. What would you do?',
    footer: 'This is a simulated jam. Pick the safest next action.',
    target: 'chain',
    answered: 1,
    controls: ['keep-going', 'stop-for-jam', 'exit-practice']
  },
  done: {
    title: 'You spotted the jam',
    body: 'You found the derailleur and stopped when the chain jammed.',
    footer: 'On a real bike, leave a jammed drivetrain still and ask a qualified mechanic.',
    target: null,
    answered: 2,
    controls: ['replay-practice', 'exit-practice']
  }
};

export function startBikePractice(): BikePractice {
  return { stage: 'identify', feedback: '' };
}

export function getPracticeCard(practice: BikePractice): PracticeCard {
  const card = CARDS[practice.stage];
  return practice.feedback ? { ...card, footer: practice.feedback } : card;
}

export function answerBikePractice(practice: BikePractice, answer: PracticeAnswer): BikePractice {
  if (!CARDS[practice.stage].controls.includes(answer)) return practice;
  switch (answer) {
    case 'chain':
      return { stage: 'identify', feedback: 'The chain is the loop. Look at the mechanism below the rear gear.' };
    case 'crank':
      return { stage: 'identify', feedback: 'The crank turns the front chainring. Look toward the rear wheel.' };
    case 'derailleur':
      return { stage: 'found', feedback: '' };
    case 'show-jam':
      return { stage: 'jam', feedback: '' };
    case 'keep-going':
      return { stage: 'jam', feedback: 'Forcing a jam can cause damage. Keep the drivetrain still and choose again.' };
    case 'stop-for-jam':
      return { stage: 'done', feedback: '' };
  }
}
