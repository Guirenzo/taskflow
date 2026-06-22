// Entrypoint: sobe o servidor HTTP do TaskFlow.
import { createApp } from './app.js';
import { log } from './api/logger.js';

const port = process.env.PORT ? Number(process.env.PORT) : 3000;
const dbPath = process.env.TASKS_DB_PATH; // undefined => usa data/tasks.json

const app = createApp({ dbPath });
app.listen(port, () => log('server.started', { port, url: `http://localhost:${port}` }));
