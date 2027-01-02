import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const defaults = fileURLToPath(new URL('./defaults/', import.meta.url));
const seeds = {
    'toolkit/db/cmd.json': { total: 0, ai_response: 0, cmd: [] },
    'toolkit/db/preferences.json': {},
    'toolkit/db/user/users.json': {},
    'toolkit/db/links.json': [],
    'toolkit/db/fquoted.json': {},
    'toolkit/db/audio.json': { welcome: [], leave: [] },
};

export function ensureRuntimeState(root = process.cwd()) {
    // Exclusive creation is essential: existing user state must never be overwritten.
    function create(relative, write) {
        const destination = join(root, relative);
        mkdirSync(dirname(destination), { recursive: true });
        try { write(destination); }
        catch (error) { if (error.code !== 'EEXIST') throw error; }
    }
    for (const [path, content] of Object.entries(seeds)) {
        create(path, destination => writeFileSync(destination, JSON.stringify(content, null, 2), { flag: 'wx', mode: 0o600 }));
    }
    create('toolkit/db/badwords.json', destination => writeFileSync(destination, readFileSync(join(defaults, 'badwords.json')), { flag: 'wx', mode: 0o600 }));
    create('toolkit/set/config.json', destination => writeFileSync(destination, readFileSync(join(defaults, 'config.example.json')), { flag: 'wx', mode: 0o600 }));
}
