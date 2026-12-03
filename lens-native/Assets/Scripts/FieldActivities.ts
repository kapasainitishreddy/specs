export type FieldMode = 'inspect' | 'everyday' | 'nature' | 'play';

type FieldChoice = { id: string; label: string };

export type FieldCard = {
  title: string;
  body: string;
  hint: string;
  choices: readonly FieldChoice[];
};

type Issue = 'loose' | 'cracked';
type Sighting = 'dogs' | 'flowers';
type SavedActivities = {
  version: 1;
  inspected: Record<Issue, boolean>;
  sightings: Record<Sighting, number>;
};

const MAX_SIGHTINGS = 9999;
const ISSUE_LABELS: Record<Issue, string> = {
  loose: 'Loose cover',
  cracked: 'Cracked cover',
};

const DAILY_STEPS = [
  { title: 'Read the label', body: 'Check the garment label for washing temperature, cycle and drying instructions.' },
  { title: 'Sort and check', body: 'Group garments with compatible care instructions. Empty each pocket before loading.' },
  { title: 'Choose settings', body: 'Match the washer settings to the care labels. Check the machine and detergent directions.' },
] as const;

const PATTERNS = [
  { target: '○ △ ○', hint: 'Circle, triangle, circle.', options: ['○ △ ○', '△ ○ △', '○ ○ △'], answer: 0 },
  { target: '□ ○ □', hint: 'Square, circle, square.', options: ['□ □ ○', '○ □ ○', '□ ○ □'], answer: 2 },
  { target: '△ □ □', hint: 'Triangle, square, square.', options: ['□ △ □', '△ □ □', '□ □ △'], answer: 1 },
] as const;

function emptySaved(): SavedActivities {
  return { version: 1, inspected: { loose: false, cracked: false }, sightings: { dogs: 0, flowers: 0 } };
}

function boundedCount(value: unknown): number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
    ? Math.min(value, MAX_SIGHTINGS)
    : 0;
}

function readSaved(initial?: string): SavedActivities {
  const empty = emptySaved();
  if (!initial || initial.length > 1024) return empty;
  try {
    const saved = JSON.parse(initial) as Partial<SavedActivities> | null;
    if (saved?.version !== 1) return empty;
    return {
      version: 1,
      inspected: {
        loose: saved.inspected?.loose === true,
        cracked: saved.inspected?.cracked === true,
      },
      sightings: {
        dogs: boundedCount(saved.sightings?.dogs),
        flowers: boundedCount(saved.sightings?.flowers),
      },
    };
  } catch {
    return empty;
  }
}

export class FieldActivities {
  private readonly saved: SavedActivities;
  private mode: FieldMode = 'inspect';
  private issue: Issue | null = null;
  private inspectionSaved = false;
  private dailyStep = 0;
  private sighting: Sighting | null = null;
  private clearSightings = false;
  private natureFeedback = '';
  private pattern = 0;
  private triedPattern = false;

  constructor(initial?: string) {
    this.saved = readSaved(initial);
  }

  open(mode: FieldMode): void {
    this.mode = mode;
    this.issue = null;
    this.inspectionSaved = false;
    this.dailyStep = 0;
    this.sighting = null;
    this.clearSightings = false;
    this.natureFeedback = '';
    this.pattern = 0;
    this.triedPattern = false;
  }

  getCard(): FieldCard {
    switch (this.mode) {
      case 'inspect': return this.inspectionCard();
      case 'everyday': return this.dailyCard();
      case 'nature': return this.natureCard();
      case 'play': return this.playCard();
    }
  }

  choose(id: string): boolean {
    if (!this.getCard().choices.some(choice => choice.id === id)) return false;
    switch (this.mode) {
      case 'inspect': this.inspect(id); break;
      case 'everyday': this.dailyStep = id === 'restart' ? 0 : this.dailyStep + 1; break;
      case 'nature': this.recordSighting(id); break;
      case 'play': this.matchPattern(id); break;
    }
    return true;
  }

  serialize(): string {
    return JSON.stringify(this.saved);
  }

  private inspectionCard(): FieldCard {
    if (this.issue && this.inspectionSaved) {
      return {
        title: 'Issue saved',
        body: `${ISSUE_LABELS[this.issue]} was added to the local training checklist for review.`,
        hint: 'Only the issue category is saved.',
        choices: [{ id: 'another', label: 'Review more' }],
      };
    }
    if (this.issue) {
      const alreadySaved = this.saved.inspected[this.issue];
      return {
        title: 'Review example',
        body: `${ISSUE_LABELS[this.issue]} selected. Record this sample only if it matches your observation.`,
        hint: alreadySaved ? 'This category is already on your training checklist.' : 'The checklist stores the selected category.',
        choices: [
          { id: 'save', label: alreadySaved ? 'Keep saved' : 'Save issue' },
          { id: 'another', label: 'Change' },
        ],
      };
    }
    const savedCount = Number(this.saved.inspected.loose) + Number(this.saved.inspected.cracked);
    return {
      title: 'Inspect a sample',
      body: 'Outlet faceplate training example. Choose a visible issue to add to the review list.',
      hint: `${savedCount}/2 categories saved locally. Leave electrical evaluation to a qualified person.`,
      choices: [{ id: 'loose', label: 'Loose cover' }, { id: 'cracked', label: 'Crack' }],
    };
  }

