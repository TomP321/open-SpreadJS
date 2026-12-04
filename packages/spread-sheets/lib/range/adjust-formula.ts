export function adjustFormula(formula: string, rows: number, columns: number): string {
  return formula
    .split(/("(?:[^"]|"")*")/)
    .map((part, i) =>
      i % 2
        ? part
        : part.replace(
            /(?<![\w.])([\$]?)([A-Za-z]{1,3})([\$]?)(\d+)(?![\w(])/g,
            (_all, ca: string, c: string, ra: string, r: string) => {
              let col = 0;
              for (const ch of c.toUpperCase()) col = col * 26 + ch.charCodeAt(0) - 64;
              col += ca ? 0 : columns;
              const row = Number(r) + (ra ? 0 : rows);
              if (col < 1 || row < 1) return '#REF!';
              let label = '';
              for (let n = col; n > 0; n = Math.floor((n - 1) / 26))
                label = String.fromCharCode(65 + ((n - 1) % 26)) + label;
              return `${ca}${label}${ra}${row}`;
            },
          ),
    )
    .join('');
}
