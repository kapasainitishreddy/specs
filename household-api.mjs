import { createHash, randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { emptyHome, readHome, updateHome, HomeInputError } from './src/modules/household.js';

const TOKEN = /^Bearer ([0-9a-f]{48})$/;
const LIMIT = 128 * 1024;

export function householdRoute(directory, readJson, sendJson) {
  const queue = new Map();
  const fileFor = token => path.join(directory, `${createHash('sha256').update(token).digest('hex')}.json`);

  async function save(file, home) {
    await mkdir(directory, { recursive: true, mode: 0o700 });
    const tmp = `${file}.${randomBytes(8).toString('hex')}.tmp`;
    try {
      await writeFile(tmp, JSON.stringify(home), { flag: 'wx', mode: 0o600 });
      await rename(tmp, file);
    } finally {
      await rm(tmp, { force: true });
    }
  }

  function transact(file, operation) {
    const previous = queue.get(file) || Promise.resolve();
    const next = previous.catch(() => {}).then(operation);
    queue.set(file, next);
    return next.finally(() => { if (queue.get(file) === next) queue.delete(file); });
  }

  return async (req, res) => {
    try {
      if (['POST', 'PATCH'].includes(req.method) && !/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) {
        return sendJson(res, 415, { error: 'The household request must use JSON.' });
      }
      if (req.method === 'POST') {
        const input = await readJson(req, LIMIT);
        const home = input?.home === undefined ? emptyHome() : readHome(input.home);
        const token = randomBytes(24).toString('hex');
        await save(fileFor(token), home);
        return sendJson(res, 201, { token, home });
      }
      if (['GET', 'PATCH', 'DELETE'].includes(req.method)) {
        const token = TOKEN.exec(req.headers.authorization || '')?.[1];
        if (!token) return sendJson(res, 401, { error: 'Open the private link for this household.' });
        const file = fileFor(token);
        const action = req.method === 'PATCH' ? await readJson(req, LIMIT) : null;
        return await transact(file, async () => {
          if (req.method === 'DELETE') {
            await rm(file);
            return sendJson(res, 200, { removed: true });
          }
          const saved = readHome(JSON.parse(await readFile(file, 'utf8')));
          if (!action && req.method === 'GET') return sendJson(res, 200, { home: saved });
          try {
            const updated = updateHome(saved, action);
            if (updated !== saved) await save(file, updated);
            return sendJson(res, 200, { home: updated });
          } catch (error) {
            if (error instanceof HomeInputError) return sendJson(res, 422, { home: saved, error: error.message });
            throw error;
          }
        });
      }
      return sendJson(res, 405, { error: 'Method not allowed.' });
    } catch (error) {
      if (error instanceof HomeInputError) return sendJson(res, 422, { error: error.message });
      if (error?.code === 'ENOENT') return sendJson(res, 404, { error: 'This household link is no longer available.' });
      if (error instanceof SyntaxError || error.message === 'Request body is too large.') {
        return sendJson(res, 400, { error: 'The household request could not be read.' });
      }
      return sendJson(res, 500, { error: 'The household could not be saved or loaded.' });
    }
  };
}
