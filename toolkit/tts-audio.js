import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

async function convertAudio(input, output) {
    await run('ffmpeg', ['-i', input, '-ar', '48000', '-vn', '-c:a', 'libopus', output]);
}

export async function sendTemporaryTts({ tts, text, send, convert = convertAudio }) {
    const directory = await mkdtemp(join(tmpdir(), 'botmei-tts-'));
    try {
        const input = join(directory, 'speech.mp3');
        const output = join(directory, 'speech.opus');
        await tts.save(input, text);
        await convert(input, output);
        await send(output);
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
}
