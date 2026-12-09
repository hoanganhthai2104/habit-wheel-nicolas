import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeWheel, createInviteToken, summarizeMembers, monthKey } from '../organization-utils.js';

test('summarizes marks by habit with percentage and streak', () => {
  const result = summarizeWheel({ names: ['Read'], marks: { '0-1': 1, '0-2': 1, '0-4': 1 } }, 4);
  assert.deepEqual(result[0], { name: 'Read', completedDays: [1, 2, 4], completed: 3, percentage: 75, bestStreak: 2 });
});

test('creates a compact invite token', () => {
  assert.equal(createInviteToken('12345678-1234-1234-1234-123456789abc'), '123456781234123412341234');
});

test('ranks members by completed tasks then progress', () => {
  const rows = summarizeMembers([{ user_id: 'a' }, { user_id: 'b' }], { a: { names: ['Read'], marks: { '0-1': 1 } }, b: { names: ['Read'], marks: {} } }, 2);
  assert.equal(rows[0].user_id, 'a');
  assert.equal(rows[0].rank, 1);
  assert.equal(rows[0].percent, 50);
});

test('formats a month key for the dashboard query', () => {
  assert.equal(monthKey(new Date(2026, 11, 9)), '2026-12-01');
});
