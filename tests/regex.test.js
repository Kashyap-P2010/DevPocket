import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateRegex } from '../src/core/regex.js';


test('evaluateRegex captures basic indexed match groups', () => {
  const res = evaluateRegex('([a-z]+)=(\\d+)', '', 'port=8080');
  assert.equal(res.ok, true);
  assert.equal(res.count, 1);
  assert.deepEqual(res.matches[0].groups, ['port', '8080']);
});

test('evaluateRegex catches malformed syntax without crashing', () => {
  const bad = evaluateRegex('([unclosed', 'g', 'sample');
  assert.equal(bad.ok, false);
  assert.ok(bad.error.length > 0);
});
