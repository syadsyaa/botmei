import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { handleMessagesUpsert } from '../toolkit/messages-upsert.js';
import { ensureRuntimeState } from '../toolkit/runtime-state.js';

const checkoutRoot = fileURLToPath(new URL('../', import.meta.url));

function createHarness(overrides = {}) {
    const events = [];
    const readKeys = [];
    const logs = [];
    const errors = [];

    const Exp = {
        async readMessages(keys) {
            readKeys.push(...keys);
            events.push(`read:${keys[0]?.id ?? 'none'}`);
        },
        ...overrides.Exp,
    };

    const Data = {
        async utils({ cht }) {
            events.push(`utils:${cht.key.id}:${cht.id}`);
        },
        async helper({ cht }) {
            events.push(`helper:${cht.key.id}`);
        },
        async stubTypeMsg({ cht }) {
            events.push(`stub:${cht.key.id}`);
        },
        ...overrides.Data,
    };

    const cfg = { autoreadsw: false, ...overrides.cfg };
    const getContentType = overrides.getContentType ?? (msg => Object.keys(msg ?? {})[0]);
    const store = overrides.store ?? {};

    return {
        events,
        readKeys,
        logs,
        errors,
        run(messages) {
            return handleMessagesUpsert({
                messages,
                Exp,
                store,
                Data,
                cfg,
                getContentType,
                log: line => logs.push(line),
                onError: err => errors.push(err),
            });
        },
    };
}

test('processes every message in a batched messages.upsert event in order', async () => {
    const harness = createHarness();
    await harness.run([
        { key: { id: 'm1', remoteJid: '111@s.whatsapp.net' }, message: { conversation: '#ping' } },
        { key: { id: 'm2', remoteJid: '222@g.us' }, message: { conversation: '#help' } },
        { key: { id: 'm3', remoteJid: '333@s.whatsapp.net' }, messageStubType: 27 },
    ]);

    assert.deepEqual(harness.events, [
        'utils:m1:111@s.whatsapp.net',
        'helper:m1',
        'utils:m2:222@g.us',
        'helper:m2',
        'utils:m3:333@s.whatsapp.net',
        'stub:m3',
    ]);
    assert.deepEqual(harness.errors, []);
});

test('ignores empty or missing message arrays without throwing', async () => {
    const harness = createHarness();
    await harness.run([]);
    await harness.run(undefined);
    await harness.run(null);

    assert.deepEqual(harness.events, []);
    assert.deepEqual(harness.errors, []);
});

test('skips empty or malformed entries without dropping later messages in the batch', async () => {
    const harness = createHarness();
    await harness.run([
        null,
        { key: {} },
        { key: { id: 'empty', remoteJid: '111@s.whatsapp.net' } },
        { key: { id: 'valid', remoteJid: '222@s.whatsapp.net' }, message: { conversation: 'hi' } },
    ]);

    assert.deepEqual(harness.events, [
        'utils:valid:222@s.whatsapp.net',
        'helper:valid',
    ]);
    assert.deepEqual(harness.errors, []);
});

test('handles status@broadcast messages without skipping subsequent messages in the batch', async () => {
    const harness = createHarness({ cfg: { autoreadsw: true } });
    await harness.run([
        {
            key: { id: 's1', remoteJid: 'status@broadcast', participant: '628123@s.whatsapp.net' },
            message: { imageMessage: {} },
        },
        {
            key: { id: 's2', remoteJid: 'status@broadcast', participant: '628456@s.whatsapp.net' },
            message: { protocolMessage: {} },
        },
        {
            key: { id: 's3', remoteJid: 'status@broadcast' },
            message: { imageMessage: {} },
        },
        {
            key: { id: 'm1', remoteJid: '111@s.whatsapp.net' },
            message: { conversation: '#menu' },
        },
    ]);

    assert.deepEqual(harness.events, [
        'read:s1',
        'read:s2',
        'read:s3',
        'utils:m1:111@s.whatsapp.net',
        'helper:m1',
    ]);
    assert.deepEqual(harness.logs, [
        'View user stories : 628123',
        '628456 Deleted story❗',
        'View user stories : unknown',
    ]);
    assert.deepEqual(harness.errors, []);
});

