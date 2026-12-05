import type { ReportState } from './report-state.ts';
import type { TemplateCell } from './template.ts';

export function reportCells(
  this: ReportState,
  row: number,
  col: number,
  currentRow?: number,
  currentCol?: number,
): {
  value: unknown;
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
}[] {
  let origins = this.cellOrigins.get(`${row},${col}`) ?? [];
  let phantom = true;
  if (currentRow !== undefined && currentCol !== undefined) {
    const current = this.sourceCells.get(`${currentRow},${currentCol}`);
    const contains = (key: string, cell: TemplateCell): boolean => {
      // Keys are written internally in row,column form.
      const [r, c] = key.split(',').map(Number) as [number, number];
      const span = this.getSpan(r, c);
      return (
        r <= currentRow &&
        currentRow <
          r + (this.contextExtents.get(key) ?? span?.rowCount ?? 1) &&
        c <= currentCol &&
        currentCol <
          c +
            (cell.spillDirection === 'Horizontal'
              ? (this.columnExtents.get(key) ?? span?.colCount ?? 1)
              : Number.POSITIVE_INFINITY)
      );
    };
    const laidOut =
      this.sourceCells.has(`${currentRow},${currentCol}`) ||
      [...this.sourceCells].some(([key]) => {
        // Keys are written internally in row,column form.
        const [r, c] = key.split(',').map(Number) as [number, number];
        const span = this.getSpan(r, c);
        return (
          !!span &&
          r <= currentRow &&
          currentRow < r + span.rowCount &&
          c <= currentCol &&
          currentCol < c + span.colCount
        );
      });
    const own = current?.type === 'List';
    if (own) {
      // The record of the current list cell is the context.
      origins = origins.filter(([r, c]) =>
        current!.spillDirection === 'Horizontal'
          ? c === currentCol
          : r === currentRow,
      );
    } else if (laidOut) {
      const group = [...this.sourceCells]
        .filter(([key, cell]) => cell.type === 'Group' && contains(key, cell))
        .sort((a, b) => {
          // Keys are written internally in row,column form.
          const [ra, ca] = a[0].split(',').map(Number) as [number, number];
          const [rb, cb] = b[0].split(',').map(Number) as [number, number];
          return ra !== rb ? ra - rb : ca - cb;
        })
        .pop();
      if (group) {
        const [key, cell] = group;
        // Keys are written internally in row,column form.
        const [r, c] = key.split(',').map(Number) as [number, number];
        const span = this.getSpan(r, c);
        const end = r + (this.contextExtents.get(key) ?? span?.rowCount ?? 1);
        const columns =
          cell.spillDirection === 'Horizontal'
            ? c + (this.columnExtents.get(key) ?? span?.colCount ?? 1)
            : Number.POSITIVE_INFINITY;
        origins = origins.filter(
          ([candidate, candidateCol]) =>
            candidate >= r &&
            candidate < end &&
            candidateCol >= c &&
            candidateCol < columns,
        );
      }
      // Only a group context reports the instances its block has no room for.
      if (current) phantom = current.type === 'Group';
    }
    // Outside every expanded cell the selection is the whole report, like the trial.
  }
  return origins.flatMap(([r, c]) => {
    const span = this.getSpan(r, c);
    const cells = [
      {
        value: this.getValue(r, c),
        row: r,
        col: c,
        rowCount: span?.rowCount ?? 1,
        colCount: span?.colCount ?? 1,
      },
    ];
    for (const item of phantom
      ? (this.phantomOrigins.get(`${r},${c}`) ?? [])
      : [])
      cells.push({
        value: item.value,
        row: r,
        col: c,
        rowCount: item.rowCount,
        colCount: item.colCount,
      });
    return cells;
  });
}
