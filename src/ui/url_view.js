import { el } from './dom.js';
import { parseUrlDetails, inspectCidr } from '../core/url.js';


export function createUrlView(doc, history) {
  const urlIn = doc.createElement('input');
  urlIn.type = 'text';
  urlIn.placeholder = 'https://api.example.com/v1/items?page=2&limit=50';
  urlIn.value = 'https://api.example.com/v1/items?page=2&limit=50&sort=asc';

  const cidrIn = doc.createElement('input');
  cidrIn.type = 'text';
  cidrIn.placeholder = '192.168.10.0/24';
  cidrIn.value = '192.168.10.42/24';

  const outPre = el('pre', { text: '', _doc: doc });

  function runUrl() {
    try {
      const info = parseUrlDetails(urlIn.value);
      outPre.textContent = JSON.stringify(info, null, 2);
    } catch (err) {
      outPre.textContent = `URL Error: ${err.message}`;
    }
  }

  function runCidr() {
    try {
      const net = inspectCidr(cidrIn.value);
      outPre.textContent = JSON.stringify(net, null, 2);
    } catch (err) {
      outPre.textContent = `CIDR Error: ${err.message}`;
    }
  }

  const btnUrl = el('button', { type: 'button', text: 'Inspect URL', onClick: runUrl, _doc: doc });
  const btnCidr = el('button', { type: 'button', text: 'Calc CIDR', onClick: runCidr, _doc: doc });
  const btnSave = el('button', { type: 'button', text: 'Save', _doc: doc });
  btnSave.addEventListener('click', () => {
    if (history && urlIn.value.trim()) history.save('url', 'URL / CIDR', urlIn.value.trim());
  });

  runUrl();

  return el('section', { className: 'tool-panel', _doc: doc }, [
    el('label', { text: 'URL & Query String', _doc: doc }, [urlIn]),
    el('label', { text: 'IPv4 CIDR Subnet', _doc: doc }, [cidrIn]),
    el('div', { className: 'btn-row', _doc: doc }, [btnUrl, btnCidr, btnSave]),
    outPre
  ]);
}
