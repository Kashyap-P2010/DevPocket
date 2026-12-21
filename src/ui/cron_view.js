import { el, clearChildren } from './dom.js';
import { describeCron, nextCronRuns } from '../core/cron.js';


export function createCronView(doc, history) {
  const exprIn = doc.createElement('input');
  exprIn.type = 'text';
  exprIn.value = '*/15 9-17 * * MON-FRI';

  const summaryBox = el('div', { className: 'note-box', text: '', _doc: doc });
  const runsList = el('pre', { text: '', _doc: doc });
  const btnCalc = el('button', { type: 'button', text: 'Calculate Runs', _doc: doc });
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
      summaryBox.textContent = `Schedule: ${describeCron(exprIn.value)}`;
      runsList.textContent = nextCronRuns(exprIn.value, 6).join('\n');
    } catch (err) {
      summaryBox.textContent = `Error: ${err.message}`;
      runsList.textContent = '';
    }
  }

  btnCalc.addEventListener('click', evaluate);
  btnSave.addEventListener('click', () => {
    if (history && exprIn.value.trim()) history.save('cron', exprIn.value.trim(), exprIn.value.trim());
  });
  evaluate();

  return el('section', { className: 'tool-panel', _doc: doc }, [
    el('label', { text: 'Cron Expression', _doc: doc }, [exprIn]),
    presetBar,
    el('div', { className: 'btn-row', _doc: doc }, [btnCalc, btnSave]),
    summaryBox,
    runsList
  ]);
}
