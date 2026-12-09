import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeWheel, createInviteToken } from '../organization-utils.js';

test('summarizes marks by habit with percentage and streak', () => {
  const result = summarizeWheel({ names: ['Read'], marks: { '0-1': 1, '0-2': 1, '0-4': 1 } }, 4);
  assert.deepEqual(result[0], { name: 'Read', completedDays: [1, 2, 4], completed: 3, percentage: 75, bestStreak: 2 });
});

test('creates a compact invite token', () => {
  assert.equal(createInviteToken('12345678-1234-1234-1234-123456789abc'), '123456781234123412341234');
});
