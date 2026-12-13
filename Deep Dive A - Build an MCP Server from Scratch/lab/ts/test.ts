import assert from 'node:assert/strict';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { createServer } from './server.js';

const handler = createMcpHandler(createServer);
const transport = new StreamableHTTPClientTransport(new URL('http://test.local/mcp'), {
    fetch: (url, init) => handler.fetch(new Request(url, init))
});
const client = new Client(
    { name: 'test', version: '1.0.0' },
    { versionNegotiation: { mode: 'auto' }, capabilities: { elicitation: { form: {} } } }
);
let answer: any;
let prompts = 0;
client.setRequestHandler('elicitation/create', async (req: any) => {
    assert.equal(++prompts, 1, 'a decision must end the confirmation loop');
    assert.match(req.params.message, /TCK-1002/);
    console.log('ELICIT:', req.params.message);
    return answer;
});
await client.connect(transport);
console.log('era', client.getProtocolEra());

const tools = await client.listTools();
assert.deepEqual(tools.tools.map(t => t.name).sort(), ['close_ticket', 'get_ticket']);
console.log(tools.tools.map(t => [t.name, t.annotations]));
const r1 = await client.callTool({ name: 'get_ticket', arguments: { ticket_id: 'TCK-1001' } });
assert.equal((r1.structuredContent as { status: string }).status, 'open');
console.log(r1.structuredContent);
const bad = await client.callTool({ name: 'get_ticket', arguments: { ticket_id: 'DROP TABLE' } });
assert.equal(bad.isError, true);
console.log(bad.isError, (bad.content as any)[0].text);

const missing = await client.callTool({ name: 'get_ticket', arguments: { ticket_id: 'TCK-9999' } });
assert.equal(missing.isError, true);

for (const [choice, expected] of [
    [{ action: 'decline' }, 'open'],
    [{ action: 'cancel' }, 'open'],
    [{ action: 'accept', content: { confirm: false } }, 'open'],
    [{ action: 'accept', content: { confirm: true } }, 'closed']
] as const) {
    answer = choice;
    prompts = 0;
    const result = await client.callTool({
        name: 'close_ticket', arguments: { ticket_id: 'TCK-1002', resolution: 'Replaced toner' }
    });
    assert.equal(prompts, 1);
    assert.ok(!result.isError);
    const text = (result.content as any)[0].text;
    assert.match(text, expected === 'open' ? /NOT closed/ : /^TCK-1002 closed[.]$/);
    console.log(text);

    const lookup = await client.callTool({ name: 'get_ticket', arguments: { ticket_id: 'TCK-1002' } });
    assert.equal((lookup.structuredContent as { status: string }).status, expected);
    const res = await client.readResource({ uri: 'tickets://TCK-1002' });
    const entry = res.contents[0];
    assert.ok('text' in entry);
    assert.equal(JSON.parse(entry.text).status, expected);
}

const p = await client.getPrompt({ name: 'triage_ticket', arguments: { ticket_id: 'TCK-1002' } });
assert.match(JSON.stringify(p.messages), /TCK-1002/);
console.log(p.messages[0]);
await client.close();
