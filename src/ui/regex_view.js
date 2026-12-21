import { el } from './dom.js';
import { evaluateRegex } from '../core/regex.js';


export function createRegexView(doc, history) {
  const patIn = doc.createElement('input');
  patIn.type = 'text';
  patIn.value = '(\\w+)=([0-9]+)';

  const flagsIn = doc.createElement('input');
  flagsIn.type = 'text';
  flagsIn.value = 'g';

  const sampleBox = doc.createElement('textarea');
  sampleBox.rows = 3;
  sampleBox.value = 'port=8080 workers=4';

  const statusLine = el('div', { className: 'note-box', text: '', _doc: doc });
  const groupsPre = el('pre', { text: '', _doc: doc });
  const btnRun = el('button', { type: 'button', text: 'Test Pattern', _doc: doc });
  const btnSave = el('button', { type: 'button', text: 'Save', _doc: doc });

  function runTest() {
    const res = evaluateRegex(patIn.value, flagsIn.value, sampleBox.value);
    if (!res.ok) {
      statusLine.textContent = `Regex Error: ${res.error}`;
      groupsPre.textContent = '';
      return;
    }
    statusLine.textContent = `Matches: ${res.count}`;
    groupsPre.textContent = JSON.stringify(res.matches, null, 2);
  }

  btnRun.addEventListener('click', runTest);
  btnSave.addEventListener('click', () => {
    if (history && patIn.value) history.save('regex', patIn.value, patIn.value);
  });
  runTest();

  return el('section', { className: 'tool-panel', _doc: doc }, [
    el('label', { text: 'Regex Pattern', _doc: doc }, [patIn]),
    el('label', { text: 'Flags', _doc: doc }, [flagsIn]),
    el('label', { text: 'Sample Text', _doc: doc }, [sampleBox]),
    el('div', { className: 'btn-row', _doc: doc }, [btnRun, btnSave]),
    statusLine,
    groupsPre
  ]);
}
