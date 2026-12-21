import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryStorage, HistoryStore } from '../src/core/history.js';


test('HistoryStore saves, lists, and removes entries safely', () => {
  const store = new HistoryStore(createMemoryStorage());
  const first = store.save('jwt', 'Token A', 'aaa.bbb.ccc');
  assert.equal(store.list().length, 1);
  assert.equal(store.list()[0].label, 'Token A');
  assert.equal(store.remove(first.id), true);
  assert.equal(store.remove('missing-id'), false);
});

test('HistoryStore recovers from malformed storage JSON safely', () => {
  const mem = createMemoryStorage();
  mem.setItem('devpocket_history_v1', '{not-json');
  const store = new HistoryStore(mem);
  assert.deepEqual(store.list(), []);
});
