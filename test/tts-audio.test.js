import assert from 'node:assert/strict';
import { readFile, writeFile, access } from 'node:fs/promises';
import { dirname } from 'node:path';
import test from 'node:test';
import { sendTemporaryTts } from '../toolkit/tts-audio.js';

for (const failure of [null, 'save', 'convert', 'send']) {
    test(`temporary audio cleanup: ${failure ?? 'success'}`, async () => {
        let directory;
        const calls = [];
        const check = stage => {
            calls.push(stage);
            if (failure === stage) throw new Error(stage);
        };
        const task = sendTemporaryTts({
            text: 'test',
            tts: { async save(input, text) {
                directory = dirname(input);
                await writeFile(input, text);
                check('save');
            }},
            async convert(input, output) {
                assert.equal(await readFile(input, 'utf8'), 'test');
                await writeFile(output, 'audio');
                check('convert');
            },
            async send(output) {
                assert.equal(await readFile(output, 'utf8'), 'audio');
                check('send');
            },
        });
        if (failure) await assert.rejects(task, new RegExp(failure));
        else await task;
        assert.deepEqual(calls, ['save', 'convert', 'send'].slice(0, failure ? ['save', 'convert', 'send'].indexOf(failure) + 1 : 3));
        await assert.rejects(access(directory), { code: 'ENOENT' });
    });
}
