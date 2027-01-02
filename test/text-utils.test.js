import assert from 'node:assert/strict';
import test from 'node:test';
import { randomItem, extractMentions } from '../toolkit/text-utils.ts';

test('random selection returns an existing item and handles empty input', () => {
    assert.equal(randomItem([]), undefined);
    assert.equal(randomItem(['only']), 'only');
    assert.ok(['a', 'b'].includes(randomItem(['a', 'b'])));
});

test('text mentions become WhatsApp phone-address JIDs', () => {
    assert.deepEqual(extractMentions('Hello @123456789 @987654321'), ['123456789@s.whatsapp.net', '987654321@s.whatsapp.net']);
    assert.deepEqual(extractMentions('unrelated @abc @123'), []);
});
