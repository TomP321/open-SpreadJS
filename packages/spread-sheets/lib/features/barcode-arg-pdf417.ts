import { pdf417EcCodewordCount, pdf417HighLevel } from './barcode-pdf417.ts';
import { asNumber } from './barcode-arg-values.ts';
/** Data codewords our PDF417 compaction produces for `text` (capacity checks only). */
const pdf417DataCodewords = (text: string): number =>
  pdf417HighLevel(text).length;
export function pdf417ArgsAccepted(
  text: string,
  record: Record<string, unknown>,
): boolean {
  const level = asNumber(record.errorCorrectionLevel);
  if (record.errorCorrectionLevel !== undefined) {
    if (level === undefined)
      return typeof record.errorCorrectionLevel === 'string';
    if (level < 0 || level > 8) return false;
  }
  const rows = asNumber(record.rows);
  if (rows !== undefined && (rows < 3 || rows > 90)) return false;
  const columns = asNumber(record.columns);
  if (columns !== undefined && (columns < 1 || columns > 30)) return false;
  // Both given: the trial also checks the codeword capacity.  Measured rejections and
  // acceptances (probe bc46ab, all 40 combinations): "ABC" fails 3x3/3x4/4x3 (9/12
  // slots) and passes 3x5/4x4 (15/16); "PDF417 test 12345" fails 4x4/3x6 (16/18) and
  // passes 4x5/3x7/5x4/6x6/90x1 (20/21/20/36/90); "123456789" fails 3x4 and passes 3x5.
  // The rule that fits every measured point is
  // `rows * columns >= max(15, data codewords + EC codewords + 1)` with the data
  // codeword count of our own high-level compaction (see .probe/bc46-fitrule.mts).
  if (rows !== undefined && columns !== undefined) {
    const ecCount = pdf417EcCodewordCount(Math.max(0, Math.min(8, level ?? 2)));
    if (rows * columns < Math.max(15, pdf417DataCodewords(text) + ecCount + 1))
      return false;
  }
  return true;
}
