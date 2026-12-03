import { emptyHome, readHome, updateHome, laundryCalendar, HOME_STORAGE_KEY, HOME_PAIRING_KEY } from './modules/household.js';

const byId = id => document.getElementById(id);
const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const tokenPattern = /^[0-9a-f]{48}$/;
const endpoint = '/api/household';
let home = emptyHome();
let token = '';
let filter = 'needed';
let busy = false;
let revision = 0;
let storageReadable = true;
const notifying = new Set();

function showStatus(message = '', error = false) {
  const node = byId('home-status');
  node.textContent = message;
  node.hidden = !message;
  node.classList.toggle('error', error);
}

function select(value) {
  filter = value;
  renderGroceries();
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function control(text, action, className = 'secondary', accessibleName) {
  const node = element('button', text, className);
  node.type = 'button';
  if (accessibleName) node.setAttribute('aria-label', accessibleName);
  node.addEventListener('click', action);
  return node;
}

function record(name, detail) {
  const row = element('li', '', 'record');
  const text = element('div', '', 'record-label');
  const meta = element('small', detail);
  text.append(element('strong', name), meta);
  const buttons = element('div', '', 'record-actions');
  row.append(text, buttons);
  return { row, buttons, meta };
}

function renderGroceries() {
  const entries = home.groceries.filter(item => item.status === filter);
  for (const tab of document.querySelectorAll('[data-filter]')) {
    const status = tab.dataset.filter;
    tab.setAttribute('aria-pressed', String(status === filter));
    byId(`count-${status}`).textContent = home.groceries.filter(item => item.status === status).length;
  }
  const phases = {
    needed: ['On your list', 'Bought', 'bought'],
    bought: ['Ready to put away', 'Restocked', 'stocked'],
    stocked: ['In stock', 'Running low', 'needed']
  };
  byId('grocery-list').replaceChildren(...entries.map(item => {
    const [detail, actionText, status] = phases[item.status];
    const { row, buttons } = record(item.name, detail);
    buttons.append(control(actionText, async () => {
      if (await commit({ type: 'grocery-set', name: item.name, status, expected: item.status }, `${item.name} moved to ${status === 'needed' ? 'To buy' : status === 'stocked' ? 'Stocked' : 'Bought'}.`)) {
        document.querySelector(`[data-filter="${filter}"]`)?.focus();
      }
    }, 'secondary', `${actionText} · ${item.name}`));
    buttons.append(removeControl(item.name, { type: 'grocery-remove', id: item.id, expected: item.updatedAt }, byId('grocery-form').elements.name));
    return row;
  }));
  const empty = byId('grocery-empty');
  empty.textContent = { needed: 'Nothing to buy. Add an item when you’re running low.',
    bought: 'Items you buy will appear here until you put them away.', stocked: 'Add stocked items or mark bought items as restocked.' }[filter];
  empty.hidden = entries.length > 0;
}

function removeControl(name, action, focusTarget) {
  const button = control('Remove', async () => {
    if (button.dataset.confirming !== 'true') {
      button.dataset.confirming = 'true';
      button.textContent = 'Confirm remove';
      button.setAttribute('aria-label', `Confirm remove ${name}`);
      return;
    }
    if (await commit(action, `${name} removed.`)) focusTarget.focus();
  }, 'text-button', `Remove ${name}`);
  button.addEventListener('blur', () => {
    delete button.dataset.confirming;
    button.textContent = 'Remove';
    button.setAttribute('aria-label', `Remove ${name}`);
  });
  return button;
}

function machineLabel(item) { return item.appliance === 'washer' ? 'Washer' : 'Dryer'; }

function renderLaundry() {
  const entries = home.laundry.slice().sort((a, b) => a.dueAt - b.dueAt);
  byId('laundry-list').replaceChildren(...entries.map(item => {
    const machine = machineLabel(item);
    const { row, buttons, meta } = record(machine, '');
    meta.dataset.dueAt = item.dueAt;
    buttons.append(
      control('Add to calendar', () => downloadReminder(item), 'text-button', `Add ${machine.toLowerCase()} alert to calendar`),
      control('Finish', async () => {
        if (await commit({ type: 'laundry-finish', appliance: item.appliance, expected: item.startedAt }, `${machine} timer finished.`)) {
          byId('laundry-form').elements.appliance.focus();
        }
      }, 'secondary', `Finish ${machine.toLowerCase()} timer`)
    );
    return row;
  }));
  byId('laundry-empty').hidden = entries.length > 0;
  updateTimers();
}

function renderPlaces() {
  const entries = home.places.slice().sort((a, b) => b.savedAt - a.savedAt);
  const form = byId('place-form');
  byId('place-list').replaceChildren(...entries.map(item => {
    const { row, buttons, meta } = record(item.name, `Saved ${dateTime.format(item.savedAt)}`);
    meta.before(element('span', item.where, 'saved-place'));
    buttons.append(control('Update', () => {
      form.elements.name.value = item.name;
      form.elements.where.value = item.where;
      form.elements.where.focus();
      form.elements.where.select();
    }, 'secondary', `Update ${item.name}`));
    buttons.append(removeControl(item.name, { type: 'place-remove', id: item.id, expected: item.savedAt }, form.elements.where));
    return row;
  }));
  byId('place-empty').hidden = entries.length > 0;
}

function render() {
  renderGroceries();
  renderLaundry();
  renderPlaces();
  renderPairing();
}

function downloadReminder(item) {
  const url = URL.createObjectURL(new Blob([laundryCalendar(item)], { type: 'text/calendar;charset=utf-8' }));
  const link = element('a');
  link.href = url;
  link.download = `specs-${item.appliance}-reminder.ics`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function updateTimers() {
  const now = Date.now();
  for (const label of document.querySelectorAll('[data-due-at]')) {
    const dueAt = Number(label.dataset.dueAt);
    const minutes = Math.ceil((dueAt - now) / 60000);
    label.textContent = minutes <= 0 ? 'Ready to check' : `${minutes} min left · ${dateTime.format(dueAt)}`;
    label.classList.toggle('due', minutes <= 0);
  }
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    for (const item of home.laundry) if (item.dueAt <= now) void notify(item);
  }
}

async function notify(item) {
  const tag = `specs-home-laundry-${item.appliance}-${item.startedAt}`;
  if (notifying.has(tag)) return;
  notifying.add(tag);
  try {
    const reminderKey = 'specs.home.laundry-notices';
    const seen = JSON.parse(localStorage.getItem(reminderKey) || '[]');
    if (seen.includes(tag)) return;
    const service = await navigator.serviceWorker.getRegistration();
    if (!service?.active) { notifying.delete(tag); return; }
    await service.showNotification(item.appliance === 'washer' ? 'Move the laundry' : 'Take out the laundry', {
      body: 'Your SPECS Home laundry timer is ready to check.',
      tag,
      icon: '/icon.svg'
    });
    localStorage.setItem(reminderKey, JSON.stringify([...seen.slice(-19), tag]));
  } catch {
    // The timer remains visible when the OS, site or browser blocks notifications.
  }
}

function localHome() {
  const raw = localStorage.getItem(HOME_STORAGE_KEY);
  return raw ? readHome(JSON.parse(raw)) : emptyHome();
}

function writeLocal(value) {
  localStorage.setItem(HOME_STORAGE_KEY, JSON.stringify(value));
}

async function request(method, bearer, data) {
  const headers = {};
  if (bearer) headers.Authorization = `Bearer ${bearer}`;
  if (data !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(endpoint, {
    method, headers, cache: 'no-store',
    body: data === undefined ? undefined : JSON.stringify(data),
    signal: AbortSignal.timeout(8000)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(result.error || 'The SPECS server could not save this change.'), { home: result.home });
  return result;
}

function acceptShared(value) {
  home = readHome(value);
  try { writeLocal(home); }
  catch { showStatus('This browser cannot cache shared data. The saved copy is on the SPECS server.', true); }
}

async function commit(action, message) {
  if (busy) return false;
  if (!storageReadable && !token) { showStatus('Browser storage is unavailable. The change was not saved.', true); return false; }
  busy = true;
  revision++;
  try {
    if (token) {
      acceptShared((await request('PATCH', token, action)).home);
    } else {
      const latest = updateHome(localHome(), action);
      writeLocal(latest);
      home = latest;
    }
    showStatus(message);
    return true;
  } catch (error) {
    if (token && error.home) acceptShared(error.home);
    const message = token && ['TypeError', 'TimeoutError'].includes(error.name)
      ? 'The paired server is unavailable. Reconnect to save changes.' : error.message;
    showStatus(message || 'The change could not be saved.', true);
    return false;
  } finally {
    busy = false;
    render();
  }
}

function renderPairing() {
  const paired = !!token;
  byId('storage-note').textContent = paired ? 'Saved to your paired SPECS server.' : 'Saved on this browser. No camera or microphone access.';
  byId('pair-button').textContent = paired ? 'Paired devices' : 'Pair devices';
  byId('create-pair').hidden = paired;
  byId('disconnect-pair').hidden = !paired;
  byId('remove-shared').hidden = !paired;
  byId('pair-link-box').hidden = !paired;
  if (paired) byId('pair-link').value = `${location.origin}/home.html#home=${token}`;
}

async function refreshShared() {
  if (!token || busy || document.hidden) return;
  const currentToken = token;
  const queryRevision = ++revision;
  try {
    const result = await request('GET', currentToken);
    if (token !== currentToken || revision !== queryRevision) return;
    const incoming = readHome(result.home);
    if (JSON.stringify(incoming) !== JSON.stringify(home)) {
      acceptShared(incoming);
      render();
    }
  } catch {
    // Continue showing the cached copy. A save attempt reports an explicit connection error.
  }
}

async function joinShared(linkToken) {
  busy = true;
  revision++;
  try {
    const payload = await request('GET', linkToken);
    const snapshot = readHome(payload.home);
    if (!token && (home.groceries.length || home.laundry.length || home.places.length)) {
      // Retain the previous local checklist if this browser later disconnects.
      localStorage.setItem(`${HOME_STORAGE_KEY}.before-pair`, JSON.stringify(home));
    }
    localStorage.setItem(HOME_PAIRING_KEY, linkToken);
    token = linkToken;
    acceptShared(snapshot);
    showStatus('This browser is paired with your household.');
  } catch (error) {
    showStatus(error.message || 'Could not open this pairing link.', true);
  } finally {
    busy = false;
    render();
  }
}

byId('grocery-form').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const value = new FormData(form);
  if (await commit({ type: 'grocery-set', name: value.get('name'), status: value.get('status') }, 'Grocery item saved.')) {
    select(value.get('status'));
    form.elements.name.value = '';
    form.elements.name.focus();
  }
});

byId('laundry-form').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const value = new FormData(form);
  if (await commit({ type: 'laundry-start', appliance: value.get('appliance'), minutes: Number(value.get('minutes')) }, 'Laundry timer started.')) {
    form.elements.minutes.focus();
  }
});

