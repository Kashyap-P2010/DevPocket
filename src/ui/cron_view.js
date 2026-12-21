import { el, clearChildren, copyPlainText } from './dom.js';
import { describeCron, nextCronRuns } from '../core/cron.js';


export function createCronView(doc, history) {
  const exprIn = doc.createElement('input');
  exprIn.type = 'text';
  exprIn.placeholder = '*/15 9-17 * * MON-FRI or @daily';
  exprIn.value = '*/15 9-17 * * MON-FRI';

  const countIn = doc.createElement('input');
  countIn.type = 'number';
  countIn.min = '1';
  countIn.max = '25';
  countIn.value = '8';

  const summaryBox = el('div', { className: 'note-box', text: '', _doc: doc });
  const runsList = el('pre', { text: '', _doc: doc });
  const btnCalc = el('button', { type: 'button', text: 'Calculate Runs', _doc: doc });
  const btnCopy = el('button', { type: 'button', text: 'Copy Times', _doc: doc });
  const btnSave = el('button', { type: 'button', text: 'Save', _doc: doc });

  const presetBar = el('div', { className: 'btn-row', _doc: doc });
  for (const p of ['@hourly', '@daily', '*/5 * * * *', '0 9 * * MON-FRI']) {
    const pb = el('button', { type: 'button', className: 'preset-btn', text: p, _doc: doc });
    pb.addEventListener('click', () => {
      exprIn.value = p;
      evaluate();
    });
    presetBar.appendChild(pb);
  }

  function evaluate() {
    clearChildren(summaryBox);
    try {
      const desc = describeCron(exprIn.value);
      const cnt = Number.parseInt(countIn.value || '8', 10) || 8;
      const runs = nextCronRuns(exprIn.value, cnt);
      summaryBox.textContent = `Schedule: ${desc}`;
      runsList.textContent = runs.map((ts, idx) => `${String(idx + 1).padStart(2, ' ')}. ${ts}`).join('\n');
    } catch (err) {
      summaryBox.textContent = `Error: ${err.message}`;
      runsList.textContent = '';
    }
  }

  btnCalc.addEventListener('click', evaluate);
  btnCopy.addEventListener('click', () => copyPlainText(runsList.textContent, btnCopy));
  btnSave.addEventListener('click', () => {
    if (history && exprIn.value.trim()) history.save('cron', exprIn.value.trim(), exprIn.value.trim());
  });

  evaluate();

  return el('section', { className: 'tool-panel', _doc: doc }, [
    el('label', { text: 'Cron Expression (5 or 6 field / UTC)', _doc: doc }, [exprIn]),
    el('label', { text: 'Next Run Count', _doc: doc }, [countIn]),
    presetBar,
    el('div', { className: 'btn-row', _doc: doc }, [btnCalc, btnCopy, btnSave]),
    summaryBox,
    runsList
  ]);
}
