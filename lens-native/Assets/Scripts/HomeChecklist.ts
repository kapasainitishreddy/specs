import type { ModeCard } from './FieldModesUI';

type Stock = 'needed' | 'bought' | 'stocked';
type Machine = 'washer' | 'dryer';
type Grocery = { id: string; name: string; status: Stock; updatedAt: number };
type Laundry = { id: Machine; appliance: Machine; startedAt: number; dueAt: number };
type Place = { id: string; name: string; where: string; savedAt: number };
type Home = { version: 1; groceries: Grocery[]; laundry: Laundry[]; places: Place[] };
type HomeAction =
  | { type: 'grocery-set'; name: string; status: Stock; expected?: Stock }
  | { type: 'laundry-start'; appliance: Machine; minutes: number }
  | { type: 'laundry-finish'; appliance: Machine; expected: number }
  | { type: 'place-save'; name: string; where: string };
export type HomeTransport = (action?: HomeAction) => Promise<{ home?: unknown }>;
type View = 'home' | 'groceries' | 'grocery' | 'laundry' | 'machine' | 'places';

const ITEMS = ['Eggs', 'Milk', 'Bread'];
const PLACES = ['Kitchen counter', 'Entry table', 'Nightstand', 'Desk'];
const DURATIONS = [15, 30, 45, 60];
const NEXT_STOCK: Record<Stock, { status: Stock; label: string }> = {
  needed: { status: 'bought', label: 'Bought' },
  bought: { status: 'stocked', label: 'Restocked' },
  stocked: { status: 'needed', label: 'Running low' }
};
const STOCK_LABEL: Record<Stock, string> = { needed: 'To buy', bought: 'Bought', stocked: 'Stocked' };
const GLASSES = 'SPECS glasses';

function emptyHome(): Home { return { version: 1, groceries: [], laundry: [], places: [] }; }

function readHome(input: unknown): Home {
  const data = input as Partial<Home> | undefined;
  if (data?.version !== 1 || !Array.isArray(data.groceries) || !Array.isArray(data.laundry) || !Array.isArray(data.places)) {
    throw new Error('The household checklist could not be read.');
  }
  return {
    version: 1,
    groceries: data.groceries.slice(0, 80).filter(row => typeof row?.name === 'string' && typeof row.id === 'string'
      && (row.status === 'needed' || row.status === 'bought' || row.status === 'stocked')),
    laundry: data.laundry.slice(0, 2).filter(row => (row?.appliance === 'washer' || row?.appliance === 'dryer') && Number.isFinite(row.dueAt) && Number.isFinite(row.startedAt)),
    places: data.places.slice(0, 80).filter(row => typeof row?.name === 'string' && typeof row.id === 'string' && typeof row.where === 'string' && Number.isFinite(row.savedAt))
  };
}

function put<T extends { id: string }>(rows: T[], row: T): T[] {
  if (rows.some(item => item.id === row.id)) return rows.map(item => item.id === row.id ? row : item);
  if (rows.length >= 80) throw new Error('The list is full. Remove an unused entry in the companion.');
  return [...rows, row];
}

function applyLocal(home: Home, action: HomeAction, now: number): Home {
  switch (action.type) {
    case 'grocery-set':
      return { ...home, groceries: put(home.groceries, { id: action.name.toLowerCase(), name: action.name, status: action.status, updatedAt: now }) };
    case 'laundry-start':
      if (home.laundry.some(item => item.appliance === action.appliance)) throw new Error('Finish the active timer first.');
      return { ...home, laundry: put(home.laundry, { id: action.appliance, appliance: action.appliance, startedAt: now, dueAt: now + action.minutes * 60000 }) };
    case 'laundry-finish':
      return { ...home, laundry: home.laundry.filter(item => item.appliance !== action.appliance) };
    case 'place-save':
      return { ...home, places: put(home.places, { id: action.name.toLowerCase(), name: action.name, where: action.where, savedAt: now }) };
  }
}

export class HomeChecklist {
  private data = emptyHome();
  private view: View = 'home';
  private selected = '';
  private machine: Machine = 'washer';
  private pending = false;
  private status = '';
  private localReadable = true;
  private readonly persist: (data: string) => void;
  private readonly shared?: HomeTransport;

  constructor(saved: string | undefined, persist: (data: string) => void, shared?: HomeTransport) {
    this.persist = persist;
    this.shared = shared;
    if (saved && !shared) {
      try { this.data = readHome(JSON.parse(saved)); }
      catch { this.localReadable = false; this.status = 'Saved data could not be read. It was left in place.'; }
    }
  }

  open(): Promise<void> {
    this.view = 'home';
    return this.shared ? this.sync() : Promise.resolve();
  }

  back(): boolean {
    if (this.view === 'home') return false;
    this.view = this.view === 'grocery' ? 'groceries' : this.view === 'machine' ? 'laundry' : 'home';
    if (this.localReadable) this.status = '';
    return true;
  }

  private grocery(): Grocery | undefined {
    return this.data.groceries.find(item => item.id === this.selected.toLowerCase());
  }

  private load(): Laundry | undefined {
    return this.data.laundry.find(item => item.appliance === this.machine);
  }

