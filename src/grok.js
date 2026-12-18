// Tiny Grok tool-calling loop over xAI's OpenAI-compatible chat completions API.
// Without XAI_API_KEY the agents run on the Grok Build CLI instead (grok-cli.js).
import * as cli from './grok-cli.js';
const API = process.env.XAI_BASE_URL || 'https://api.x.ai/v1';

async function chat(messages, tools, model = process.env.XAI_MODEL || 'grok-4.7') {
  const res = await fetch(`${API}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.XAI_API_KEY}` },
    body: JSON.stringify({ model, messages, tools, tool_choice: 'auto' }),
    signal: AbortSignal.timeout(240_000),
  });
  if (!res.ok) throw new Error(`xAI ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return (await res.json()).choices[0].message;
}

/**
 * Runs one agent until it stops calling tools.
 * tools: { name: { description, parameters, run: async (args) => result } }
 */
export async function runAgent({ role, system, task, tools, emit, model, maxTurns = 12 }) {
  if (!process.env.XAI_API_KEY) return cli.runAgent({ role, system, task, tools, emit });
  const schema = Object.entries(tools).map(([name, t]) => ({
    type: 'function',
    function: { name, description: t.description, parameters: t.parameters },
  }));
  const messages = [{ role: 'system', content: system }, { role: 'user', content: task }];
  for (let turn = 0; turn < maxTurns; turn++) {
    emit({ type: 'thinking', agent: role, on: true });
    const msg = await chat(messages, schema, model).finally(() => emit({ type: 'thinking', agent: role, on: false }));
    messages.push(msg);
    if (msg.content) emit({ type: 'log', agent: role, text: msg.content });
    if (!msg.tool_calls?.length) return msg.content;
    for (const call of msg.tool_calls) {
      const tool = tools[call.function.name];
      let args = {};
      try { args = JSON.parse(call.function.arguments || '{}'); } catch { /* model sent bad JSON: report below */ }
      emit({ type: 'tool', agent: role, name: call.function.name, args });
      let result;
      try {
        result = tool ? await tool.run(args) : { error: `unknown tool ${call.function.name}` };
      } catch (e) {
        result = { error: e.shortMessage || e.message };
      }
      messages.push({ role: 'tool', tool_call_id: call.id, content: JSON.stringify(result).slice(0, 12000) });
    }
  }
  throw new Error(`${role} agent hit ${maxTurns} turns`);
}

/** Server-side web search through Grok (Responses API + web_search tool). Returns answer + cited urls. */
export async function grokSearch(query) {
  if (!process.env.XAI_API_KEY) return cli.grokSearch(query);
  const res = await fetch(`${API}/responses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.XAI_API_KEY}` },
    // search model: grok-4.5 measured ~13 s vs ~49 s for grok-4.7, same citations
    body: JSON.stringify({ model: process.env.XAI_SEARCH_MODEL || 'grok-4.5', input: [{ role: 'user', content: query }], tools: [{ type: 'web_search' }] }),
    signal: AbortSignal.timeout(120_000),
  });
  if (!res.ok) throw new Error(`xAI search ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const out = await res.json();
  if (out.status && out.status !== 'completed') throw new Error(`xAI search ${out.status}`);
  const blocks = (out.output || []).filter((o) => o.type === 'message').flatMap((o) => o.content || []).filter((c) => c.type === 'output_text');
  const fromNotes = blocks.flatMap((b) => b.annotations || []).filter((a) => a.url).map((a) => ({ title: a.title, url: a.url }));
  const fromList = (Array.isArray(out.citations) ? out.citations : []).filter((u) => typeof u === 'string').map((url) => ({ title: url, url }));
  const answer = blocks.map((b) => b.text).join('\n').slice(0, 6000);
  if (!answer) throw new Error('xAI search returned no answer'); // empty must not look like "the web had nothing"
  return { answer, sources: [...new Map([...fromNotes, ...fromList].map((x) => [x.url, x])).values()].slice(0, 12) };
}
