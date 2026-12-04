
export function tableBlankColumnName(insertAt: number, offsetInBlock: number, originalColCount: number, originalHeaders: string[], originalBlankIndices: Set<number>, leftNeighborName: string | undefined, leftIsBlank: boolean, usedNames: Set<string>): string {
    const trailingRun = (name: string): string => (name.match(/(\d+)$/) ?? ['', ''])[1];
    const lastDigit = (name: string): string => (name.match(/(\d)$/) ?? ['', ''])[1];
    const isColumnNamed = (name: string): boolean => /^Column\d+$/i.test(name);
    const shortenBase = (name: string): string => {
      const cut = name.slice(0, -1);
      if (!/^\d+$/.test(cut)) return cut;
      return cut === '0' ? '' : cut.replace(/^0+(?=\d)/, '');
    };
    // `Column<n>` fallback: the trial fills the LOWEST unused counter number
    // (probe f40w-blank-mixed: a table already holding `Column2` names its next
    // blank `Column1`; blanks inserted in the same operation walk it forward).
    const columnFallback = (): string => {
      const taken = new Set<number>();
      for (const name of usedNames) if (isColumnNamed(name)) taken.add(Number(trailingRun(name)));
      let nextNumber = 1;
      while (taken.has(nextNumber)) nextNumber++;
      return `Column${nextNumber + offsetInBlock}`;
    };
    const left = leftNeighborName ?? '';
    if (left === '') return columnFallback();
    if (trailingRun(left) === '') {
      // Text left neighbour (`A`, `X`): the trial counts Column names (probe
      // f40w-blank-mixed a/c: `A | insert | 2` -> `Column1`).
      void originalHeaders;
      return columnFallback();
    }
    let base: string;
    let appended: string;
    const anchorAtPoint =
      insertAt < originalColCount && originalBlankIndices.has(insertAt) && !isColumnNamed(originalHeaders[insertAt])
        ? originalHeaders[insertAt]
        : undefined;
    switch (true) {
    case insertAt >= originalColCount:
      // Tail append behind the last column: the trial repeats the left name's
      // number (probe f40c-insert-columns: `… 1, 2 | insert |` -> `22`).
      base = left;
      appended = trailingRun(left);
      break;
    case Boolean(leftIsBlank):
      // Chain from the blank directly left: `02 -> 3`, `12 -> 13`, `Column12 -> Column13`.
      base = shortenBase(left);
      appended = String(Number(lastDigit(left) || '0') + 1);
      break;
    case anchorAtPoint !== undefined:
      // A numeric blank sits at the insertion point: continue its number.
      base = left;
      appended = String(Number(lastDigit(anchorAtPoint) || '0') + 1);
      break;
    case originalBlankIndices.size > 0:
      base = left;
      appended = String(Number(lastDigit(left) || '0') + 1);
      break;
    case isColumnNamed(left) && insertAt >= originalColCount - 1:
      // Insert directly before the last `Column<n>` column: the trial repeats the
      // left number (probe f40ba-name-a1 C: `Column1, Column2 | insert | Column3`
      // -> `Column22`).
      base = left;
      appended = trailingRun(left);
      break;
    default:
      base = left;
      appended = String(insertAt + 1 + offsetInBlock);
    }
    let name = `${base}${appended}`;
    if (usedNames.has(name)) {
      // Trial collision rule (probe f40ba-name-a1 D/E: `10,102,103` insert at 1
      // -> `11`): shorten the base to the left name minus its last character and
      // continue with that last digit + 1.
      base = shortenBase(left);
      const last = Number(lastDigit(left) || '0');
      appended = String(last + 1 + offsetInBlock);
      name = `${base}${appended}`;
      while (usedNames.has(name)) name = `${base}${Number(trailingRun(name) || '0') + 1}`;
    }
    return name;
  }
