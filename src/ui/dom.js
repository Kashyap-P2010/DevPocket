// Minimal XSS-safe DOM builder (zero innerHTML usage)
export function el(tag, attrs = {}, children = []) {
  const doc = attrs._doc || (typeof document !== 'undefined' ? document : null);
  if (!doc) throw new Error('DOM document unavailable');
  const node = doc.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === '_doc' || v === undefined || v === null) continue;
    if (k === 'text') {
      node.textContent = String(v);
    } else if (k === 'className') {
      node.className = String(v);
    } else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else {
      node.setAttribute(k, String(v));
    }
  }
  for (const child of (Array.isArray(children) ? children : [children])) {
    if (child === null || child === undefined) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(doc.createTextNode(String(child)));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

export function clearChildren(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

export async function copyPlainText(text, statusBtn) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(String(text));
      if (statusBtn) {
        const orig = statusBtn.textContent;
        statusBtn.textContent = 'Copied';
        setTimeout(() => { statusBtn.textContent = orig; }, 900);
      }
      return true;
    }
  } catch {
    // Clipboard blocked in non-secure webview context
  }
  return false;
}


export function formatByteCount(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}
