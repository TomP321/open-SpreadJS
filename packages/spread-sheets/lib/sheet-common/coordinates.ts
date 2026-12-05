export function coordinate(value: number, sentinel = false): void {
  if (!Number.isSafeInteger(value) || value < (sentinel ? -1 : 0))
    throw new RangeError('Cell coordinates must be non-negative safe integers');
}

/** TASK 134 (trial probes `B.getval_oob`, `B.setval_oob`, `B.sa_oob_*`, `getText_oob`):
 *  the trial's viewport cell accessors do not throw for coordinates outside the sheet —
 *  readers answer null/'' and writes are silently dropped. Only the viewport is gated
 *  (header areas keep their virtual labels, TASK 132 `t132-q11`). */
export function outOfBounds(
  sheet: import('../worksheet.ts').Worksheet,
  row: number,
  col: number,
  area = 3,
): boolean {
  if (
    !Number.isSafeInteger(row) ||
    !Number.isSafeInteger(col) ||
    row < 0 ||
    col < 0
  )
    return true;
  return (
    area === 3 && (row >= sheet.getRowCount() || col >= sheet.getColumnCount())
  );
}

export function count(value: number): void {
  if (!Number.isSafeInteger(value) || value < 0)
    throw new RangeError('Count must be a non-negative safe integer');
}
