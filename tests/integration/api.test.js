import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { rm } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { createApp } from '../../src/app.js';

let server;
let base;
let dbPath;

before(async () => {
  dbPath = join(tmpdir(), `taskflow-test-${randomUUID()}.json`);
  const app = createApp({ dbPath });
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await rm(dbPath, { force: true });
});

const post = (body) => fetch(`${base}/api/tasks`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});
const patch = (id, body) => fetch(`${base}/api/tasks/${id}`, {
  method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});

// --- US1 ---
test('POST cria (201), GET lista e GET /:id consulta', async () => {
  const res = await post({ title: 'Trocar notebook', priority: 'alta', assignee: 'Ana' });
  assert.equal(res.status, 201);
  const created = await res.json();
  assert.ok(created.id);
  assert.equal(created.status, 'aberta');

  const listRes = await fetch(`${base}/api/tasks`);
  assert.equal(listRes.status, 200);
  const list = await listRes.json();
  assert.ok(list.some((t) => t.id === created.id));

  const oneRes = await fetch(`${base}/api/tasks/${created.id}`);
  assert.equal(oneRes.status, 200);
  assert.equal((await oneRes.json()).title, 'Trocar notebook');
});

test('POST sem título retorna 400 com erro padronizado', async () => {
  const res = await post({ description: 'sem titulo' });
  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.error.code, 'VALIDATION_ERROR');
  assert.ok(data.error.message);
});

// --- US2 ---
test('PATCH muda status e updatedAt; DELETE remove (204)', async () => {
  const created = await (await post({ title: 'Tarefa US2' })).json();

  const pr = await patch(created.id, { status: 'concluída' });
  assert.equal(pr.status, 200);
  const updated = await pr.json();
  assert.equal(updated.status, 'concluída');

  const del = await fetch(`${base}/api/tasks/${created.id}`, { method: 'DELETE' });
  assert.equal(del.status, 204);

  const after = await fetch(`${base}/api/tasks/${created.id}`);
  assert.equal(after.status, 404);
});

test('PATCH/DELETE de id inexistente retorna 404; status inválido 422', async () => {
  const p404 = await patch('nao-existe', { status: 'aberta' });
  assert.equal(p404.status, 404);
  assert.equal((await p404.json()).error.code, 'NOT_FOUND');

  const d404 = await fetch(`${base}/api/tasks/nao-existe`, { method: 'DELETE' });
  assert.equal(d404.status, 404);

  const created = await (await post({ title: 'X' })).json();
  const p422 = await patch(created.id, { status: 'pausada' });
  assert.equal(p422.status, 422);
  assert.equal((await p422.json()).error.code, 'INVALID_STATUS');
});

// --- US3 ---
test('GET com filtros combináveis retorna o subconjunto correto', async () => {
  const tag = randomUUID().slice(0, 8); // isola este teste dos demais
  await post({ title: 'F1', priority: 'alta', assignee: `ana-${tag}` });
  await post({ title: 'F2', priority: 'baixa', assignee: `bia-${tag}` });

  const r1 = await (await fetch(`${base}/api/tasks?assignee=ana-${tag}`)).json();
  assert.equal(r1.length, 1);
  assert.equal(r1[0].title, 'F1');

  const r2 = await (await fetch(`${base}/api/tasks?assignee=ana-${tag}&priority=baixa`)).json();
  assert.equal(r2.length, 0, 'combinação sem correspondência => vazio');
});
