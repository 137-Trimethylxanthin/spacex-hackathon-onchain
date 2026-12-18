#!/usr/bin/env node
// How a Grok Build CLI agent calls its tools: node tool.mjs <port-token> <tool> '<json args>'
// Prints the tool's JSON result. The token (it starts with the port) identifies the agent's run.
const [token, name, json = '{}'] = process.argv.slice(2);
if (!token || !name) { console.error("usage: tool.mjs <token> <tool> '<json args>'"); process.exit(2); }
if (process.argv.length > 5) { console.error('error: pass exactly one JSON argument in single quotes, nothing after it'); process.exit(2); }
try {
  const res = await fetch(`http://127.0.0.1:${Number(token.split('-')[0])}/`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token, name, args: json }),
  });
  console.log(await res.text());
  process.exit(res.ok ? 0 : 1);
} catch (e) {
  console.error(`error: cannot reach the agent server (${e.message})`);
  process.exit(1);
}
