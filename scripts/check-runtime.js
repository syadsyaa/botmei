import assert from 'node:assert/strict';
import { mkdtempSync, cpSync, writeFileSync, readFileSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ensureRuntimeState } from '../toolkit/runtime-state.js';

const checkout = fileURLToPath(new URL('../', import.meta.url));
const originalCwd = process.cwd();
const root = mkdtempSync(join(tmpdir(), 'botmei-smoke-'));
try {
    ensureRuntimeState(root);
    const configPath = join(root, 'toolkit/set/config.json');
    const config = JSON.parse(readFileSync(configPath, 'utf8'));
    config.owner = ['1234567890@s.whatsapp.net']; // Synthetic; never connected.
    writeFileSync(configPath, JSON.stringify(config));
    cpSync(join(checkout, 'toolkit/set/locale'), join(root, 'toolkit/set/locale'), { recursive: true });
    process.chdir(root);
    await import(pathToFileURL(join(checkout, 'toolkit/set/global.js')).href);
    assert.ok(Object.keys(Data.infos).length > 0);
    const files = ['connection/systemConnext.js', 'toolkit/detector.js',
        ...['utils', 'client', 'interactive', 'reaction', 'events', 'stubTypeMsg', 'initialize'].map(name => 'helpers/' + name + '.js'),
        ...readdirSync(join(checkout, 'helpers/Events')).filter(file => file.endsWith('.js')).map(file => 'helpers/Events/' + file)];
    for (const file of files) {
        const module = await import(pathToFileURL(join(checkout, file)).href);
        assert.equal(typeof (module.default ?? module.Connecting), 'function', file);
    }
    console.log(`Loaded ${files.length} runtime modules offline (no WhatsApp connection).`);
} finally {
    process.chdir(originalCwd);
    rmSync(root, { recursive: true, force: true });
}
