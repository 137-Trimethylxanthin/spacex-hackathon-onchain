// Tiny Grok tool-calling loop over xAI's OpenAI-compatible chat completions API.
const API = process.env.XAI_BASE_URL || 'https://api.x.ai/v1';

async function chat(messages, tools) {
  const res = await fetch(`${API}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.XAI_API_KEY}` },
    body: JSON.stringify({ model: process.env.XAI_MODEL || 'grok-4.7', messages, tools, tool_choice: 'auto' }),
  });
  if (!res.ok) throw new Error(`xAI ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return (await res.json()).choices[0].message;
}

/**
 * Runs one agent until it stops calling tools.
 * tools: { name: { description, parameters, run: async (args) => result } }
 */
export async function runAgent({ role, system, task, tools, emit, maxTurns = 12 }) {
  if (!process.env.XAI_API_KEY) throw new Error('XAI_API_KEY missing in .env');
  const schema = Object.entries(tools).map(([name, t]) => ({
    type: 'function',
    function: { name, description: t.description, parameters: t.parameters },
  }));
  const messages = [{ role: 'system', content: system }, { role: 'user', content: task }];
  for (let turn = 0; turn < maxTurns; turn++) {
    emit({ type: 'thinking', agent: role, on: true });
    const msg = await chat(messages, schema).finally(() => emit({ type: 'thinking', agent: role, on: false }));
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