test('skips status@broadcast when autoreadsw is disabled without affecting later messages', async () => {
    const harness = createHarness({ cfg: { autoreadsw: false } });
    await harness.run([
        {
            key: { id: 's1', remoteJid: 'status@broadcast', participant: '628123@s.whatsapp.net' },
            message: { imageMessage: {} },
        },
        {
            key: { id: 'm1', remoteJid: '111@s.whatsapp.net' },
            message: { conversation: '#menu' },
        },
    ]);

    assert.deepEqual(harness.readKeys, []);
    assert.deepEqual(harness.events, [
        'utils:m1:111@s.whatsapp.net',
        'helper:m1',
    ]);
    assert.deepEqual(harness.errors, []);
});

test('isolates errors in one message so remaining messages in the batch still run', async () => {
    const boom = new Error('failed message');
    const harness = createHarness({
        Data: {
            async helper({ cht }) {
                if (cht.key.id === 'm1') throw boom;
                harness.events.push(`helper:${cht.key.id}`);
            },
        },
    });

    await harness.run([
        { key: { id: 'm1', remoteJid: '111@s.whatsapp.net' }, message: { conversation: 'bad' } },
        { key: { id: 'm2', remoteJid: '222@s.whatsapp.net' }, message: { conversation: 'good' } },
    ]);

    assert.deepEqual(harness.errors, [boom]);
    assert.deepEqual(harness.events, [
        'utils:m1:111@s.whatsapp.net',
        'utils:m2:222@s.whatsapp.net',
        'helper:m2',
    ]);
});

