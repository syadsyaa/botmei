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
    const bunParser = process.versions.bun ? new Bun.Transpiler({ loader: 'js' }) : null;
    const failed = files.filter(file => {
        if (bunParser) {
            try {
                bunParser.transformSync(readFileSync(resolve(root, file), 'utf8'));
                return false;
            } catch {
                return true;
            }
        }
        const result = spawnSync(process.execPath, ['--check', file], {
            cwd: root,
            stdio: 'ignore',
            timeout: 10000,
        });
        return result.status !== 0;
    });
    assert.deepEqual(failed, [], 'JavaScript syntax checks failed');
});

test('syntax checker rejects malformed JavaScript', () => {
    const invalid = 'const = ;';
    if (process.versions.bun) {
        assert.throws(() => new Bun.Transpiler({ loader: 'js' }).transformSync(invalid));
    } else {
        const result = spawnSync(process.execPath, ['--check', '-'], { input: invalid });
        assert.equal(result.error, undefined);
        assert.equal(result.signal, null);
        assert.equal(result.status, 1);
    }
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
