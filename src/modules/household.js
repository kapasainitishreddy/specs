const STOCK = new Set(['needed', 'bought', 'stocked']);
const APPLIANCES = new Set(['washer', 'dryer']);
const MAX_RECORDS = 80;

export const HOME_STORAGE_KEY = 'specs.home.v1';
export const HOME_PAIRING_KEY = 'specs.home.pairing.v1';

export function emptyHome() {
  return { version: 1, groceries: [], laundry: [], places: [] };
}

export class HomeInputError extends Error {}

function label(value, field, length) {
  const cleaned = typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
  if (!cleaned || cleaned.length > length) throw new HomeInputError(`${field} must be 1–${length} characters.`);
  return cleaned;
}

function key(name) {
  return name.normalize('NFKC').toLocaleLowerCase('en-US');
}

function stamp(value) {
  if (!Number.isSafeInteger(value) || value < 0 || value > 8.64e15) throw new HomeInputError('Invalid saved time.');
  return value;
}

function records(values, parse) {
  if (!Array.isArray(values) || values.length > MAX_RECORDS) throw new HomeInputError('Invalid household records.');
  const result = values.map(parse);
  if (new Set(result.map(row => row.id)).size !== result.length) throw new HomeInputError('Duplicate household entries.');
  return result;
}

function grocery(record) {
  const name = label(record?.name, 'Grocery name', 48);
  if (!STOCK.has(record?.status)) throw new HomeInputError('Choose a valid grocery status.');
  return { id: key(name), name, status: record.status, updatedAt: stamp(record.updatedAt) };
}

function load(record) {
  if (!APPLIANCES.has(record?.appliance)) throw new HomeInputError('Choose washer or dryer.');
  const startedAt = stamp(record.startedAt);
  const dueAt = stamp(record.dueAt);
  if (dueAt <= startedAt || dueAt - startedAt > 360 * 60000) throw new HomeInputError('Invalid laundry duration.');
  return { id: record.appliance, appliance: record.appliance, startedAt, dueAt };
}

function place(record) {
  const name = label(record?.name, 'Item name', 48);
  return { id: key(name), name, where: label(record.where, 'Saved place', 96), savedAt: stamp(record.savedAt) };
}

export function readHome(value) {
  if (value?.version !== 1) throw new HomeInputError('This household save could not be read.');
  return {
    version: 1,
    groceries: records(value.groceries, grocery),
    laundry: records(value.laundry, load),
    places: records(value.places, place)
  };
}

function put(rows, item) {
  const existing = rows.some(row => row.id === item.id);
  if (!existing && rows.length >= MAX_RECORDS) throw new HomeInputError('This list is full. Remove an unused entry.');
  return existing ? rows.map(row => row.id === item.id ? item : row) : [...rows, item];
}

function assertSame(previous, expected, field) {
  if (expected !== undefined && previous?.[field] !== expected) {
    throw new HomeInputError('That entry changed on another device. The latest version is shown.');
  }
}

export function updateHome(home, action, now = Date.now()) {
  if (!action || typeof action !== 'object') throw new HomeInputError('Choose a household action.');
  switch (action.type) {
    case 'grocery-set': {
      const item = grocery({ name: action.name, status: action.status, updatedAt: now });
      const previous = home.groceries.find(row => row.id === item.id);
      assertSame(previous, action.expected, 'status');
      if (previous?.status === item.status) return home;
      return { ...home, groceries: put(home.groceries, item) };
    }
    case 'grocery-remove': {
      const previous = home.groceries.find(row => row.id === action.id);
      assertSame(previous, action.expected, 'updatedAt');
      return { ...home, groceries: home.groceries.filter(row => row.id !== action.id) };
    }
    case 'laundry-start': {
      if (!Number.isInteger(action.minutes) || action.minutes < 1 || action.minutes > 360) {
        throw new HomeInputError('Enter a whole number from 1 to 360 minutes.');
      }
      const item = load({ appliance: action.appliance, startedAt: now, dueAt: now + action.minutes * 60000 });
      if (home.laundry.some(row => row.id === item.id)) {
        throw new HomeInputError('Finish the active timer before starting another on this machine.');
      }
      return { ...home, laundry: put(home.laundry, item) };
    }
    case 'laundry-finish': {
      const previous = home.laundry.find(row => row.appliance === action.appliance);
      assertSame(previous, action.expected, 'startedAt');
      return { ...home, laundry: home.laundry.filter(row => row.appliance !== action.appliance) };
    }
    case 'place-save': {
      const item = place({ name: action.name, where: action.where, savedAt: now });
      return { ...home, places: put(home.places, item) };
    }
    case 'place-remove': {
      const previous = home.places.find(row => row.id === action.id);
      assertSame(previous, action.expected, 'savedAt');
      return { ...home, places: home.places.filter(row => row.id !== action.id) };
    }
    default:
      throw new HomeInputError('Unknown household action.');
  }
}

export function laundryCalendar(item) {
  const isoTime = time => new Date(time).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const title = item.appliance === 'washer' ? 'Move the laundry' : 'Take out the laundry';
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SPECS//Home//EN',
    'BEGIN:VEVENT', `UID:${item.appliance}-${item.startedAt}@specs.home`,
    `DTSTAMP:${isoTime(item.startedAt)}`, `DTSTART:${isoTime(item.dueAt)}`, `SUMMARY:${title}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0S', `DESCRIPTION:${title}`,
    'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''
  ].join('\r\n');
}
