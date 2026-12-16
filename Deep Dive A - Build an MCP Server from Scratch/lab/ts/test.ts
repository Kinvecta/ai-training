import assert from 'node:assert/strict';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { createServer } from './server.js';

const handler = createMcpHandler(createServer);
const makeTransport = () => new StreamableHTTPClientTransport(new URL('http://test.local/mcp'), {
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
    assert.match(req.params.message, /Replaced toner/);
    console.log('ELICIT: confirmation requested');
    return answer;
});
await client.connect(makeTransport());
console.log('era', client.getProtocolEra());

const tools = await client.listTools();
assert.deepEqual(tools.tools.map(t => t.name).sort(), ['close_ticket', 'get_ticket']);
const close = tools.tools.find(t => t.name === 'close_ticket')!;
assert.equal(close.annotations?.readOnlyHint, false);
assert.equal(close.annotations?.destructiveHint, true);
assert.ok(!Object.hasOwn(close.inputSchema.properties ?? {}, 'confirm'));
console.log(tools.tools.map(t => [t.name, t.annotations]));
const r1 = await client.callTool({ name: 'get_ticket', arguments: { ticket_id: 'TCK-1001' } });
assert.equal((r1.structuredContent as { status: string }).status, 'open');
console.log(r1.structuredContent);
const bad = await client.callTool({ name: 'get_ticket', arguments: { ticket_id: 'DROP TABLE' } });
assert.equal(bad.isError, true);
console.log(bad.isError, (bad.content as any)[0].text);

const missing = await client.callTool({ name: 'get_ticket', arguments: { ticket_id: 'TCK-9999' } });
assert.equal(missing.isError, true);
await assert.rejects(client.readResource({ uri: 'tickets://TCK-9999' }), { code: -32602 });

// This client cannot display forms. The server must decline to proceed.
const unattended = new Client({ name: 'no-forms', version: '1.0.0' }, {
    versionNegotiation: { mode: { pin: '2026-07-28' } }
});
await unattended.connect(makeTransport());
const args = { ticket_id: 'TCK-1002', resolution: 'Replaced toner' };
await assert.rejects(unattended.callTool({ name: 'close_ticket', arguments: args }), { code: -32021 });
await unattended.close();
assert.equal(prompts, 0);

// One process, in order. A later decline must preserve the earlier close.
for (const [choice, reply, expected] of [
    [{ action: 'decline' }, /NOT closed/, 'open'],
    [{ action: 'cancel' }, /NOT closed/, 'open'],
    [{ action: 'accept', content: { confirm: false } }, /NOT closed/, 'open'],
    [{ action: 'accept', content: { confirm: true } }, /^TCK-1002 closed[.]$/, 'closed'],
    [{ action: 'decline' }, /NOT closed/, 'closed']
] as const) {
    answer = choice;
    prompts = 0;
    const result = await client.callTool({
        name: 'close_ticket', arguments: args
    });
    assert.equal(prompts, 1);
    assert.ok(!result.isError);
    const text = (result.content as any)[0].text;
    assert.match(text, reply);

    const lookup = await client.callTool({ name: 'get_ticket', arguments: { ticket_id: 'TCK-1002' } });
    const toolStatus = (lookup.structuredContent as { status: string }).status;
    assert.equal(toolStatus, expected);
    const res = await client.readResource({ uri: 'tickets://TCK-1002' });
    const entry = res.contents[0];
    assert.ok('text' in entry);
    const resourceStatus = JSON.parse(entry.text).status;
    assert.equal(resourceStatus, expected);
    console.log(choice.action, text, `get_ticket=${toolStatus} tickets://TCK-1002=${resourceStatus}`);
}

const p = await client.getPrompt({ name: 'triage_ticket', arguments: { ticket_id: 'TCK-1002' } });
assert.match(JSON.stringify(p.messages), /TCK-1002/);
console.log(p.messages[0]);
await assert.rejects(client.getPrompt({ name: 'triage_ticket', arguments: { ticket_id: 'not a ticket ID' } }), { code: -32602 });
await client.close();
