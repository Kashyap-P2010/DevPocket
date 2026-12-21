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

test('HistoryStore preserves pinned snippets across eviction and clearUnpinned', () => {
  const store = new HistoryStore(createMemoryStorage(), { maxItems: 5 });
  const pinned = store.save('cron', 'Prod cron', '*/5 * * * *');
  assert.equal(store.togglePin(pinned.id), true);

  for (let i = 0; i < 6; i++) {
    store.save('codec', `Item ${i}`, `payload-${i}`);
  }
  const items = store.list();
  assert.equal(items.some((x) => x.id === pinned.id), true);

  const keptCount = store.clearUnpinned();
  assert.equal(keptCount, 1);
  assert.equal(store.list().length, 1);
});
