import { el, clearChildren } from './dom.js';
import { evaluateRegex } from '../core/regex.js';


function renderHighlighted(doc, holder, text, matches) {
  clearChildren(holder);
  if (!matches || matches.length === 0) {
    holder.appendChild(doc.createTextNode(text || '(empty)'));
    return;
  }
  let cursor = 0;
  for (const m of matches) {
    if (m.index > cursor) {
      holder.appendChild(doc.createTextNode(text.slice(cursor, m.index)));
    }
    const mark = doc.createElement('mark');
    mark.textContent = m.match;
    holder.appendChild(mark);
    cursor = Math.max(cursor, m.end);
  }
  if (cursor < text.length) {
    holder.appendChild(doc.createTextNode(text.slice(cursor)));
  }
}

export function createRegexView(doc, history) {
  const patIn = doc.createElement('input');
  patIn.type = 'text';
  patIn.placeholder = 'Pattern e.g. (?<key>[a-z]+)=(\\d+)';
  patIn.value = '(?<key>[a-z]+)=(\\d+)';

  const flagsIn = doc.createElement('input');
  flagsIn.type = 'text';
  flagsIn.placeholder = 'Flags e.g. gi';
  flagsIn.value = 'gi';

  const sampleBox = doc.createElement('textarea');
  sampleBox.rows = 4;
  sampleBox.value = 'port=8080 retries=3 timeout=250';

  const statusLine = el('div', { className: 'note-box', text: '', _doc: doc });
  const previewPre = el('pre', { className: 'highlight-box', _doc: doc });
  const groupsPre = el('pre', { text: '', _doc: doc });

  const btnRun = el('button', { type: 'button', text: 'Test Pattern', _doc: doc });
  const btnSave = el('button', { type: 'button', text: 'Save', _doc: doc });

  function runTest() {
    const res = evaluateRegex(patIn.value, flagsIn.value, sampleBox.value);
    if (!res.ok) {
      statusLine.textContent = `Regex Error: ${res.error}`;
      clearChildren(previewPre);
      groupsPre.textContent = '';
      return;
    }
    statusLine.textContent = `Matches: ${res.count} (flags: /${res.flags || ''})`;
    renderHighlighted(doc, previewPre, sampleBox.value, res.matches);
    groupsPre.textContent = res.matches.length
      ? JSON.stringify(res.matches.map((m) => ({ match: m.match, groups: m.groups, named: m.named })), null, 2)
      : 'No matches captured.';
  }

  btnRun.addEventListener('click', runTest);
  btnSave.addEventListener('click', () => {
    if (history && patIn.value) history.save('regex', `/${patIn.value}/${flagsIn.value}`, patIn.value);
  });

  runTest();

  return el('section', { className: 'tool-panel', _doc: doc }, [
    el('label', { text: 'Regex Pattern', _doc: doc }, [patIn]),
    el('label', { text: 'Flags', _doc: doc }, [flagsIn]),
    el('label', { text: 'Sample Text', _doc: doc }, [sampleBox]),
    el('div', { className: 'btn-row', _doc: doc }, [btnRun, btnSave]),
    statusLine,
    previewPre,
    groupsPre
  ]);
}
