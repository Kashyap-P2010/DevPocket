import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCron, nextCronRuns } from '../src/core/cron.js';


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
});
