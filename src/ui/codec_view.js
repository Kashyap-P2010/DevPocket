import { el } from './dom.js';
import { formatJsonText, toBase64, crc32Hex } from '../core/codec.js';
import { sha256Hex } from '../core/hash.js';


export function createCodecView(doc, history) {
  const inputA = doc.createElement('textarea');
  inputA.rows = 4;
  inputA.value = '{"env":"prod","port":8080}';
  const outPre = el('pre', { text: '', _doc: doc });

  function runFormat() {
    const res = formatJsonText(inputA.value, 2);
    outPre.textContent = res.ok ? res.formatted : `JSON Error: ${res.error}`;
  }

  function runHashes() {
    const raw = inputA.value;
    outPre.textContent = `SHA-256: ${sha256Hex(raw)}\nCRC-32: ${crc32Hex(raw)}\nBase64: ${toBase64(raw)}`;
  }

  const btnSave = el('button', { type: 'button', text: 'Save', _doc: doc });
  btnSave.addEventListener('click', () => {
    if (history && inputA.value.trim()) history.save('codec', 'Snippet', inputA.value.trim());
  });
  runHashes();

  return el('section', { className: 'tool-panel', _doc: doc }, [
    el('label', { text: 'Input Text / JSON', _doc: doc }, [inputA]),
    el('div', { className: 'btn-row', _doc: doc }, [
      el('button', { type: 'button', text: 'Format JSON', onClick: runFormat, _doc: doc }),
      el('button', { type: 'button', text: 'Hash / B64', onClick: runHashes, _doc: doc }),
      btnSave
    ]),
    outPre
  ]);
}
