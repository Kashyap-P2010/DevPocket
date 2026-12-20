import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateRegex } from '../src/core/regex.js';


test('evaluateRegex extracts named and indexed capture groups', () => {
  const res = evaluateRegex('(?<key>[a-z]+)=(\\d+)', 'gi', 'port=8080 retries=3');
  assert.equal(res.ok, true);
  assert.equal(res.count, 2);
  assert.deepEqual(res.matches[0].named, { key: 'port' });
  assert.deepEqual(res.matches[1].groups, ['retries', '3']);
});

test('evaluateRegex catches malformed syntax without crashing', () => {
  const bad = evaluateRegex('([unclosed', 'g', 'sample');
  assert.equal(bad.ok, false);
  assert.ok(bad.error.length > 0);
});

test('evaluateRegex advances past zero-width matches safely', () => {
  const res = evaluateRegex('a*', 'g', 'aba', 20);
  assert.equal(res.ok, true);
  assert.ok(res.count >= 3 && res.count <= 4);
});
