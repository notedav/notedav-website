// The note on the first screen of /hosting: encrypted in the browser on every input, nothing is sent.
// Same container as in the apps: "SNC1", version 1, 12 byte nonce, AES-256-GCM, AAD 0x01 + "note:<id>".
// The key is random and only lives in this page (no passphrase involved).
const $ = id => document.getElementById(id);
const id = '7c1e0a92-4b6d-4f0e-9d1a-3e5b2c8f6a41';
const enc = new TextEncoder();
const hx = b => b.toString(16).padStart(2, '0');
let key, t;
const seal = async () => {
  if (!globalThis.crypto?.subtle) { $('hex').textContent = 'This needs a browser with WebCrypto.'; return; }
  key ??= await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  // Fields, order and indentation as in Note.kt (Gson, setPrettyPrinting), so the size in the table is right
  const now = Date.now();
  const note = JSON.stringify({ id, title: $('t').value, content: $('c').value, createdAt: now, updatedAt: now,
    deviceId: 'android-9f2c61b04e7d8a35', syncStatus: 'SYNCED', noteType: 'TEXT', color: '#FDCFE8', contentUpdatedAt: now }, null, 2);
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const aad = new Uint8Array([1, ...enc.encode('note:' + id)]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce, additionalData: aad }, key, enc.encode(note)));
  const code = $('hex');
  code.replaceChildren(
    Object.assign(document.createElement('b'), { textContent: [...enc.encode('SNC1'), 1].map(hx).join(' ') }), ' ',
    Object.assign(document.createElement('i'), { textContent: [...nonce].map(hx).join(' ') }), ' ',
    [...ct].map(hx).join(' '));
  $('fs').textContent = (4 + 1 + 12 + ct.length).toLocaleString('en-GB') + ' B';
  $('ft').textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
};
['t', 'c'].forEach(i => $(i).addEventListener('input', () => { clearTimeout(t); t = setTimeout(seal, 120); }));
seal();
