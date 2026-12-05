export function inSelection(
  sheet: {
    getSelections?():
      { row: number; col: number; rowCount: number; colCount: number }[] | null;
    getActiveRowIndex(): number;
    getActiveColumnIndex(): number;
  },
  row: number,
  col: number,
): boolean {
  /* TASK 146 (find-go/replace OK): the trial's Replace actions search only inside the current
   * selection (searchWithinSelection), while Find scans the whole sheet/workbook. */
  const selections = (sheet.getSelections?.() ?? []).filter(
    (range) => range && range.rowCount > 0 && range.colCount > 0,
  );
  if (!selections.length)
    return (
      row === sheet.getActiveRowIndex() && col === sheet.getActiveColumnIndex()
    );
  return selections.some(
    (range) =>
      row >= range.row &&
      row < range.row + range.rowCount &&
      col >= range.col &&
      col < range.col + range.colCount,
  );
}
