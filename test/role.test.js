import assert from 'node:assert/strict';
import test from 'node:test';
import { role } from '../toolkit/role.js';

const tiers = [
    [10, 'Gak kenal'],
    [30, 'Baru kenal'],
    [50, 'Temen biasa'],
    [100, 'Temen Ngobrol'],
    [150, 'Temen Gosip'],
    [300, 'Temen Lama'],
    [350, 'Temen Hangout'],
    [500, 'Temen Deket'],
    [650, 'Temen Akrab'],
    [800, 'Temen Baik'],
    [1350, 'Sahabat'],
    [3200, 'Sahabat Deket'],
    [4550, 'Sahabat Sejati'],
    [10000, 'Pacar'],
    [Infinity, '🎀Soulmate🦋'],
];

test('zero conversations starts in the first tier', () => {
    assert.equal(role(0), tiers[0][1]);
});

for (let i = 0; i < tiers.length - 1; i++) {
    const [limit, label] = tiers[i];
    test(`relationship tier at ${limit} and ${limit + 1} conversations`, () => {
        assert.equal(role(limit), label);
        assert.equal(role(limit + 1), tiers[i + 1][1]);
    });
}
