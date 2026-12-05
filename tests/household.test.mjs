import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { emptyHome, readHome, updateHome, laundryCalendar } from '../src/modules/household.js';
import { householdRoute } from '../household-api.mjs';

test('shopping keeps one entry through low, bought, stocked and low again', () => {
  let home = emptyHome();
  for (const status of ['needed', 'bought', 'stocked', 'needed']) {
    home = updateHome(home, { type: 'grocery-set', name: '  Eggs  ', status });
    assert.deepEqual(home.groceries.map(item => [item.name, item.status]), [['Eggs', status]]);
  }
  const unchanged = updateHome(home, { type: 'grocery-set', name: 'EGGS', status: 'needed' });
  assert.equal(unchanged, home);
  assert.throws(() => updateHome(home, { type: 'grocery-set', name: 'Eggs', status: 'stocked', expected: 'bought' }), /changed/);
});

test('saved places have a manual destination and timestamp, and can be updated', () => {
  let home = updateHome(emptyHome(), { type: 'place-save', name: 'SPECS glasses', where: 'Entry table' }, 1000);
  home = updateHome(home, { type: 'place-save', name: 'SPECS glasses', where: 'Desk' }, 3000);
  const restored = readHome(JSON.parse(JSON.stringify(home)));
  assert.deepEqual(restored.places, [{ id: 'specs glasses', name: 'SPECS glasses', where: 'Desk', savedAt: 3000 }]);
});

test('laundry keeps its deadline across reload and exports an alarm at that time', () => {
  const start = Date.UTC(2026, 11, 3, 15, 0);
  const active = updateHome(emptyHome(), { type: 'laundry-start', appliance: 'washer', minutes: 45 }, start);
  assert.throws(() => updateHome(active, { type: 'laundry-start', appliance: 'washer', minutes: 60 }), /active timer/);
  const [timer] = readHome(JSON.parse(JSON.stringify(active))).laundry;
  assert.equal(timer.dueAt, Date.UTC(2026, 11, 3, 15, 45));
  assert.match(laundryCalendar(timer), /DTSTART:20261203T154500Z\r\n/);
  assert.match(laundryCalendar(timer), /BEGIN:VALARM\r\nACTION:DISPLAY\r\nTRIGGER:PT0S/);
  assert.deepEqual(updateHome(active, { type: 'laundry-finish', appliance: 'washer' }).laundry, []);
});

test('two paired clients see saved places and grocery updates without losing concurrent actions', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'specs-household-test-'));
  const server = createServer(householdRoute(
    directory,
    async req => {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      return JSON.parse(Buffer.concat(chunks).toString());
    },
    (res, status, payload) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(payload)); }
  ));
  try {
    await new Promise((resolve, reject) => server.listen(0, '127.0.0.1', resolve).once('error', reject));
    const url = `http://127.0.0.1:${server.address().port}/api/household`;
    assert.equal((await fetch(url)).status, 401);
    const result = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    assert.equal(result.status, 201);
    const { token } = await result.json();
    const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    const changes = await Promise.all([
      fetch(url, { method: 'PATCH', headers, body: JSON.stringify({ type: 'place-save', name: 'Glasses', where: 'Kitchen counter' }) }),
      fetch(url, { method: 'PATCH', headers, body: JSON.stringify({ type: 'grocery-set', name: 'Milk', status: 'needed' }) })
    ]);
    assert.deepEqual(changes.map(response => response.status), [200, 200]);
    for (const response of changes) await response.json();
    const { home } = await (await fetch(url, { headers })).json();
    assert.equal(home.places[0].where, 'Kitchen counter');
    assert.equal(home.groceries[0].name, 'Milk');
    assert.equal((await fetch(url, { headers: { Authorization: `Bearer ${'0'.repeat(48)}` } })).status, 404);
    assert.equal((await readdir(directory)).some(name => name.includes(token)), false);
    assert.equal((await fetch(url, { method: 'DELETE', headers })).status, 200);
    assert.equal((await fetch(url, { headers })).status, 404);
  } finally {
    await new Promise(resolve => server.close(resolve));
    await rm(directory, { recursive: true, force: true });
  }
});