byId('place-form').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const value = new FormData(form);
  if (await commit({ type: 'place-save', name: value.get('name'), where: value.get('where') }, 'Last place saved.')) {
    form.elements.where.value = '';
    form.elements.where.focus();
  }
});

for (const button of document.querySelectorAll('[data-filter]')) button.addEventListener('click', () => select(button.dataset.filter));

byId('pair-button').addEventListener('click', () => byId('pair-dialog').showModal());
byId('create-pair').addEventListener('click', async () => {
  if (busy || !storageReadable) return;
  busy = true;
  revision++;
  const status = byId('pair-status');
  status.textContent = 'Creating your link…';
  try {
    const result = await request('POST', '', { home: localHome() });
    if (!tokenPattern.test(result.token || '')) throw new Error('The SPECS server returned an invalid link.');
    localStorage.setItem(HOME_PAIRING_KEY, result.token);
    token = result.token;
    acceptShared(result.home);
    status.textContent = 'Ready to pair another device.';
  } catch (error) {
    status.textContent = error.message || 'The private link could not be created.';
  } finally {
    busy = false;
    render();
  }
});

byId('copy-link').addEventListener('click', async () => {
  const input = byId('pair-link');
  try {
    await navigator.clipboard.writeText(input.value);
    byId('pair-status').textContent = 'Private link copied.';
  } catch {
    input.focus();
    input.select();
    byId('pair-status').textContent = 'Copy the selected link.';
  }
});

