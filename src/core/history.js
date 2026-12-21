// Offline snippet history store compatible with Web localStorage or memory adapter
const DEFAULT_KEY = 'devpocket_history_v1';

export function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); }
  };
}

export class HistoryStore {
  constructor(storage = null, opts = {}) {
    this.storage = storage || createMemoryStorage();
    this.key = opts.key || DEFAULT_KEY;
    this.maxItems = Math.max(5, opts.maxItems || 40);
  }

  list() {
    try {
      const raw = this.storage.getItem(this.key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  save(tool, label, payload) {
    const items = this.list();
    const entry = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      tool: String(tool),
      label: String(label).slice(0, 64),
      payload: String(payload).slice(0, 4096),
      pinned: false,
      savedAt: new Date().toISOString()
    };
    const filtered = items.filter((it) => !(it.tool === entry.tool && it.payload === entry.payload));
    filtered.unshift(entry);
    this.storage.setItem(this.key, JSON.stringify(filtered.slice(0, this.maxItems)));
    return entry;
  }

  remove(id) {
    const before = this.list();
    const next = before.filter((it) => it.id !== id);
    if (next.length === before.length) return false;
    this.storage.setItem(this.key, JSON.stringify(next));
    return true;
  }
}
