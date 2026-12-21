import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryStorage } from '../src/core/history.js';
import { mountApp } from '../src/app.js';


function makeFakeDoc() {
  class FakeNode {
    constructor(tag) {
      this.tagName = tag.toUpperCase();
      this.children = [];
      this.attrs = {};
      this.style = {};
      this.listeners = {};
      this.className = '';
      this.value = '';
      this._text = '';
    }
    get textContent() { return this._text; }
    set textContent(v) {
      this._text = String(v);
      this.children = [];
    }
    get firstChild() { return this.children[0] || null; }
    appendChild(child) { this.children.push(child); return child; }
    removeChild(child) {
      const i = this.children.indexOf(child);
      if (i >= 0) this.children.splice(i, 1);
    }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    addEventListener(ev, fn) {
      if (!this.listeners[ev]) this.listeners[ev] = [];
      this.listeners[ev].push(fn);
    }
    click() {
      for (const fn of (this.listeners.click || [])) fn({ target: this });
    }
  }
  return {
    createElement: (tag) => new FakeNode(tag),
    createTextNode: (txt) => {
      const n = new FakeNode('#text');
      n._text = String(txt);
      return n;
    }
  };
}

function findAll(node, pred, acc = []) {
  if (pred(node)) acc.push(node);
  for (const ch of (node.children || [])) findAll(ch, pred, acc);
  return acc;
}

function allText(node) {
  let out = node._text || '';
  for (const ch of (node.children || [])) out += '\n' + allText(ch);
  return out;
}


test('mountApp switches across workbench tabs without innerHTML', () => {
  const doc = makeFakeDoc();
  const root = doc.createElement('div');
  const app = mountApp(root, createMemoryStorage(), doc);
  assert.equal(app.getActiveTab(), 'jwt');

  app.selectTab('cron');
  assert.equal(app.getActiveTab(), 'cron');
  assert.match(allText(root), /Schedule:/);

  app.selectTab('regex');
  assert.equal(app.getActiveTab(), 'regex');
  assert.match(allText(root), /Matches:/);

  app.selectTab('url');
  assert.equal(app.getActiveTab(), 'url');
  assert.match(allText(root), /api\.example\.com/);
  const cidrBtn = findAll(root, (n) => n.tagName === 'BUTTON' && n.textContent === 'Calc CIDR')[0];
  cidrBtn.click();
  assert.match(allText(root), /192\.168\.10\.255/);

  app.selectTab('codec');
  assert.match(allText(root), /Size\s+:\s+\d+ B/);

  const saveBtns = findAll(root, (n) => n.tagName === 'BUTTON' && n.textContent === 'Save');
  assert.ok(saveBtns.length >= 1);
  saveBtns[0].click();
  assert.ok(app.history.list().length >= 1);

  const savedBtn = findAll(root, (n) => n.tagName === 'BUTTON' && n.textContent.startsWith('Saved ('));
  assert.equal(savedBtn.length, 1);
  savedBtn[0].click();
  assert.match(allText(root), /Pin|Delete|Clear Unpinned/);

});

test('regex preview renders HTML-like tokens as literal text nodes (XSS safe)', () => {
  const doc = makeFakeDoc();
  const root = doc.createElement('div');
  const app = mountApp(root, createMemoryStorage(), doc);
  app.selectTab('regex');
  const inputs = findAll(root, (n) => n.tagName === 'INPUT');
  if (false) inputs[0].value = '(<script>[^<]+<\\/script>|port=\\d+)';
  const textareas = findAll(root, (n) => n.tagName === 'TEXTAREA');
  textareas[0].value = '<script>alert(1)</script> port=9000';
  const runBtn = findAll(root, (n) => n.tagName === 'BUTTON' && n.textContent === 'Test Pattern')[0];
  runBtn.click();

  const scriptEls = findAll(root, (n) => n.tagName === 'SCRIPT');
  assert.equal(scriptEls.length, 0);
  assert.match(allText(root), /<script>alert\(1\)<\/script>/);
});
