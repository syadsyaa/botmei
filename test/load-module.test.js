import assert from 'node:assert/strict';
import test from 'node:test';
import { loadBotModule } from '../toolkit/load-module.ts';

test('module loader caches initial imports and reloads on demand', async () => {
    const first = await loadBotModule('./toolkit/role.js');
    assert.equal(first, await loadBotModule('./toolkit/role.js'));
    assert.notEqual(first, await loadBotModule('./toolkit/role.js', true));
    assert.equal(typeof first.role, 'function');
});

test('module loader rejects non-local paths', () => {
    assert.throws(() => loadBotModule('../outside.js'));
    assert.throws(() => loadBotModule('node:fs'));
    assert.throws(() => loadBotModule('./package.json'));
});
