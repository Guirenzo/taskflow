// Persistência em arquivo JSON (data/tasks.json) com escrita atômica.
// Isola o resto do sistema do mecanismo de storage (Constituição, Princípios II e IV).
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

export class JsonTaskRepository {
  constructor(filePath) {
    if (!filePath) throw new Error('JsonTaskRepository requer um filePath.');
    this.filePath = filePath;
  }

  async #load() {
    try {
      const raw = await readFile(this.filePath, 'utf8');
      return JSON.parse(raw);
    } catch (err) {
      if (err.code === 'ENOENT') return [];
      throw err;
    }
  }

  async #save(tasks) {
    await mkdir(dirname(this.filePath), { recursive: true });
    const tmp = `${this.filePath}.tmp`;
    await writeFile(tmp, JSON.stringify(tasks, null, 2), 'utf8');
    await rename(tmp, this.filePath); // rename é atômico no mesmo volume
  }

  async readAll() {
    return this.#load();
  }

  async findById(id) {
    const tasks = await this.#load();
    return tasks.find((t) => t.id === id) ?? null;
  }

  async insert(task) {
    const tasks = await this.#load();
    tasks.push(task);
    await this.#save(tasks);
    return task;
  }

  async update(id, updated) {
    const tasks = await this.#load();
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) return null;
    tasks[index] = updated;
    await this.#save(tasks);
    return updated;
  }

  async delete(id) {
    const tasks = await this.#load();
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) return false;
    tasks.splice(index, 1);
    await this.#save(tasks);
    return true;
  }
}