  async choose(id: string, now: number): Promise<void> {
    if (this.pending) return;
    if (this.localReadable) this.status = '';
    if (this.view === 'home') {
      if (id === 'groceries' || id === 'laundry' || id === 'places') this.view = id;
      if (id === 'sync' && this.shared) await this.sync();
    } else if (this.view === 'groceries' && ITEMS.includes(id)) {
      this.selected = id;
      this.view = 'grocery';
    } else if (this.view === 'grocery' && id === 'update-stock') {
      const previous = this.grocery();
      const status = previous ? NEXT_STOCK[previous.status].status : 'needed';
      await this.save({ type: 'grocery-set', name: this.selected, status, expected: previous?.status }, now, STOCK_LABEL[status]);
    } else if (this.view === 'laundry' && (id === 'washer' || id === 'dryer')) {
      this.machine = id;
      this.view = 'machine';
    } else if (this.view === 'machine') {
      const load = this.load();
      if (id === 'finish' && load) {
        await this.save({ type: 'laundry-finish', appliance: this.machine, expected: load.startedAt }, now, 'Timer finished.');
      } else if (!load && DURATIONS.map(String).includes(id)) {
        await this.save({ type: 'laundry-start', appliance: this.machine, minutes: Number(id) }, now, 'Timer started.');
      }
    } else if (this.view === 'places' && PLACES.includes(id)) {
      await this.save({ type: 'place-save', name: GLASSES, where: id }, now, this.shared ? 'Saved to your paired checklist.' : 'Saved on this Lens.');
    }
  }

  private async sync(): Promise<void> {
    if (!this.shared) return;
    this.pending = true;
    try {
      this.data = readHome((await this.shared()).home);
      this.status = 'Paired checklist is up to date.';
    } catch { this.status = 'Could not load the paired checklist. Try Sync again.'; }
    finally { this.pending = false; }
  }

  private async save(action: HomeAction, now: number, message: string): Promise<void> {
    if (!this.localReadable && !this.shared) return;
    this.pending = true;
    try {
      if (this.shared) this.data = readHome((await this.shared(action)).home);
      else {
        const next = applyLocal(this.data, action, now);
        this.persist(JSON.stringify(next));
        this.data = next;
      }
      this.status = message;
    } catch {
      this.status = this.shared ? 'The change could not be confirmed. Sync before retrying.' : 'The change could not be saved on this Lens.';
    } finally { this.pending = false; }
  }

  card(now: number): ModeCard {
    const card = this.currentCard(now);
    return this.pending
      ? { ...card, hint: 'Checking the paired checklist…', choices: [] }
      : { ...card, hint: this.status || card.hint };
  }

  private currentCard(now: number): ModeCard {
    switch (this.view) {
      case 'home': {
        const due = this.data.laundry.filter(item => item.dueAt <= now).length;
        const needed = this.data.groceries.filter(item => item.status === 'needed').length;
        return {
          title: 'SPECS Home',
          body: `${needed} to buy · ${due} laundry timers ready.`,
          hint: this.shared ? 'Paired checklist.' : 'Saved on this Lens. Use the phone companion for calendar alerts.',
          choices: [
            { id: 'groceries', label: 'Groceries' }, { id: 'laundry', label: 'Laundry' }, { id: 'places', label: 'Remember' },
            ...(this.shared ? [{ id: 'sync', label: 'Sync' }] : [])
          ]
        };
      }
      case 'groceries': {
        const needed = this.data.groceries.filter(row => row.status === 'needed').map(row => row.name).slice(0, 5);
        return {
          title: 'Groceries',
          body: needed.length ? `To buy: ${needed.join(', ')}` : 'Nothing on your shopping list.',
          hint: 'Choose a kitchen item.',
          choices: ITEMS.map(name => ({ id: name, label: name }))
        };
      }
      case 'grocery': {
        const status = this.grocery()?.status;
        return {
          title: this.selected,
          body: status ? STOCK_LABEL[status] : 'No stock status saved.',
          hint: 'Confirm when the item changes.',
          choices: [{ id: 'update-stock', label: status ? NEXT_STOCK[status].label : 'Running low' }]
        };
      }
      case 'laundry':
        return {
          title: 'Laundry',
          body: 'Choose a machine to start or check its timer.',
          hint: 'Timers use the duration you set.',
          choices: [{ id: 'washer', label: 'Washer' }, { id: 'dryer', label: 'Dryer' }]
        };
      case 'machine': {
        const load = this.load();
        const minutes = load ? Math.ceil((load.dueAt - now) / 60000) : 0;
        return {
          title: this.machine === 'washer' ? 'Washer' : 'Dryer',
          body: load ? (minutes > 0 ? `${minutes} min left.` : 'Ready to check.') : 'How long is this load?',
          hint: load ? 'Finish the timer when you handle the load.' : 'Pick a duration in minutes.',
          choices: load ? [{ id: 'finish', label: 'Finish' }] : DURATIONS.map(value => ({ id: String(value), label: `${value} min` }))
        };
      }
      case 'places': {
        const glasses = this.data.places.find(row => row.id === GLASSES.toLowerCase());
        return {
          title: 'Remember glasses',
          body: glasses ? `Last saved: ${glasses.where}` : 'No place saved for your glasses yet.',
          hint: glasses ? `Saved ${new Date(glasses.savedAt).toLocaleTimeString()}. Choose a place to update.` : 'Choose where you set them down.',
          choices: PLACES.map(name => ({ id: name, label: name }))
        };
      }
    }
  }
}
