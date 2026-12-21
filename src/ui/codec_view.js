import { el, copyPlainText, formatByteCount } from './dom.js';
import {
  formatJsonText, toBase64, fromBase64,
  crc32Hex, convertTimestamp, diffJsonValues, utf8ToBytes
} from '../core/codec.js';
import { sha256Hex } from '../core/hash.js';


export function createCodecView(doc, history) {
  const inputA = doc.createElement('textarea');
  inputA.rows = 4;
  inputA.value = '{"env":"prod","port":8080,"tls":true}';

  const inputB = doc.createElement('textarea');
  inputB.rows = 3;
  inputB.placeholder = 'Optional second JSON or Epoch/ISO time';
  inputB.value = '{"env":"prod","port":9090,"tls":true}';

  const outPre = el('pre', { text: '', _doc: doc });

  function runFormat() {
    const res = formatJsonText(inputA.value, 2);
    outPre.textContent = res.ok ? res.formatted : `JSON Error: ${res.error}`;
  }

  function runDiff() {
    try {
      const diffs = diffJsonValues(JSON.parse(inputA.value), JSON.parse(inputB.value));
      outPre.textContent = diffs.length ? JSON.stringify(diffs, null, 2) : 'Identical JSON trees';
    } catch (err) {
      outPre.textContent = `Diff Error: ${err.message}`;
    }
  }

  function runHashes() {
    const raw = inputA.value;
    const sizeLabel = formatByteCount(utf8ToBytes(raw).length);
    outPre.textContent = [
      `Size    : ${sizeLabel}`,
      `SHA-256 : ${sha256Hex(raw)}`,
      `CRC-32  : ${crc32Hex(raw)}`,
      `Base64  : ${toBase64(raw)}`,
      `URL Enc : ${encodeURIComponent(raw)}`
    ].join('\n');
  }

  function runDecode() {
    try {
      outPre.textContent = fromBase64(inputA.value);
    } catch (err) {
      outPre.textContent = `Decode Error: ${err.message}`;
    }
  }

  function runTime() {
    try {
      const val = inputB.value.trim() || String(Math.floor(Date.now() / 1000));
      outPre.textContent = JSON.stringify(convertTimestamp(val), null, 2);
    } catch (err) {
      outPre.textContent = `Time Error: ${err.message}`;
    }
  }

  const btnCopy = el('button', { type: 'button', text: 'Copy Output', _doc: doc });
  btnCopy.addEventListener('click', () => copyPlainText(outPre.textContent, btnCopy));
  const btnSave = el('button', { type: 'button', text: 'Save', _doc: doc });
  btnSave.addEventListener('click', () => {
    if (history && inputA.value.trim()) history.save('codec', 'Snippet', inputA.value.trim());
  });

  runHashes();

  return el('section', { className: 'tool-panel', _doc: doc }, [
    el('label', { text: 'Primary Input (JSON / Text / Base64)', _doc: doc }, [inputA]),
    el('label', { text: 'Compare JSON / Timestamp Input', _doc: doc }, [inputB]),
    el('div', { className: 'btn-row', _doc: doc }, [
      el('button', { type: 'button', text: 'Format JSON', onClick: runFormat, _doc: doc }),
      el('button', { type: 'button', text: 'JSON Diff', onClick: runDiff, _doc: doc }),
      el('button', { type: 'button', text: 'Hash / B64 / URL', onClick: runHashes, _doc: doc }),
      el('button', { type: 'button', text: 'Decode B64', onClick: runDecode, _doc: doc }),
      el('button', { type: 'button', text: 'Epoch <-> ISO', onClick: runTime, _doc: doc }),
      btnCopy,
      btnSave
    ]),
    outPre
  ]);
}
