import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TaskService } from '../../src/services/taskService.js';

// Repositório em memória (isola o serviço do sistema de arquivos).
class InMemoryRepo {
  constructor() { this.items = []; }
  async readAll() { return [...this.items]; }
  async findById(id) { return this.items.find((t) => t.id === id) ?? null; }
  async insert(task) { this.items.push(task); return task; }
  async update(id, updated) {
    const i = this.items.findIndex((t) => t.id === id);
    if (i === -1) return null;
    this.items[i] = updated; return updated;
  }
  async delete(id) {
    const i = this.items.findIndex((t) => t.id === id);
    if (i === -1) return false;
    this.items.splice(i, 1); return true;
  }
}

const newService = () => new TaskService(new InMemoryRepo());
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- US1: criação ---
test('create aplica defaults, status "aberta" e timestamps (FR-003/FR-004)', async () => {
  const svc = newService();
  const t = await svc.create({ title: '  Trocar notebook  ', assignee: 'Ana' });
  assert.ok(t.id, 'deve gerar id');
  assert.equal(t.title, 'Trocar notebook', 'title deve ser trimado');
  assert.equal(t.status, 'aberta');
  assert.equal(t.priority, 'média', 'prioridade default');
  assert.equal(t.assignee, 'Ana');
  assert.equal(t.createdAt, t.updatedAt);
});

test('create sem título lança VALIDATION_ERROR (FR-002)', async () => {
  const svc = newService();
  await assert.rejects(() => svc.create({ description: 'sem titulo' }), (e) => e.code === 'VALIDATION_ERROR' && e.status === 400);
});

test('create com prioridade inválida lança INVALID_PRIORITY (FR-012)', async () => {
  const svc = newService();
  await assert.rejects(() => svc.create({ title: 'X', priority: 'urgentíssima' }), (e) => e.code === 'INVALID_PRIORITY' && e.status === 422);
});

// --- US1: listagem e consulta ---
test('list retorna as tarefas criadas (FR-005)', async () => {
  const svc = newService();
  await svc.create({ title: 'A' });
  await svc.create({ title: 'B' });
  const all = await svc.list();
  assert.equal(all.length, 2);
});

test('getById inexistente lança NOT_FOUND (FR-013)', async () => {
  const svc = newService();
  await assert.rejects(() => svc.getById('nao-existe'), (e) => e.code === 'NOT_FOUND' && e.status === 404);
});

// --- US2: atualização e remoção ---
test('update aplica patch parcial e recalcula updatedAt (FR-007/FR-008)', async () => {
  const svc = newService();
  const t = await svc.create({ title: 'Tarefa' });
  await sleep(5);
  const u = await svc.update(t.id, { status: 'concluída' });
  assert.equal(u.status, 'concluída');
  assert.equal(u.title, 'Tarefa', 'campos não enviados permanecem');
  assert.ok(new Date(u.updatedAt) > new Date(t.createdAt), 'updatedAt deve avançar');
});

test('update com status inválido lança INVALID_STATUS (FR-011)', async () => {
  const svc = newService();
  const t = await svc.create({ title: 'Tarefa' });
  await assert.rejects(() => svc.update(t.id, { status: 'pausada' }), (e) => e.code === 'INVALID_STATUS' && e.status === 422);
});

test('remove apaga; remover inexistente lança NOT_FOUND (FR-009/FR-013)', async () => {
  const svc = newService();
  const t = await svc.create({ title: 'Tarefa' });
  assert.equal(await svc.remove(t.id), true);
  assert.equal((await svc.list()).length, 0);
  await assert.rejects(() => svc.remove(t.id), (e) => e.code === 'NOT_FOUND');
});

// --- US3: filtros ---
test('list filtra por status, priority e assignee (combináveis) (FR-010)', async () => {
  const svc = newService();
  await svc.create({ title: 'A', priority: 'alta', assignee: 'Ana' });
  await svc.create({ title: 'B', priority: 'baixa', assignee: 'Bia' });
  const a = await svc.create({ title: 'C', priority: 'alta', assignee: 'Ana' });
  await svc.update(a.id, { status: 'em andamento' });

  assert.equal((await svc.list({ priority: 'alta' })).length, 2);
  assert.equal((await svc.list({ assignee: 'Bia' })).length, 1);
  assert.equal((await svc.list({ assignee: 'Ana', status: 'em andamento' })).length, 1);
  assert.equal((await svc.list({ assignee: 'NinguemAqui' })).length, 0, 'sem resultados => lista vazia');
});
