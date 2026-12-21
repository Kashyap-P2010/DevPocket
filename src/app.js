import { el, clearChildren } from './ui/dom.js';
import { HistoryStore } from './core/history.js';
import { createJwtView } from './ui/jwt_view.js';
import { createCronView } from './ui/cron_view.js';
import { createRegexView } from './ui/regex_view.js';
import { createCodecView } from './ui/codec_view.js';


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
    else stage.appendChild(createCodecView(doc, history));
    if (typeof refreshHistory === 'function') histBtn.textContent = `Saved (${history.list().length})`;
  }

  const tabs = [
    ['jwt', 'JWT'],
    ['cron', 'Cron'],
    ['regex', 'Regex'],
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
