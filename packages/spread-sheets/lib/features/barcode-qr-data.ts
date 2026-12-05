import { QR_TABLES, QR_LEVELS } from './barcode-qr-tables.ts';
import { rsEncode } from './barcode-qr-ecc.ts';
export function qrData(
  text: string,
  level: string,
  versionInput: string | number,
): { final: number[]; version: number; ecl: number } | null {
  const bytes: number[] = [];
  for (const char of text) {
    const code = char.codePointAt(0)!;
    switch (true) {
      case code < 0x80:
        bytes.push(code);
        break;
      case code < 0x800:
        bytes.push(0xc0 | (code >> 6), 0x80 | (code & 63));
        break;
      case code < 0x10000:
        bytes.push(
          0xe0 | (code >> 12),
          0x80 | ((code >> 6) & 63),
          0x80 | (code & 63),
        );
        break;
      default:
        bytes.push(
          0xf0 | (code >> 18),
          0x80 | ((code >> 12) & 63),
          0x80 | ((code >> 6) & 63),
          0x80 | (code & 63),
        );
    }
  }
  const eclName = QR_LEVELS[level] === undefined ? 'L' : level;
  const ecl = QR_LEVELS[eclName];
  const minVersion =
    typeof versionInput === 'number' && versionInput >= 1
      ? Math.min(10, versionInput)
      : 1;
  let version = 1;
  let dataWords = 0;
  for (version = minVersion; version <= 10; version++) {
    const [, , b1, d1, b2, d2] = QR_TABLES[version][eclName];
    dataWords = b1 * d1 + b2 * d2;
    const headerBits = 4 + (version < 10 ? 8 : 16);
    if (Math.ceil((headerBits + bytes.length * 8) / 8) <= dataWords) break;
  }
  if (version > 10) return null;
  const bits: number[] = [];
  const push = (value: number, count: number): void => {
    for (let i = count - 1; i >= 0; i--) bits.push((value >> i) & 1);
  };
  push(4, 4);
  push(bytes.length, version < 10 ? 8 : 16);
  for (const byte of bytes) push(byte, 8);
  push(0, Math.min(4, dataWords * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = new Uint8Array(dataWords);
  for (let i = 0; i < bits.length; i += 8)
    data[i / 8] = parseInt(bits.slice(i, i + 8).join(''), 2);
  for (let i = bits.length / 8; i < dataWords; i++)
    data[i] = (i - bits.length / 8) % 2 ? 0x11 : 0xec;
  const [, ecPer, b1, d1, b2, d2] = QR_TABLES[version][eclName];
  const blocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;
  for (let i = 0; i < b1 + b2; i++) {
    const length = i < b1 ? d1 : d2;
    const chunk = data.subarray(offset, offset + length);
    offset += length;
    blocks.push(chunk);
    ecBlocks.push(rsEncode(chunk, ecPer));
  }
  const final: number[] = [];
  for (let i = 0; i < Math.max(d1, d2); i++)
    for (const block of blocks) if (i < block.length) final.push(block[i]);
  for (let i = 0; i < ecPer; i++)
    for (const block of ecBlocks) final.push(block[i]);
  return { final, version, ecl };
}
