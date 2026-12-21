import { el } from './dom.js';
import { verifyJwtHs256 } from '../core/jwt.js';


export function createJwtView(doc, history) {
  const tokenBox = doc.createElement('textarea');
  tokenBox.rows = 4;
  tokenBox.placeholder = 'Paste JWT header.payload.signature';

  const secretIn = doc.createElement('input');
  secretIn.type = 'text';
  secretIn.placeholder = 'HMAC secret (optional)';

  const outPre = el('pre', { text: 'Paste a JWT token to inspect claims.', _doc: doc });
  const btnInspect = el('button', { type: 'button', text: 'Inspect & Verify', _doc: doc });
  const btnSave = el('button', { type: 'button', text: 'Save', _doc: doc });

  btnInspect.addEventListener('click', () => {
    try {
      const res = verifyJwtHs256(tokenBox.value, secretIn.value || null);
      outPre.textContent = JSON.stringify(res, null, 2);
    } catch (err) {
      outPre.textContent = `Error: ${err.message}`;
    }
  });
  btnSave.addEventListener('click', () => {
    if (history && tokenBox.value.trim()) history.save('jwt', 'JWT token', tokenBox.value.trim());
  });

  return el('section', { className: 'tool-panel', _doc: doc }, [
    el('label', { text: 'Encoded Token', _doc: doc }, [tokenBox]),
    el('label', { text: 'HS256 Secret', _doc: doc }, [secretIn]),
    el('div', { className: 'btn-row', _doc: doc }, [btnInspect, btnSave]),
    outPre
  ]);
}
