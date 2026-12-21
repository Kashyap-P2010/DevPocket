import { el, copyPlainText } from './dom.js';
import { verifyJwtHs256, signJwtHs256 } from '../core/jwt.js';


export function createJwtView(doc, history) {
  const tokenBox = doc.createElement('textarea');
  tokenBox.rows = 4;
  tokenBox.placeholder = 'Paste JWT header.payload.signature';
  tokenBox.value = signJwtHs256(
    { sub: 'dev_42', role: 'admin', exp: Math.floor(Date.now() / 1000) + 3600 },
    'dev-secret'
  );

  const secretIn = doc.createElement('input');
  secretIn.type = 'text';
  secretIn.placeholder = 'HMAC secret (optional)';
  secretIn.value = 'dev-secret';

  const outPre = doc.createElement('pre');
  outPre.textContent = 'Ready';

  const btnInspect = el('button', { type: 'button', text: 'Inspect & Verify', _doc: doc });
  const btnSignSample = el('button', { type: 'button', text: 'New Sample JWT', _doc: doc });
  const btnCopy = el('button', { type: 'button', text: 'Copy Payload', _doc: doc });
  const btnSave = el('button', { type: 'button', text: 'Save', _doc: doc });

  function runInspect() {
    try {
      const res = verifyJwtHs256(tokenBox.value, secretIn.value || null);
      const summary = {
        signatureValid: res.signatureValid,
        active: res.active,
        expired: res.expired,
        notYetValid: res.notYetValid,
        remainingSec: res.remainingSec,
        header: res.header,
        payload: res.payload
      };
      outPre.textContent = JSON.stringify(summary, null, 2);
    } catch (err) {
      outPre.textContent = `Error: ${err.message}`;
    }
  }

  btnInspect.addEventListener('click', runInspect);
  btnSignSample.addEventListener('click', () => {
    const exp = Math.floor(Date.now() / 1000) + 7200;
    tokenBox.value = signJwtHs256({ sub: 'user_9', scope: 'read:keys', exp }, secretIn.value || 'dev-secret');
    runInspect();
  });
  btnCopy.addEventListener('click', () => copyPlainText(outPre.textContent, btnCopy));
  btnSave.addEventListener('click', () => {
    if (history && tokenBox.value.trim()) history.save('jwt', 'JWT token', tokenBox.value.trim());
  });

  runInspect();

  return el('section', { className: 'tool-panel', _doc: doc }, [
    el('label', { text: 'Encoded Token', _doc: doc }, [tokenBox]),
    el('label', { text: 'HS256 Secret', _doc: doc }, [secretIn]),
    el('div', { className: 'btn-row', _doc: doc }, [btnInspect, btnSignSample, btnCopy, btnSave]),
    outPre
  ]);
}
