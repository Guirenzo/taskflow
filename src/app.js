// Monta o app Express (API REST + frontend estático). Não escuta porta (testável).
import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { JsonTaskRepository } from './repository/jsonTaskRepository.js';
import { TaskService } from './services/taskService.js';
import { createRouter } from './api/router.js';
import { toErrorResponse } from './api/errors.js';
import { logError } from './api/logger.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_DB = join(__dirname, '..', 'data', 'tasks.json');
const PUBLIC_DIR = join(__dirname, '..', 'public');

// options.service permite injetar um serviço (testes); senão monta repo JSON + serviço.
export function createApp({ dbPath, service } = {}) {
  const app = express();
  app.use(express.json());

  const svc = service ?? new TaskService(new JsonTaskRepository(dbPath ?? DEFAULT_DB));

  app.use('/api/tasks', createRouter(svc));
  app.use(express.static(PUBLIC_DIR));

  // Body JSON malformado -> 400 padronizado.
  app.use((err, req, res, next) => {
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'JSON inválido no corpo da requisição.' } });
    }
    const { status, body } = toErrorResponse(err);
    if (status >= 500) logError('request.error', err, { path: req.path, method: req.method });
    res.status(status).json(body);
  });

  return app;
}
