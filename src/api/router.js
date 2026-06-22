// Rotas REST de /api/tasks. Cada handler delega ao serviço e encaminha erros ao middleware.
import { Router } from 'express';

export function createRouter(service) {
  const router = Router();

  // GET /api/tasks (?status=&priority=&assignee=) — US1/US3
  router.get('/', async (req, res, next) => {
    try {
      const tasks = await service.list({
        status: req.query.status,
        priority: req.query.priority,
        assignee: req.query.assignee,
      });
      res.json(tasks);
    } catch (err) {
      next(err);
    }
  });

  // POST /api/tasks — US1
  router.post('/', async (req, res, next) => {
    try {
      const task = await service.create(req.body ?? {});
      res.status(201).json(task);
    } catch (err) {
      next(err);
    }
  });

  // GET /api/tasks/:id — US1
  router.get('/:id', async (req, res, next) => {
    try {
      res.json(await service.getById(req.params.id));
    } catch (err) {
      next(err);
    }
  });

  // PATCH /api/tasks/:id — US2
  router.patch('/:id', async (req, res, next) => {
    try {
      res.json(await service.update(req.params.id, req.body ?? {}));
    } catch (err) {
      next(err);
    }
  });

  // DELETE /api/tasks/:id — US2
  router.delete('/:id', async (req, res, next) => {
    try {
      await service.remove(req.params.id);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  return router;
}
