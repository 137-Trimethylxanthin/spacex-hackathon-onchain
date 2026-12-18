import http from 'node:http';
import fs from 'node:fs';
import { chain, explorer, wallets, addressUrl } from './chain.js';
import { runJob, balances, WORKERS } from './agents.js';

const PORT = Number(process.env.PORT || 8787);
const clients = new Set();
let history = []; // events of the current run, replayed to late joiners
let busy = false;

function emit(event) {
  history.push(event);
  const line = `data: ${JSON.stringify(event)}\n\n`;
  for (const res of clients) { try { res.write(line); } catch { clients.delete(res); } }
}

const json = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };

async function readBody(req) {
  let body = '';
  for await (const chunk of req) { body += chunk; if (body.length > 10_000) throw new Error('body too large'); }
  return JSON.parse(body || '{}');
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  // DNS rebinding guard: only answer to our own local host names
  if (![`localhost:${PORT}`, `127.0.0.1:${PORT}`].includes(req.headers.host)) return json(res, 421, { error: 'bad host' });
  try {
    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return fs.createReadStream(new URL('../public/index.html', import.meta.url)).pipe(res);
    }
    if (req.method === 'GET' && url.pathname === '/config') {
      const contract = process.env.BOARD_ADDRESS || null;
      return json(res, 200, {
        network: chain.name, chainId: chain.id, explorer, contract, contractUrl: contract && addressUrl(contract),
        bounty: process.env.BOUNTY_AVAX || '0.01',
        agents: Object.fromEntries(Object.entries(wallets).map(([r, w]) => [r, { address: w.account.address, url: addressUrl(w.account.address), ...(WORKERS[r] && { name: WORKERS[r].name, model: WORKERS[r].model }) }])),
        workers: Object.keys(WORKERS),
      });
    }
    if (req.method === 'GET' && url.pathname === '/balances') return json(res, 200, await balances());
    if (req.method === 'GET' && url.pathname === '/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
      for (const e of history) res.write(`data: ${JSON.stringify(e)}\n\n`);
      clients.add(res);
      req.on('close', () => clients.delete(res));
      return;
    }
    if (req.method === 'POST' && url.pathname === '/run') {
      // localhost demo: reject cross-site form posts that would spend the client wallet
      // CSRF guard: exact JSON content type (forces a CORS preflight) and same-origin fetch only
      if ((req.headers['content-type'] || '').split(';')[0].trim().toLowerCase() !== 'application/json') return json(res, 415, { error: 'json only' });
      if (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin') return json(res, 403, { error: 'same origin only' });
      const { request } = await readBody(req);
      if (typeof request !== 'string' || !request.trim() || request.length > 1000) return json(res, 400, { error: 'request must be 1-1000 chars' });
      if (busy) return json(res, 409, { error: 'busy' });
      busy = true;
      history = [];
      json(res, 202, { ok: true });
      emit({ type: 'log', agent: 'system', text: `Request: ${request}` });
      runJob(request.trim(), emit)
        .then(() => emit({ type: 'done' }))
        .catch((e) => { console.error(e); emit({ type: 'error', text: e.shortMessage || e.message }); })
        .finally(() => { busy = false; });
      return;
    }
    json(res, 404, { error: 'not found' });
  } catch (e) {
    json(res, 500, { error: e.message });
  }
});

// SSE heartbeat: long Grok turns are silent, keep idle connections from being dropped
setInterval(() => { for (const res of clients) { try { res.write(': ping\n\n'); } catch { clients.delete(res); } } }, 15_000).unref();

server.listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}  (${chain.name}, board ${process.env.BOARD_ADDRESS || 'not deployed'})`));
