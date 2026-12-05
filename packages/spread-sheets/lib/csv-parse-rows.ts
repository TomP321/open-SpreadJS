import { DEFAULT_ROW_DELIMITER } from './csv-delimiters.ts';
import { unterminatedField } from './csv-unterminated.ts';

/**
 * Splits CSV text into rows of processed fields: outer quotes are dropped, `""`
 * becomes `"` and quoted sections protect the row delimiter they contain — but a
 * non-comma column delimiter inside a quoted field is consumed (the v19 reader eats
 * its first character and keeps the rest of a multi-character delimiter). After a
 * closing quote the remaining characters continue the same field (trial
 * `.probe/t128-probe8.json`: `"a,b";y` → `a,b;y`).
 */
export function parseRows(
  text: string,
  rowDelimiter: string,
  columnDelimiter: string,
): string[][] {
  const rows: string[][] = [];
  let row: string[] = [],
    field = '',
    quotedPart = '',
    inQuoted = false,
    atFieldStart = true,
    index = 0;
  const endField = () => {
    field += quotedPart;
    quotedPart = '';
    inQuoted = false;
    row.push(field);
    field = '';
    atFieldStart = true;
  };
  const endRow = () => {
    endField();
    rows.push(row);
    row = [];
  };
  while (index < text.length) {
    const character = text[index];
    if (inQuoted) {
      if (character === '"') {
        if (text[index + 1] === '"') {
          quotedPart += '"';
          index += 2;
          continue;
        }
        inQuoted = false;
        field += quotedPart;
        quotedPart = '';
        index++;
        continue;
      }
      // TASK 128 (trial `.probe/t128-probe8.json`): a non-comma column delimiter inside a
      // quoted field is consumed — the first delimiter character is eaten and the rest of a
      // multi-character delimiter is kept (`"x;y;z"` → `xyz`, `"a||b"` → `a|b`). With the
      // CSV-canonical `,` the trial uses the standard fully-quoted path (`"a,b"` → `a,b`).
      if (columnDelimiter !== ',' && text.startsWith(columnDelimiter, index)) {
        quotedPart += columnDelimiter.slice(1);
        index += columnDelimiter.length;
        continue;
      }
      quotedPart += character;
      index++;
      continue;
    }
    if (character === '"' && atFieldStart) {
      inQuoted = true;
      atFieldStart = false;
      index++;
      continue;
    }
    if (text.startsWith(rowDelimiter, index)) {
      index += rowDelimiter.length;
      endRow();
      continue;
    }
    // TASK 128 (trial `.probe/t128-probe4.json`): with the default CRLF row delimiter a
    // lone LF also ends the line, like the trial reads LF-written files.
    if (rowDelimiter === DEFAULT_ROW_DELIMITER && character === '\n') {
      index++;
      endRow();
      continue;
    }
    if (text.startsWith(columnDelimiter, index)) {
      index += columnDelimiter.length;
      endField();
      continue;
    }
    // After a closing quote plain characters continue the same field (trial
    // `.probe/t128-probe3.json`: `"abXcdYef";z` → `abXdYef;z`); a quote that did not open
    // the field at its start stays a literal.
    field += character;
    atFieldStart = false;
    index++;
  }
  if (inQuoted) {
    field = unterminatedField(row, field, quotedPart, rowDelimiter);
    quotedPart = '';
  } else {
    field += quotedPart;
    quotedPart = '';
  }
  if (field !== '' || row.length || !atFieldStart) endRow();
  return rows;
}
