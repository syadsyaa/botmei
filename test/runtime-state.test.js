import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { ensureRuntimeState } from '../toolkit/runtime-state.js';

test('fresh setup creates private local state, including nested user directory', t => {
    const root = mkdtempSync(join(tmpdir(), 'botmei-state-'));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    ensureRuntimeState(root);
    const read = path => JSON.parse(readFileSync(join(root, path), 'utf8'));
    const config = read('toolkit/set/config.json');
    assert.deepEqual(config.owner, []);
    assert.ok(Object.values(config.api).every(provider => provider.key === ''));
    assert.deepEqual(read('toolkit/db/user/users.json'), {});
    assert.deepEqual(read('toolkit/db/audio.json'), { welcome: [], leave: [] });
    assert.ok(Array.isArray(read('toolkit/db/badwords.json')));
});

test('repeated setup preserves existing config and database bytes', t => {
    const root = mkdtempSync(join(tmpdir(), 'botmei-state-'));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    ensureRuntimeState(root);
    const files = [
        'toolkit/set/config.json', 'toolkit/db/cmd.json', 'toolkit/db/preferences.json',
        'toolkit/db/user/users.json', 'toolkit/db/links.json', 'toolkit/db/fquoted.json',
        'toolkit/db/audio.json', 'toolkit/db/badwords.json',
    ];
    if (process.platform !== 'win32') {
        for (const path of files) assert.equal(statSync(join(root, path)).mode & 0o777, 0o600);
    }
    for (const path of files) writeFileSync(join(root, path), '{"custom":true}\n');
    ensureRuntimeState(root);
    for (const path of files) assert.equal(readFileSync(join(root, path), 'utf8'), '{"custom":true}\n');
});
