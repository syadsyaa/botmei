import assert from 'node:assert/strict';
import test from 'node:test';
import gtts from '../machine/gtts.js';

test('a long initial token does not generate an empty TTS request', () => {
    const token = 'a'.repeat(201);
    assert.deepEqual(gtts('id').tokenize(token), [token]);
});

test('ordinary text keeps its content when tokenized', () => {
    assert.deepEqual(gtts('id').tokenize('hello world'), ['hello world']);
});
