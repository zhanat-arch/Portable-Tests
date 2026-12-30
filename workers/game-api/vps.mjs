import {createReefRooms} from './reef-rooms.mjs';
import { attachTankSocket } from './tanks/socket.mjs';
import tankEngine from './tanks/engine.cjs';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from './worker.js';
import path from 'node:path';
import {createGiftService} from './gifts.mjs';

const { PORTHUB_DB, GOOGLE_CLIENT_ID, ALLOWED_ORIGIN = 'https://porthub.fyi',
  SYNC_SECONDS = '120', MAX_MOVES_PER_SECOND = '18' } = process.env;
if (!PORTHUB_DB || !GOOGLE_CLIENT_ID) throw new Error('PORTHUB_DB and GOOGLE_CLIENT_ID are required');

const db = new DatabaseSync(PORTHUB_DB);
db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000');
db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
const reefRooms=createReefRooms({allowedOrigin:ALLOWED_ORIGIN});
const giftService=await createGiftService({db,directory:process.env.PORTHUB_GIFT_DIR||path.join(path.dirname(PORTHUB_DB),'gifts'),allowedOrigin:ALLOWED_ORIGIN});

// Keep the Worker routes and data model. SQLite batches retain D1's all-or-nothing behavior.
function prepare(sql) {
  const statement = db.prepare(sql);
  const bind = (...values) => ({
    first: () => statement.get(...values) ?? null,
    all: () => ({ results: statement.all(...values) }),
    run: () => statement.run(...values)
  });
  return { ...bind(), bind };
}

const env = {
  GOOGLE_CLIENT_ID, ALLOWED_ORIGIN, SYNC_SECONDS, MAX_MOVES_PER_SECOND,
  DB: {
    prepare,
    batch(statements) {
      db.exec('BEGIN IMMEDIATE');
      try {
        const results = statements.map(statement => statement.run());
        db.exec('COMMIT');
        return results;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    }
  }
};

const sendError = (res, status, error) => {
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify({ error }));
};
const maxBodyBytes = 64 * 1024;
const server = createServer({ requestTimeout: 120_000 }, async (req, res) => {
  try {
    if(await reefRooms.handle(req,res))return;
    if(await giftService.handle(req,res))return;
    const url = new URL(req.url, 'http://127.0.0.1');
    if (req.method === 'GET' && url.pathname === '/health') {
      db.prepare('SELECT 1 FROM users LIMIT 1').get();
      res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
      return res.end('{"ok":true,"service":"porthub-game-api"}');
    }
    if (!url.pathname.startsWith('/v1/')) return sendError(res, 404, 'not_found');

    const chunks = [];
    let size = 0;
    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
      size += chunk.length;
      if (size > maxBodyBytes) {
        res.setHeader('connection', 'close');
        return sendError(res, 413, 'body_too_large');
      }
      chunks.push(chunk);
    }
    const request = new Request(url, {
      method: req.method, headers: req.headers, body: size ? Buffer.concat(chunks) : undefined
    });
    const response = await worker.fetch(request, env);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    if (error instanceof SyntaxError) return sendError(res, 400, 'invalid_body');
    console.error(error.name);
    sendError(res, 500, 'server_error');
  }
});
attachTankSocket(server, tankEngine, ALLOWED_ORIGIN);
server.listen(Number(process.env.PORT || 8774), '127.0.0.1');
