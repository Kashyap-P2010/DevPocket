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

  _write(items) {
    this.storage.setItem(this.key, JSON.stringify(items));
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
    const trimmed = [];
    for (const it of filtered) {
      if (it.pinned || trimmed.length < this.maxItems) trimmed.push(it);
    }
    this._write(trimmed);
    return entry;
  }

  togglePin(id) {
    const items = this.list();
    const hit = items.find((it) => it.id === id);
    if (!hit) return false;
    hit.pinned = !hit.pinned;
    this._write(items);
    return hit.pinned;
  }

  remove(id) {
    const before = this.list();
    const next = before.filter((it) => it.id !== id);
    if (next.length === before.length) return false;
    this._write(next);
    return true;
  }

  clearUnpinned() {
    const pinned = this.list().filter((it) => it.pinned);
    this._write(pinned);
    return pinned.length;
  }
}
