import { el, clearChildren } from './ui/dom.js';
import { HistoryStore } from './core/history.js';
import { createJwtView } from './ui/jwt_view.js';
import { createCronView } from './ui/cron_view.js';
import { createRegexView } from './ui/regex_view.js';
import { createCodecView } from './ui/codec_view.js';
import { createUrlView } from './ui/url_view.js';


export function mountApp(root, storage = null, docRef = null) {
  const doc = docRef || (typeof document !== 'undefined' ? document : null);
  if (!doc || !root) throw new Error('DOM root required to mount DevPocket');

  const backedStorage = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
  const history = new HistoryStore(backedStorage);
  let activeTab = 'jwt';
  let showingHistory = false;

  const stage = el('main', { className: 'stage', _doc: doc });
  const histPanel = el('section', { className: 'hist-panel', _doc: doc });
  histPanel.style.display = 'none';

  const histBtn = el('button', { type: 'button', className: 'tab-btn', text: 'Saved (0)', _doc: doc });
  const tabButtons = {};

  function refreshHistory() {
    clearChildren(histPanel);
    const items = history.list();
    histBtn.textContent = `Saved (${items.length})`;
    if (items.length === 0) {
      histPanel.appendChild(el('p', { className: 'muted', text: 'No saved snippets yet.', _doc: doc }));
      return;
    }

    const clrBtn = el('button', { type: 'button', text: 'Clear Unpinned', _doc: doc });
    clrBtn.addEventListener('click', () => {
      history.clearUnpinned();
      refreshHistory();
    });
    histPanel.appendChild(el('div', { className: 'btn-row', _doc: doc }, [clrBtn]));

    for (const item of items) {
      const rmBtn = el('button', { type: 'button', text: 'Delete', _doc: doc });
      rmBtn.addEventListener('click', () => {
        history.remove(item.id);
        refreshHistory();
      });
      const pinBtn = el('button', { type: 'button', text: item.pinned ? 'Unpin' : 'Pin', _doc: doc });
      pinBtn.addEventListener('click', () => {
        history.togglePin(item.id);
        refreshHistory();
      });
      const row = el('div', { className: 'hist-row', _doc: doc }, [
        el('div', { className: 'hist-meta', text: `[${item.tool}] ${item.label} (${item.savedAt.slice(0, 19)}Z)`, _doc: doc }),
        el('pre', { className: 'hist-body', text: item.payload, _doc: doc }),
        el('div', { className: 'btn-row', _doc: doc }, [pinBtn, rmBtn])
      ]);
      histPanel.appendChild(row);
    }
  }

  function renderTab(tabId) {
    activeTab = tabId;
    showingHistory = false;
    histPanel.style.display = 'none';
    stage.style.display = 'block';
    for (const [k, btn] of Object.entries(tabButtons)) {
      btn.className = k === activeTab ? 'tab-btn active' : 'tab-btn';
    }
    clearChildren(stage);
    if (tabId === 'jwt') stage.appendChild(createJwtView(doc, history));
    else if (tabId === 'cron') stage.appendChild(createCronView(doc, history));
    else if (tabId === 'regex') stage.appendChild(createRegexView(doc, history));
    else if (tabId === 'url') stage.appendChild(createUrlView(doc, history));
    else stage.appendChild(createCodecView(doc, history));
    if (typeof refreshHistory === 'function') histBtn.textContent = `Saved (${history.list().length})`;
  }

  const tabs = [
    ['jwt', 'JWT'],
    ['cron', 'Cron'],
    ['regex', 'Regex'],
    ['url', 'URL / CIDR'],
    ['codec', 'JSON / Hash']
  ];

  const nav = el('nav', { className: 'tab-bar', _doc: doc });
  for (const [id, label] of tabs) {
    const btn = el('button', { type: 'button', className: 'tab-btn', text: label, _doc: doc });
    btn.addEventListener('click', () => renderTab(id));
    tabButtons[id] = btn;
    nav.appendChild(btn);
  }

  histBtn.addEventListener('click', () => {
    showingHistory = !showingHistory;
    if (showingHistory) {
      stage.style.display = 'none';
      histPanel.style.display = 'block';
      if (typeof refreshHistory === 'function') refreshHistory();
    } else {
      renderTab(activeTab);
    }
  });
  nav.appendChild(histBtn);

  const header = el('header', { className: 'app-hdr', _doc: doc }, [
    el('h1', { text: 'DevPocket', _doc: doc }),
    el('p', { className: 'sub', text: 'Offline JWT, Cron, Regex, URL/CIDR & Hash Workbench', _doc: doc })
  ]);

  clearChildren(root);
  root.appendChild(header);
  root.appendChild(nav);
  root.appendChild(stage);
  root.appendChild(histPanel);
  renderTab('jwt');

  return {
    selectTab: renderTab,
    getActiveTab: () => activeTab,
    history
  };
}


if (typeof document !== 'undefined') {
  const boot = () => {
    const root = document.getElementById('app');
    if (root) mountApp(root);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}