test('end-to-end batched and concurrent messages.upsert through real BotMei helpers', t => {
    const baileysEntry = join(checkoutRoot, 'node_modules/@whiskeysockets/baileys/lib/index.js');
    if (!existsSync(baileysEntry)) {
        t.skip('requires installed npm dependencies (@whiskeysockets/baileys)');
        return;
    }

    const workDir = mkdtempSync(join(tmpdir(), 'botmei-upsert-e2e-'));
    t.after(() => rmSync(workDir, { recursive: true, force: true }));

    ensureRuntimeState(workDir);
    const configPath = join(workDir, 'toolkit/set/config.json');
    const config = JSON.parse(readFileSync(configPath, 'utf8'));
    config.owner = ['628000000000@s.whatsapp.net'];
    config.cfg.public = true;
    config.cfg.autoreadsw = true;
    config.cfg.autoreadpc = false;
    config.cfg.autoreadgc = false;
    config.cfg.autotyping = false;
    config.cfg.menu_type = 'text';
    config.cfg.welcome = 'text';
    config.cfg.similarCmd = false;
    config.cfg.ai_interactive = { group: false, private: false };
    writeFileSync(configPath, JSON.stringify(config, null, 2));
    cpSync(join(checkoutRoot, 'toolkit/set/locale'), join(workDir, 'toolkit/set/locale'), { recursive: true });
    cpSync(join(checkoutRoot, 'helpers'), join(workDir, 'helpers'), { recursive: true });

    const runnerScript = join(workDir, 'run-e2e.mjs');
    writeFileSync(runnerScript, `
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const checkout = process.env.BOTMEI_CHECKOUT;
const baileys = (await import(pathToFileURL(join(checkout, 'node_modules/@whiskeysockets/baileys/lib/index.js')).href)).default;
const { getContentType, WAMessageStubType } = baileys;
const { handleMessagesUpsert } = await import(pathToFileURL(join(checkout, 'toolkit/messages-upsert.js')).href);

await import(pathToFileURL(join(checkout, 'toolkit/set/global.js')).href);
Data.utils = (await import(pathToFileURL(join(checkout, 'helpers/utils.js')).href)).default;
Data.helper = (await import(pathToFileURL(join(checkout, 'helpers/client.js')).href)).default;
Data.In = (await import(pathToFileURL(join(checkout, 'helpers/interactive.js')).href)).default;
Data.reaction = (await import(pathToFileURL(join(checkout, 'helpers/reaction.js')).href)).default;
Data.EventEmitter = (await import(pathToFileURL(join(checkout, 'helpers/events.js')).href)).default;
Data.stubTypeMsg = (await import(pathToFileURL(join(checkout, 'helpers/stubTypeMsg.js')).href)).default;
Data.initialize = (await import(pathToFileURL(join(checkout, 'helpers/initialize.js')).href)).default;

const sent = [];
const readKeys = [];
const errors = [];
const groupJid = '120363000000000001@g.us';
Data.preferences[groupJid] = { welcome: true, ai_interactive: false };

const Exp = {
    user: { id: '628999999999:1@s.whatsapp.net' },
    async sendMessage(jid, content) {
        const key = { id: 'BOT-' + (sent.length + 1), remoteJid: jid, fromMe: true };
        sent.push({ jid, text: content?.text ?? '' });
        return { key };
    },
    async readMessages(keys) { readKeys.push(...keys); },
    async sendPresenceUpdate() {},
    async groupMetadata(jid) {
        return {
            id: jid,
            subject: 'Test Group',
            desc: '',
            participants: [
                { id: '628999999999@s.whatsapp.net', admin: 'admin' },
                { id: '628000000000@s.whatsapp.net', admin: 'superadmin' },
            ],
        };
    },
};
const store = { async loadMessage() { return null; } };
await Data.initialize({ Exp, store });
Exp.profilePictureUrl = async () => 'https://example.com/pp.jpg';

const dispatch = messages => handleMessagesUpsert({
    messages, Exp, store, Data, cfg, getContentType,
    log: () => {},
    onError: err => errors.push(err),
});

// Cold-start batch + concurrent batch must neither drop messages nor cross-talk recipients.
await Promise.all([
    dispatch([
        { key: { id: 'C1', remoteJid: '628100000001@s.whatsapp.net', fromMe: false }, pushName: 'U1', message: { conversation: '#menu' } },
        { key: { id: 'C2', remoteJid: '628100000002@s.whatsapp.net', fromMe: false }, pushName: 'U2', message: { conversation: '#reactionmenu' } },
        { key: { id: 'C3', remoteJid: '628100000003@s.whatsapp.net', fromMe: false }, pushName: 'U3', message: { conversation: '#menu' } },
    ]),
    dispatch([
        { key: { id: 'C4', remoteJid: '628100000004@s.whatsapp.net', fromMe: false }, pushName: 'U4', message: { conversation: '#menu' } },
    ]),
]);
assert.equal(sent.length, 4);
assert.deepEqual(new Set(sent.map(m => m.jid)), new Set([
    '628100000001@s.whatsapp.net',
    '628100000002@s.whatsapp.net',
    '628100000003@s.whatsapp.net',
    '628100000004@s.whatsapp.net',
]));

// Mixed batch: status story, empty payload, group stub, and regular commands.
sent.length = 0;
await dispatch([
    { key: { id: 'S1', remoteJid: 'status@broadcast', participant: '628555000001@s.whatsapp.net' }, message: { imageMessage: {} } },
    { key: { id: 'E1', remoteJid: '628200000000@s.whatsapp.net' } },
    { key: { id: 'STUB1', remoteJid: groupJid }, messageStubType: WAMessageStubType.GROUP_PARTICIPANT_ADD, messageStubParameters: ['628200000099@s.whatsapp.net'] },
    { key: { id: 'M1', remoteJid: '628200000001@s.whatsapp.net', fromMe: false }, pushName: 'A', message: { conversation: '#menu' } },
    { key: { id: 'M2', remoteJid: '628200000002@s.whatsapp.net', fromMe: false }, pushName: 'B', message: { extendedTextMessage: { text: '.reactionmenu' } } },
]);
assert.deepEqual(readKeys.map(k => k.id), ['S1']);
assert.deepEqual(sent.map(m => m.jid), [
    groupJid,
    '628200000001@s.whatsapp.net',
    '628200000002@s.whatsapp.net',
]);
assert.match(sent[0].text, /\\[ WELCOME \\]/);
assert.deepEqual(errors, []);
`);

    const result = spawnSync(process.execPath, [runnerScript], {
        cwd: workDir,
        env: { ...process.env, BOTMEI_CHECKOUT: checkoutRoot },
        encoding: 'utf8',
        timeout: 20000,
    });
    assert.equal(result.status, 0, `E2E subprocess failed:\n${result.stderr || result.stdout}`);
});
