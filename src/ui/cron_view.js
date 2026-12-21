import { el } from './dom.js';
import { describeCron, nextCronRuns } from '../core/cron.js';


export function createCronView(doc, history) {
  const exprIn = doc.createElement('input');
  exprIn.type = 'text';
  exprIn.value = '*/15 * * * *';

  const summaryBox = el('div', { className: 'note-box', text: '', _doc: doc });
  const runsList = el('pre', { text: '', _doc: doc });
  const btnCalc = el('button', { type: 'button', text: 'Calculate Runs', _doc: doc });
  const btnSave = el('button', { type: 'button', text: 'Save', _doc: doc });

  function evaluate() {
    try {
      summaryBox.textContent = `Schedule: ${describeCron(exprIn.value)}`;
      runsList.textContent = nextCronRuns(exprIn.value, 5).join('\n');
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
    el('div', { className: 'btn-row', _doc: doc }, [btnCalc, btnSave]),
    summaryBox,
    runsList
  ]);
}
