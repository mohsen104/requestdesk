import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createFixtureServer } from './server.mjs';

test('frozen HTTP contract, deterministic failures, and local browser access', async t => {
  const server = createFixtureServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(() => new Promise(resolveClose => server.close(resolveClose)));
  const get = path => fetch(`${base}${path}`);
  const patch = (id, body) => fetch(`${base}/api/requests/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const reset = () => fetch(`${base}/api/reset`, { method: 'POST' });

  const health = await get('/api/health');
  assert.deepEqual(await health.json(), { ok: true });
  assert.equal(health.headers.get('cache-control'), 'no-store');

  const localhostHealth = await fetch(`http://localhost:${server.address().port}/api/health`);
  assert.deepEqual(await localhostHealth.json(), { ok: true });

  const { items: initial } = await (await get('/api/requests')).json();
  assert.deepEqual(initial.map(item => item.id), ['R101', 'R102', 'R103', 'R104', 'R105', 'R106']);
  assert.equal(initial.filter(item => item.status === 'new').length, 5);
  assert.equal('body' in initial[0], false);

  const order = [];
  await Promise.all([
    get('/api/requests/R101').then(async r => { order.push((await r.json()).item.id); }),
    get('/api/requests/R102').then(async r => { order.push((await r.json()).item.id); }),
  ]);
  assert.deepEqual(order, ['R102', 'R101']);

  const invalid = await patch('R102', { status: 'resolved', reply: ' \n\t ' });
  assert.equal(invalid.status, 422);
  assert.equal((await invalid.json()).error.code, 'NOTE_REQUIRED');

  const note = '  یادداشت آزمایشی  ';
  const started = performance.now();
  const failed = await patch('R102', { status: 'resolved', reply: note });
  assert.ok(performance.now() - started >= 950, 'save exposes the promised delay');
  assert.equal(failed.status, 503);
  assert.equal((await failed.json()).error.code, 'TEMPORARY_FAILURE');
  const { item: unchanged } = await (await get('/api/requests/R102')).json();
  assert.equal(unchanged.status, 'new');
  assert.equal(unchanged.reply, '');

  const saved = await patch('R102', { status: 'resolved', reply: note });
  assert.equal(saved.status, 200);
  const { item: savedBody } = await saved.json();
  assert.equal(savedBody.reply, note);
  assert.equal(savedBody.status, 'resolved');
  assert.deepEqual((await (await get('/api/requests/R102')).json()).item, savedBody);
  const { items: listAfterSave } = await (await get('/api/requests')).json();
  assert.equal(listAfterSave.find(item => item.id === 'R102').status, 'resolved');

  const cors = await fetch(`${base}/api/requests/R103`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'http://localhost:5173',
      'Access-Control-Request-Method': 'PATCH',
      'Access-Control-Request-Headers': 'content-type',
    },
  });
  assert.equal(cors.status, 204);
  assert.equal(cors.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  assert.match(cors.headers.get('access-control-allow-methods'), /PATCH/);
  const ordinaryCors = await fetch(`${base}/api/health`, { headers: { Origin: 'http://127.0.0.1:3000' } });
  assert.equal(ordinaryCors.headers.get('access-control-allow-origin'), 'http://127.0.0.1:3000');

  const notFound = await get('/api/requests/R999');
  assert.equal(notFound.status, 404);
  assert.equal((await notFound.json()).error.code, 'REQUEST_NOT_FOUND');

  const restored = await (await reset()).json();
  assert.deepEqual(restored, { ok: true });
  assert.equal((await (await get('/api/requests/R102')).json()).item.reply, '');
  const rearmed = await patch('R102', { status: 'new', reply: 'پیگیری' });
  assert.equal(rearmed.status, 503);
});
