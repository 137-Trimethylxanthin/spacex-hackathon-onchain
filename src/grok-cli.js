// Grok Build CLI backend (no xAI API key needed: runs on the Grok account's included credits).
// Same pattern as the grok-orchestrator harness: each agent is one headless `grok -p` run, and it
// calls its tools with `node tool.mjs <token> ...`, the only command its allow rule permits besides grok's own tools.
import http from 'node:http';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const GROK = process.env.GROK_BIN || 'grok';
const TOOL = fileURLToPath(new URL('./tool.mjs', import.meta.url)); // ponytail: path must not contain spaces (allow rule)
const CWD = join(tmpdir(), 'bountyboard-agents'); // agents work outside the repo
const TIMEOUT_MS = (+process.env.TURN_TIMEOUT_MIN || 10) * 60_000;
const runs = new Map(); // token -> { role, tools, emit }
let port;

function toolServer() {
  if (port) return Promise.resolve(port);
  const server = http.createServer(async (req, res) => {
    const reply = (code, body) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };
    if (req.method !== 'POST' || !String(req.headers['content-type']).startsWith('application/json')) return reply(415, { error: 'json only' });
    let body = '';
    for await (const c of req) { body += c; if (body.length > 20_000) return reply(413, { error: 'too large' }); }
    let msg; try { msg = JSON.parse(body); } catch { return reply(400, { error: 'bad json' }); }
    const run = typeof msg.token === 'string' && runs.get(msg.token);
    if (!run) return reply(403, { error: 'unknown token' });
    const tool = Object.hasOwn(run.tools, msg.name) && run.tools[msg.name];
    if (!tool) return reply(200, { error: `unknown tool ${msg.name}. Tools: ${Object.keys(run.tools).join(', ')}` });
    let args = {};
    try { args = JSON.parse(msg.args || '{}'); } catch { return reply(200, { error: 'args must be one JSON object in single quotes' }); }
    run.emit({ type: 'tool', agent: run.role, name: msg.name, args });
    try { reply(200, await tool.run(args)); } catch (e) { reply(200, { error: e.shortMessage || e.message }); }
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => { port = server.address().port; server.unref(); ok(port); }));
}

// The child reads untrusted pages, so it gets no secrets: only what grok needs to find its login.
const ENV = Object.fromEntries(['PATH', 'HOME', 'USER', 'LANG', 'TMPDIR'].filter((k) => process.env[k]).map((k) => [k, process.env[k]]));

// ponytail: grok's permission modes do not hard-block other shell commands (dontAsk and default both
// let a test `touch` run), so the guards are: no secrets in env, cwd outside the repo, Bash as the only
// built-in tool for agents, web search off for agents, and grok's auto reviewer. A prompt-injected command
// could still read files by absolute path; run the demo with XAI_API_KEY (API path) if that matters.
function grok(prompt, extra = []) {
  mkdirSync(CWD, { recursive: true });
  const args = ['-p', prompt, '--output-format', 'json', '--permission-mode', 'auto', '--no-subagents', '--no-memory',
    ...(process.env.GROK_MODEL ? ['-m', process.env.GROK_MODEL] : []), ...extra];
  return new Promise((ok, fail) => {
    const p = spawn(GROK, args, { cwd: CWD, env: ENV, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '';
    const timer = setTimeout(() => p.kill('SIGTERM'), TIMEOUT_MS);
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => { err += d; });
    p.on('error', (e) => { clearTimeout(timer); fail(e.code === 'ENOENT' ? new Error('grok CLI not found: brew install --cask grok-build, then grok login') : e); });
    p.on('close', (code) => {
      clearTimeout(timer);
      let j; try { j = JSON.parse(out.trim()); } catch { /* not JSON */ }
      if (!j) return fail(new Error(`grok exited with code ${code}: ${(err || out).trim().slice(-300)}`));
      if (j.is_error) return fail(new Error(`grok stopped early (${j.subtype || 'error'}): ${String(j.result || '').slice(0, 300)}`));
      ok(String(j.result ?? j.text ?? ''));
    });
  });
}

const sq = (s) => `'${String(s).replace(/'/g, `'\\''`)}'`;

export async function runAgent({ role, system, task, tools, emit }) {
  const token = `${await toolServer()}-${randomBytes(16).toString('hex')}`;
  const cmd = `node ${TOOL} ${token}`;
  const list = Object.entries(tools).map(([name, t]) => {
    const props = Object.entries(t.parameters?.properties || {}).map(([k, v]) => `"${k}": ${v.type}`).join(', ');
    return `  ${cmd} ${name} '{${props}}'\n      ${t.description}`;
  }).join('\n');
  const rules = `${system}

Your tools are shell commands. Run each one on its own (not chained), with its arguments as ONE JSON object in single quotes; write an apostrophe inside it as '\\''. Each prints a JSON result.
${list}
Do the work only through these tools. When you are done, reply with one short final sentence.`;
  runs.set(token, { role, tools, emit });
  emit({ type: 'thinking', agent: role, on: true });
  try {
    const text = await grok(`[task] ${task}`, ['--rules', rules, '--tools', 'Bash', '--disable-web-search', '--allow', `Bash(${cmd} *)`]);
    if (text.trim()) emit({ type: 'log', agent: role, text });
    return text;
  } finally {
    runs.delete(token);
    emit({ type: 'thinking', agent: role, on: false });
  }
}

export async function grokSearch(query) {
  const text = await grok(`[search] Search the live web and answer: ${query}\nCite the source urls you used.`);
  const sources = [...new Set(text.match(/https?:\/\/[^\s)\]>"']+/g) || [])].slice(0, 12).map((url) => ({ url }));
  return { answer: text.slice(0, 6000), sources };
}
