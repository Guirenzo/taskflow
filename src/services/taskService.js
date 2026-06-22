// Regras de negócio do TaskFlow: CRUD + filtros.
import { createTask, applyUpdate } from '../domain/task.js';
import { DomainError, ErrorCodes } from '../api/errors.js';
import { log } from '../api/logger.js';

export class TaskService {
  constructor(repository) {
    this.repository = repository;
  }

  // US1 — cria uma tarefa.
  async create(input) {
    const task = createTask(input);
    await this.repository.insert(task);
    log('task.created', { id: task.id, title: task.title, priority: task.priority });
    return task;
  }

  // US1/US3 — lista tarefas, com filtros combináveis (status, priority, assignee).
  async list(filters = {}) {
    let tasks = await this.repository.readAll();
    const { status, priority, assignee } = filters;
    if (status) tasks = tasks.filter((t) => t.status === status);
    if (priority) tasks = tasks.filter((t) => t.priority === priority);
    if (assignee) tasks = tasks.filter((t) => t.assignee === assignee);
    return tasks;
  }

  // US1 — consulta por id.
  async getById(id) {
    const task = await this.repository.findById(id);
    if (!task) throw new DomainError(ErrorCodes.NOT_FOUND, `Tarefa ${id} não encontrada.`);
    return task;
  }

  // US2 — atualização parcial.
  async update(id, patch) {
    const existing = await this.repository.findById(id);
    if (!existing) throw new DomainError(ErrorCodes.NOT_FOUND, `Tarefa ${id} não encontrada.`);
    const updated = applyUpdate(existing, patch);
    await this.repository.update(id, updated);
    log('task.updated', { id, status: updated.status });
    return updated;
  }

  // US2 — remoção.
  async remove(id) {
    const ok = await this.repository.delete(id);
    if (!ok) throw new DomainError(ErrorCodes.NOT_FOUND, `Tarefa ${id} não encontrada.`);
    log('task.deleted', { id });
    return true;
  }
}
