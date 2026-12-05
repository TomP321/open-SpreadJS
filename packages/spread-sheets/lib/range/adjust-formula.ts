export function adjustFormula(
  formula: string,
  rows: number,
  columns: number,
): string {
  return formula
    .split(/("(?:[^"]|"")*")/)
    .map((part, index) => {
      if (index % 2) return part;
      return part.replace(
        /(?<![\w.])([\$]?)([A-Za-z]{1,3})([\$]?)(\d+)(?![\w(])/g,
        (
          _all,
          colAnchor: string,
          colLabel: string,
          rowAnchor: string,
          rowLabel: string,
        ) => {
          let col = 0;
          for (const ch of colLabel.toUpperCase())
            col = col * 26 + ch.charCodeAt(0) - 64;
          col += colAnchor ? 0 : columns;
          const row = Number(rowLabel) + (rowAnchor ? 0 : rows);
          if (col < 1 || row < 1) return '#REF!';
          let label = '';
          for (let n = col; n > 0; n = Math.floor((n - 1) / 26))
            label = String.fromCharCode(65 + ((n - 1) % 26)) + label;
          return `${colAnchor}${label}${rowAnchor}${row}`;
        },
      );
    })
    .join('');
}
