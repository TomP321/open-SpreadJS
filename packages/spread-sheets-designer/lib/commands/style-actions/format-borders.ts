import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { SelectionRange, Worksheet } from '../../core-internals.ts';
import { internals } from '../../core-internals.ts';
import type { GC } from '@mescius/spread-sheets';

export function applyFormatBorders(
  d: Designer,
  data: Record<string, unknown>,
  sheet: Worksheet,
  ranges: SelectionRange[],
  draft: Record<string, unknown> | undefined,
  set: (property: string, value: unknown) => void,
): void {
  if (data.borderPreset) {
    // Legacy single-key path kept for template-driven callers; the Border tab uses `border` below.
    const GC = d.gc;
    const lineStyles: Record<string, number> = {
      thin: 1,
      medium: 2,
      dashed: 3,
      dotted: 4,
      thick: 5,
      double: 6,
    };
    const line =
      data.borderPreset === 'none'
        ? null
        : new GC.Spread.Sheets.LineBorder(
            String(data.borderColor ?? '#000000'),
            Number(
              data.lineStyleValue ?? lineStyles[String(data.lineStyle)] ?? 1,
            ),
          );
    let opts: GC.Spread.Sheets.ISetBorderOptions;
    if (data.borderPreset === 'outline') opts = { outline: true };
    else if (data.borderPreset === 'inside') opts = { inside: true };
    else opts = { all: true };
    if (draft) {
      void opts;
      const keys =
        data.borderPreset === 'outline'
          ? ['borderTop', 'borderBottom', 'borderLeft', 'borderRight']
          : ['borderTop', 'borderBottom', 'borderLeft', 'borderRight'];
      for (const key of keys)
        draft[key] = line
          ? { color: line.color, style: line.style }
          : undefined;
      // The runtime accepts null to clear borders; the contract declares only LineBorder.
    } else
      for (const range of ranges)
        sheet
          .getRange(
            Math.max(0, range.row),
            Math.max(0, range.col),
            Math.max(1, range.rowCount),
            Math.max(1, range.colCount),
          )
          .setBorder(line as GC.Spread.Sheets.LineBorder, opts);
  }
  if (data.border !== undefined) {
    // The Border tab's logical edges over the selection: outer edges go on the range rim,
    // hInside/vInside between cells — the exact per-cell pattern the trial writes (probed:
    // outline/inside over a 2x2 → per-cell borderTop/Bottom/Left/Right, never borderHorizontal).
    // Slot meanings: undefined = untouched (never written), null = cleared (empty line
    // border, style 0 — the trial's None writes these), object = apply this border.
    interface BorderEdge {
      style: number;
      color: string;
    }
    type Edge = BorderEdge | null | undefined;
    // The Border tab submits this nested draft through the generic command payload.
    const border = data.border as {
      edges?: Record<string, Edge>;
      corners?: number[];
      radiusTouched?: boolean;
      radiusMode?: string;
    };
    const edges = border.edges ?? {};
    const GC = d.gc;
    const make = (edge: Edge): GC.Spread.Sheets.LineBorder | undefined =>
      edge === undefined
        ? undefined
        : new GC.Spread.Sheets.LineBorder(
            String(edge?.color ?? '#000'),
            Number(edge?.style ?? 0),
          );
    if (draft) {
      // A style draft has no inside edges: the dialog's grid writes its four outer slots.
      // Preserve literal slot/key pairs rather than widening them to mutable string arrays.
      for (const [slot, key] of [
        ['top', 'borderTop'],
        ['bottom', 'borderBottom'],
        ['left', 'borderLeft'],
        ['right', 'borderRight'],
        ['diagonalUp', 'diagonalUp'],
        ['diagonalDown', 'diagonalDown'],
      ] as const) {
        const line = make(edges[slot]);
        if (line !== undefined) draft[key] = line;
      }
    } else
      for (const range of ranges) {
        const rows =
          range.row < 0
            ? [-1]
            : Array.from(
                { length: Math.max(1, range.rowCount) },
                (_, i) => Math.max(0, range.row) + i,
              );
        const cols =
          range.col < 0
            ? [-1]
            : Array.from(
                { length: Math.max(1, range.colCount) },
                (_, i) => Math.max(0, range.col) + i,
              );
        rows.forEach((row, ri) =>
          cols.forEach((col, ci) => {
            internals(sheet)._setStyleProperty(
              row,
              col,
              'borderTop',
              make(ri === 0 ? edges.top : edges.hInside),
            );
            internals(sheet)._setStyleProperty(
              row,
              col,
              'borderBottom',
              make(ri === rows.length - 1 ? edges.bottom : edges.hInside),
            );
            internals(sheet)._setStyleProperty(
              row,
              col,
              'borderLeft',
              make(ci === 0 ? edges.left : edges.vInside),
            );
            internals(sheet)._setStyleProperty(
              row,
              col,
              'borderRight',
              make(ci === cols.length - 1 ? edges.right : edges.vInside),
            );
            internals(sheet)._setStyleProperty(
              row,
              col,
              'diagonalUp',
              make(edges.diagonalUp),
            );
            internals(sheet)._setStyleProperty(
              row,
              col,
              'diagonalDown',
              make(edges.diagonalDown),
            );
          }),
        );
      }
    const corners = (border.corners ?? [0, 0, 0, 0]).map((v) =>
      Math.max(0, Math.round(Number(v) || 0)),
    );
    /* TASK 149 (ex/fc-border-radius tl/unlink-ok, official probes): in the default "Outer" mode the
     * trial stores the four corner values on the FOUR REGION CORNER CELLS, each only in the slot
     * facing that region corner ("5 0 0 0" at top-left, "0 0 0 5" at bottom-left — CSS order tl tr
     * br bl); untouched slots serialize as 0 and interior cells get no style at all. */
    const radiusTouched =
      border.radiusTouched === true || corners.some((v) => v > 0);
    if (
      draft ||
      border.radiusMode === 'all' ||
      ranges.some((range) => range.row < 0 || range.col < 0)
    ) {
      if (corners.some((v) => v > 0))
        set(
          'borderRadius',
          `${corners[0]} ${corners[1]} ${corners[3]} ${corners[2]}`,
        );
    } else if (
      radiusTouched &&
      String(border.radiusMode ?? 'outer') === 'outer'
    ) {
      for (const range of ranges) {
        const r0 = Math.max(0, range.row),
          c0 = Math.max(0, range.col);
        const r1 = r0 + Math.max(1, range.rowCount) - 1,
          c1 = c0 + Math.max(1, range.colCount) - 1;
        // Each entry is a fixed row/column pair.
        for (const [row, col] of [
          [r0, c0],
          [r0, c1],
          [r1, c0],
          [r1, c1],
        ] as const) {
          // dialog corner order: [top-left, top-right, bottom-left, bottom-right]; CSS order tl tr br bl.
          const value = [
            row === r0 && col === c0 ? corners[0] : 0,
            row === r0 && col === c1 ? corners[1] : 0,
            row === r1 && col === c1 ? corners[3] : 0,
            row === r1 && col === c0 ? corners[2] : 0,
          ].join(' ');
          internals(sheet)._setStyleProperty(row, col, 'borderRadius', value);
        }
      }
    }
  }
}
