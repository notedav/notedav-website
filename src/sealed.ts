// A note as a file on the server, really encrypted while building. Same format as src/scripts/seal.js:
// "SNC1", version 1, 12 byte nonce, AES-256-GCM, AAD 0x01 + "note:<id>". The key is thrown away afterwards.
const enc = new TextEncoder();
const hex = (b: Iterable<number>) => [...b].map(x => x.toString(16).padStart(2, '0')).join(' ');
export async function sealNote(id: string, fields: Record<string, unknown>) {
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const plain = enc.encode(JSON.stringify({ id, ...fields }, null, 2));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce, additionalData: new Uint8Array([1, ...enc.encode('note:' + id)]) }, key, plain));
  return { size: 17 + sealed.length, header: hex([...enc.encode('SNC1'), 1]), nonce: hex(nonce), noise: hex(sealed) };
}
