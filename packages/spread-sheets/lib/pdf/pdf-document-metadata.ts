/**
 * `%Y%m%d%H%M%S` PDF date (`D:` prefix added by the caller), from a Date. A
 * `Date` is an instant, so the stamp is written in UTC with the `Z` suffix the
 * PDF spec uses for it: the same input gives the same bytes whichever timezone
 * the export runs in. An explicit offset renders the instant in that zone.
 */
export function pdfDate(date: Date, timeZoneOffsetMinutes = 0): string {
  const pad = (n: number, width = 2): string =>
    String(Math.abs(n)).padStart(width, '0');
  const local = new Date(date.getTime() + timeZoneOffsetMinutes * 60000);
  let sign = 'Z';
  if (timeZoneOffsetMinutes !== 0)
    sign = `${timeZoneOffsetMinutes > 0 ? '+' : '-'}${pad(Math.floor(Math.abs(timeZoneOffsetMinutes) / 60))}'${pad(Math.abs(timeZoneOffsetMinutes) % 60)}'`;
  return (
    `D:${pad(local.getUTCFullYear(), 4)}${pad(local.getUTCMonth() + 1)}${pad(local.getUTCDate())}` +
    `${pad(local.getUTCHours())}${pad(local.getUTCMinutes())}${pad(local.getUTCSeconds())}${sign}`
  );
}

/** 16-byte deterministic document id built from an FNV-1a hash of the seed. */
export function pdfDocumentId(seed: string): Uint8Array {
  const id = new Uint8Array(16);
  let h = 0xcbf29ce484222325;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x100000001b3) >>> 0;
    id[i % 16] = (id[i % 16] + (h & 0xff)) & 0xff;
  }
  return id;
}
