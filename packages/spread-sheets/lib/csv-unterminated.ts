import { DEFAULT_ROW_DELIMITER } from './csv-delimiters.ts';

// TASK 128 (trial `.probe/t128-probe11.json`): a quote opened at a LINE start and never
// closed swallows the rest of the input (quoted row delimiters kept, column delimiters
// stripped, trailing row delimiters trimmed: `"abc\r\nd;e` → `abc\r\nde`, `"abc\r\n` →
// `abc`); a quote opened at a non-first field discards the unterminated field and the
// rest of the line (`x;"abc` writes only `x`).
export function unterminatedField(
  row: string[],
  field: string,
  quotedPart: string,
  rowDelimiter: string,
): string {
  if (row.length === 0 && field === '') {
    let content = quotedPart;
    while (content.endsWith(rowDelimiter))
      content = content.slice(0, -rowDelimiter.length);
    if (rowDelimiter === DEFAULT_ROW_DELIMITER) {
      while (content.endsWith('\n')) content = content.slice(0, -1);
      while (content.endsWith('\r')) content = content.slice(0, -1);
    }
    return content;
  }
  return field;
}