byId('disconnect-pair').addEventListener('click', () => {
  if (busy) return;
  try {
    const beforePair = localStorage.getItem(`${HOME_STORAGE_KEY}.before-pair`);
    const snapshot = beforePair ? readHome(JSON.parse(beforePair)) : home;
    writeLocal(snapshot);
    localStorage.removeItem(HOME_PAIRING_KEY);
    localStorage.removeItem(`${HOME_STORAGE_KEY}.before-pair`);
    revision++;
    token = '';
    home = snapshot;
    byId('pair-status').textContent = 'This browser is disconnected. The private link still works on your other devices.';
    render();
  } catch { byId('pair-status').textContent = 'Could not disconnect this browser.'; }
});

const removeSharedButton = byId('remove-shared');
removeSharedButton.addEventListener('click', async () => {
  if (busy || !token) return;
  const status = byId('pair-status');
  if (removeSharedButton.dataset.confirming !== 'true') {
    removeSharedButton.dataset.confirming = 'true';
    removeSharedButton.textContent = 'Confirm removal';
    status.textContent = 'This will turn off the link for every device and keep a copy in this browser.';
    return;
  }
  busy = true;
  revision++;
  try {
    writeLocal(home);
    await request('DELETE', token);
    token = '';
    localStorage.removeItem(HOME_PAIRING_KEY);
    localStorage.removeItem(`${HOME_STORAGE_KEY}.before-pair`);
    status.textContent = 'Shared copy removed. This browser kept its checklist.';
  } catch (error) { status.textContent = error.message || 'Could not remove the shared copy.'; }
  finally {
    busy = false;
    renderPairing();
  }
});
removeSharedButton.addEventListener('blur', () => {
  delete removeSharedButton.dataset.confirming;
  removeSharedButton.textContent = 'Remove shared copy';
});

