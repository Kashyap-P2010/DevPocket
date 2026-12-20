import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCron, nextCronRuns, describeCron } from '../src/core/cron.js';


test('parseCron expands aliases and weekday ranges', () => {
  const spec = parseCron('*/15 9-17 * * MON-FRI');
  assert.deepEqual(Array.from(spec.minutes), [0, 15, 30, 45]);
  assert.equal(spec.dow.has(1), true);
  assert.equal(spec.dow.has(0), false);
  assert.throws(() => parseCron('* * *'), /5 or 6 fields/);
});


test('nextCronRuns computes UTC occurrences accurately', () => {
  const base = new Date('2026-06-01T08:50:00Z');
  const runs = nextCronRuns('*/15 9-17 * * MON-FRI', 3, base);
  assert.deepEqual(runs, [
    '2026-06-01T09:00:00.000Z',
    '2026-06-01T09:15:00.000Z',
    '2026-06-01T09:30:00.000Z'
  ]);
  const secRuns = nextCronRuns('*/20 * * * * *', 2, new Date('2026-06-01T09:00:05Z'));
  assert.deepEqual(secRuns, [
    '2026-06-01T09:00:20.000Z',
    '2026-06-01T09:00:40.000Z'
  ]);
});

test('parseCron normalizes Sunday token 7 to 0', () => {
  const runs = nextCronRuns('0 0 * * 7', 1, new Date('2026-06-13T12:00:00Z'));
  assert.equal(runs[0], '2026-06-14T00:00:00.000Z');
  assert.equal(new Date(runs[0]).getUTCDay(), 0);
});

test('describeCron summarizes 5 and 6 field schedules', () => {
  assert.match(describeCron('*/15 9-17 * * MON-FRI'), /every 15 minute/);
  assert.match(describeCron('@daily'), /at minute 0, during hour 0/);
});
