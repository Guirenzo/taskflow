// Entidade Task + validação. Camada de domínio: sem I/O.
import { randomUUID } from 'node:crypto';
import { DomainError, ErrorCodes } from '../api/errors.js';

export const STATUSES = Object.freeze(['aberta', 'em andamento', 'concluída']);
export const PRIORITIES = Object.freeze(['baixa', 'média', 'alta']);
export const DEFAULT_STATUS = 'aberta';
export const DEFAULT_PRIORITY = 'média';

const MAX_TITLE = 200;
const MAX_DESCRIPTION = 2000;

function validateTitle(title) {
  if (typeof title !== 'string' || title.trim() === '') {
    throw new DomainError(ErrorCodes.VALIDATION_ERROR, 'O título é obrigatório.');
  }
  if (title.length > MAX_TITLE) {
    throw new DomainError(ErrorCodes.VALIDATION_ERROR, `O título deve ter no máximo ${MAX_TITLE} caracteres.`);
  }
}

function validateDescription(description) {
  if (typeof description === 'string' && description.length > MAX_DESCRIPTION) {
    throw new DomainError(ErrorCodes.VALIDATION_ERROR, `A descrição deve ter no máximo ${MAX_DESCRIPTION} caracteres.`);
  }
}

function validatePriority(priority) {
  if (!PRIORITIES.includes(priority)) {
    throw new DomainError(ErrorCodes.INVALID_PRIORITY, `Prioridade inválida. Use uma de: ${PRIORITIES.join(', ')}.`);
  }
}

function validateStatus(status) {
  if (!STATUSES.includes(status)) {
    throw new DomainError(ErrorCodes.INVALID_STATUS, `Status inválido. Use um de: ${STATUSES.join(', ')}.`);
  }
}

// Cria uma nova Task a partir da entrada do usuário (status sempre "aberta" — FR-004).
export function createTask(input = {}) {
  validateTitle(input.title);
  validateDescription(input.description);
  const priority = input.priority ?? DEFAULT_PRIORITY;
  validatePriority(priority);

  const now = new Date().toISOString();
  return {
    id: randomUUID(),
    title: input.title.trim(),
    description: typeof input.description === 'string' ? input.description : '',
    status: DEFAULT_STATUS,
    priority,
    assignee: typeof input.assignee === 'string' ? input.assignee : '',
    createdAt: now,
    updatedAt: now,
  };
}

// Aplica um patch parcial a uma Task existente (id/createdAt imutáveis; updatedAt recalculado).
export function applyUpdate(task, patch = {}) {
  const updated = { ...task };

  if (patch.title !== undefined) {
    validateTitle(patch.title);
    updated.title = patch.title.trim();
  }
  if (patch.description !== undefined) {
    validateDescription(patch.description);
    updated.description = String(patch.description);
  }
  if (patch.status !== undefined) {
    validateStatus(patch.status);
    updated.status = patch.status;
  }
  if (patch.priority !== undefined) {
    validatePriority(patch.priority);
    updated.priority = patch.priority;
  }
  if (patch.assignee !== undefined) {
    updated.assignee = String(patch.assignee);
  }

  updated.updatedAt = new Date().toISOString();
  return updated;
}