const alertButton = byId('allow-reminders');
if (window.isSecureContext && typeof Notification !== 'undefined' && 'serviceWorker' in navigator) {
  alertButton.hidden = Notification.permission === 'granted';
  alertButton.addEventListener('click', async () => {
    try {
      const result = await Notification.requestPermission();
      alertButton.hidden = result === 'granted';
      showStatus(result === 'granted' ? 'Browser alerts are enabled while this page is open.' : 'Alerts are unavailable. You can still add a timer to your calendar.', result !== 'granted');
      updateTimers();
    } catch {
      showStatus('Browser alerts are unavailable. You can still add a timer to your calendar.', true);
    }
  });
}

function usePairingFragment() {
  const link = /^#home=([0-9a-f]{48})$/.exec(location.hash)?.[1];
  if (!link) return false;
  if (busy) {
    showStatus('This browser is saving a change. Reload this link when it finishes.', true);
    return true;
  }
  history.replaceState(null, '', location.pathname + location.search);
  if (link !== token) void joinShared(link);
  else void refreshShared();
  return true;
}

try {
  home = localHome();
  const linked = localStorage.getItem(HOME_PAIRING_KEY);
  if (tokenPattern.test(linked || '')) token = linked;
} catch {
  storageReadable = false;
  showStatus('The browser could not read your saved checklist. Your saved data was left in place.', true);
}
render();
if (!usePairingFragment()) void refreshShared();
window.addEventListener('hashchange', usePairingFragment);
window.addEventListener('storage', event => {
  if (event.key === HOME_PAIRING_KEY) location.reload();
  else if (!token && event.key === HOME_STORAGE_KEY && !busy) {
    try { home = localHome(); render(); }
    catch { showStatus('The browser could not refresh this checklist.', true); }
  }
});
document.addEventListener('visibilitychange', () => { updateTimers(); void refreshShared(); });
setInterval(updateTimers, 1000);
setInterval(() => { void refreshShared(); }, 12000);
if ('serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js').catch(() => {});
