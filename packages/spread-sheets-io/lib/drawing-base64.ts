/* ------------------------------------------------------------------ base64 (isomorfo) */
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
export function bytesToBase64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i],
      b = bytes[i + 1],
      c = bytes[i + 2];
    out +=
      B64[a >> 2] +
      B64[((a & 3) << 4) | ((b ?? 0) >> 4)] +
      (b === undefined ? '' : B64[((b & 15) << 2) | ((c ?? 0) >> 6)]) +
      (c === undefined ? '' : B64[c & 63]);
  }
  if (bytes.length % 3 === 1) return out + '==';
  return out + (bytes.length % 3 === 2 ? '=' : '');
}
export function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/[^A-Za-z0-9+/]/g, '');
  const out = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let p = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const a = B64.indexOf(clean[i]),
      b = B64.indexOf(clean[i + 1] ?? ''),
      c = B64.indexOf(clean[i + 2] ?? ''),
      d = B64.indexOf(clean[i + 3] ?? '');
    if (a === -1 || b === -1) break;
    out[p++] = (a << 2) | (b >> 4);
    if (c !== -1) out[p++] = ((b & 15) << 4) | (c >> 2);
    if (d !== -1) out[p++] = ((c & 3) << 6) | d;
  }
  return out.subarray(0, p);
}
