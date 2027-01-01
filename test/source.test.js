import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));

function tracked(pattern) {
    return execFileSync('git', ['ls-files', '-z', '--', pattern], {
        cwd: root,
        encoding: 'utf8',
    }).split('\0').filter(Boolean);
}

test('tracked JavaScript parses without executing bot code', () => {
    const files = tracked('*.js');
    assert.ok(files.length > 0, 'No tracked JavaScript found');
    const failed = files.filter(file => {
        const result = spawnSync(process.execPath, ['--check', file], {
            cwd: root,
            stdio: 'ignore',
            timeout: 10000,
        });
        return result.status !== 0;
    });
    assert.deepEqual(failed, [], 'JavaScript syntax checks failed');
});

test('tracked JSON parses without printing configuration values', () => {
    const files = tracked('*.json');
    assert.ok(files.length > 0, 'No tracked JSON found');
    const failed = files.filter(file => {
        try {
            JSON.parse(readFileSync(resolve(root, file), 'utf8'));
            return false;
        } catch {
            return true;
        }
    });
    assert.deepEqual(failed, [], 'Invalid JSON in tracked files');
});
