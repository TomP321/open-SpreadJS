/** 0-based column index → spreadsheet letters (0 → A, 26 → AA). */
export function columnLetters(col: number): string {
  let label = '';
  for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26))
    label = String.fromCharCode(65 + ((n - 1) % 26)) + label;
  return label;
}

export function encodeTSV(rows: unknown[][]): string {
  return rows
    .map((row) =>
      row
        .map((value) => {
          const text = value == null ? '' : String(value);
          return /[\t\n\r"]/.test(text)
            ? '"' + text.replaceAll('"', '""') + '"'
            : text;
        })
        .join('\t'),
    )
    .join('\r\n');
}

export function decodeTSV(text: string): string[][] {
  const rows: string[][] = [],
    row: string[] = [];
  let field = '',
    quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    switch (true) {
      case char === '"' && (!field || quoted):
        if (quoted && text[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = !quoted;
        break;
      case char === '\t' && !quoted:
        row.push(field);
        field = '';
        break;
      case (char === '\r' || char === '\n') && !quoted:
        if (char === '\r' && text[i + 1] === '\n') i++;
        row.push(field);
        rows.push([...row]);
        row.length = 0;
        field = '';
        break;
      default:
        field += char;
    }
  }
  if (field || row.length || !rows.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}
