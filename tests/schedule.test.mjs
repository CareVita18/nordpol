import { test } from 'node:test';
import assert from 'node:assert/strict';
import { YEAR, MEETING_DAYS, unlockAt, isUnlocked, todayDoor, unlockLabel } from '../js/schedule.js';

const at = (d, h = 0, m = 0) => new Date(2026, 11, d, h, m);

test('door 1 opens at midnight on Dec 1', () => {
  assert.equal(isUnlocked(1, new Date(2026, 10, 30, 23, 59)), false);
  assert.equal(isUnlocked(1, at(1, 0, 0)), true);
});

test('past doors stay open', () => {
  assert.equal(isUnlocked(2, at(3, 0, 30)), true);
});

test('every door is locked on the evening of Nov 30', () => {
  for (let d = 1; d <= 24; d++) assert.equal(isUnlocked(d, new Date(2026, 10, 30, 22)), false);
});

test('every door is open in January 2027', () => {
  for (let d = 1; d <= 24; d++) assert.equal(isUnlocked(d, new Date(2027, 0, 5)), true);
});

test('unlockAt is local midnight of the day', () => {
  assert.equal(YEAR, 2026);
  assert.equal(unlockAt(24).getTime(), at(24).getTime());
});

test('unlockLabel names weekday and date in German', () => {
  assert.equal(unlockLabel(2), 'Mittwoch, 2.12.');
  assert.equal(unlockLabel(24), 'Donnerstag, 24.12.');
});

test('meeting days are the three Mondays 7, 14, 21', () => {
  assert.deepEqual(MEETING_DAYS, [7, 14, 21]);
  for (const d of MEETING_DAYS) assert.equal(new Date(2026, 11, d).getDay(), 1);
});

test('todayDoor returns the date of December 1-24 only', () => {
  assert.equal(todayDoor(at(5, 10)), 5);
  assert.equal(todayDoor(new Date(2026, 10, 30)), null);
  assert.equal(todayDoor(at(25)), null);
});