  private inspect(id: string): void {
    if (id === 'another') {
      this.issue = null;
      this.inspectionSaved = false;
    } else if (id === 'save' && this.issue) {
      this.saved.inspected[this.issue] = true;
      this.inspectionSaved = true;
    } else if (id === 'loose' || id === 'cracked') {
      this.issue = id;
    }
  }

  private dailyCard(): FieldCard {
    const step = DAILY_STEPS[this.dailyStep];
    if (!step) {
      return {
        title: 'Laundry ready',
        body: 'You worked through the three preparation checks.',
        hint: 'Use the care label for each garment you wash.',
        choices: [{ id: 'restart', label: 'Start again' }],
      };
    }
    const last = this.dailyStep === DAILY_STEPS.length - 1;
    return {
      title: `${this.dailyStep + 1}/${DAILY_STEPS.length}  ${step.title}`,
      body: step.body,
      hint: 'Laundry preparation guide',
      choices: [{ id: 'continue', label: last ? 'Finish' : 'Next step' }],
    };
  }

  private natureCard(): FieldCard {
    if (this.clearSightings) {
      return {
        title: 'Clear sightings?',
        body: 'This clears both counts on this device.',
        hint: 'You can keep your counts and go back.',
        choices: [{ id: 'clear', label: 'Clear counts' }, { id: 'cancel', label: 'Keep counts' }],
      };
    }
    if (this.sighting) {
      const label = this.sighting === 'dogs' ? 'Dog' : 'Flower';
      return {
        title: `${label} sighting`,
        body: `Add one ${label.toLowerCase()} sighting to your private journal?`,
        hint: 'Only the category count is stored. Add sightings you saw yourself.',
        choices: [{ id: 'add', label: 'Add sighting' }, { id: 'cancel', label: 'Cancel' }],
      };
    }
    const { dogs, flowers } = this.saved.sightings;
    const choices: FieldChoice[] = [];
    if (dogs < MAX_SIGHTINGS) choices.push({ id: 'dogs', label: 'Saw a dog' });
    if (flowers < MAX_SIGHTINGS) choices.push({ id: 'flowers', label: 'Saw a flower' });
    if (dogs || flowers) choices.push({ id: 'ask-clear', label: 'Clear…' });
    return {
      title: 'Nature journal',
      body: `Dog sightings: ${dogs}\nFlower sightings: ${flowers}`,
      hint: this.natureFeedback || 'Manually count what you see. Counts stay on this device.',
      choices,
    };
  }

  private recordSighting(id: string): void {
    this.natureFeedback = '';
    if (id === 'dogs' || id === 'flowers') {
      this.sighting = id;
    } else if (id === 'add' && this.sighting) {
      this.saved.sightings[this.sighting]++;
      this.sighting = null;
      this.natureFeedback = 'Sighting added.';
    } else if (id === 'ask-clear') {
      this.clearSightings = true;
    } else {
      if (id === 'clear') {
        this.saved.sightings = { dogs: 0, flowers: 0 };
        this.natureFeedback = 'Counts cleared.';
      }
      this.sighting = null;
      this.clearSightings = false;
    }
  }

  private playCard(): FieldCard {
    const puzzle = PATTERNS[this.pattern];
    if (!puzzle) {
      return {
        title: 'All cards matched',
        body: 'You found a match for all three field patterns.',
        hint: 'Play again at your own pace.',
        choices: [{ id: 'replay', label: 'Play again' }],
      };
    }
    return {
      title: `Field patterns ${this.pattern + 1}/${PATTERNS.length}`,
      body: `${puzzle.target}\nPick the card with the same shapes.`,
      hint: this.triedPattern ? 'Try the same shapes in the same order.' : puzzle.hint,
      choices: puzzle.options.map((label, index) => ({ id: `match-${index}`, label })),
    };
  }

  private matchPattern(id: string): void {
    if (id === 'replay') {
      this.pattern = 0;
      this.triedPattern = false;
      return;
    }
    const puzzle = PATTERNS[this.pattern];
    this.triedPattern = id !== `match-${puzzle.answer}`;
    if (!this.triedPattern) this.pattern++;
  }
}
