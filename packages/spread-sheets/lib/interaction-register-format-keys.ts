import type { InteractionState } from './interaction-state.ts';
import type { CommandManager } from './commands.ts';
import { GC } from './generated/enums.ts';
import type { Style } from './primitives.ts';
export function registerFormatKeys(
  this: InteractionState,
  cm: CommandManager,
): void {
  /* TASK 110 (measured on the trial on a Windows/Linux page AND Mac-simulated with navigator.platform
   * 'MacIntel': Ctrl+B/I/U and Cmd+B/I/U toggle the format of every selected cell, flipping that
   * cell's own current value — Ctrl+B on a bold cell makes it normal, the underline toggles its
   * bit in the decoration mask and keeps lineThrough etc.). The official registers these as
   * command-manager chords, so the same platform mapping as every other chord applies. */
  const cloneStyle = (
    style: Record<string, unknown> | null,
  ): Record<string, unknown> | null => {
    if (!style) return null;
    // Style records can be plain objects or expose their own clone method, absent from the record type.
    const clone = (style as { clone?: () => Record<string, unknown> }).clone;
    return typeof clone === 'function' ? clone.call(style) : { ...style };
  };
  const formatCommand = (mutate: (style: Record<string, unknown>) => void) => {
    let snapshot: {
      row: number;
      col: number;
      style: Record<string, unknown> | null;
    }[] = [];
    return {
      canUndo: true,
      execute: (
        _context: unknown,
        _options: unknown,
        isUndo: boolean,
      ): boolean => {
        const s = this.view.sheet!;
        if (isUndo) {
          // setStyle accepts plain style records at runtime, not only nominal Style instances.
          for (const entry of snapshot)
            s.setStyle(entry.row, entry.col, entry.style as Style | null);
          snapshot = [];
          return true;
        }
        snapshot = [];
        s.suspendPaint();
        try {
          for (const range of s.getSelections()) {
            const row0 = Math.max(0, range.row),
              row1 =
                range.row < 0
                  ? s.getRowCount() - 1
                  : range.row + Math.max(1, range.rowCount) - 1;
            const col0 = Math.max(0, range.col),
              col1 =
                range.col < 0
                  ? s.getColumnCount() - 1
                  : range.col + Math.max(1, range.colCount) - 1;
            for (let r = row0; r <= row1; r++)
              for (let c = col0; c <= col1; c++) {
                const style = s.getStyle(r, c);
                snapshot.push({ row: r, col: c, style: cloneStyle(style) });
                const next = cloneStyle(style ?? {})!;
                mutate(next);
                // The plain clone is a supported runtime style record.
                s.setStyle(r, c, next as Style);
                // TASK 138 (`f-ctrl-b`/`f-ctrl-i`/`f-ctrl-u`/`f-nf-percent`, Windows): the trial
                // announces each format-chord cell as `CellChanged` — our `setStyle` already
                // notifies exactly that, so no extra emit here (it would double).
              }
          }
        } finally {
          s.resumePaint();
        }
        return true;
      },
    };
  };
  cm.register(
    'setCellBold',
    formatCommand((st) => {
      st.fontWeight = st.fontWeight === 'bold' ? 'normal' : 'bold';
    }),
    66,
    true,
  );
  cm.register(
    'formatItalic',
    formatCommand((st) => {
      st.fontStyle = st.fontStyle === 'italic' ? 'normal' : 'italic';
    }),
    73,
    true,
  );
  cm.register(
    'formatUnderline',
    formatCommand((st) => {
      const mask = Number(st.textDecoration ?? 0);
      st.textDecoration = mask & 1 ? mask & ~1 : mask | 1;
    }),
    85,
    true,
  );
  /* TASK 138 (battery `f-nf-percent` + `f-nf-percent-twice` + `f-nf-*`, Windows): of the Excel
   * number-format chords the trial implements ONLY Ctrl+Shift+5 (key '%'): it writes formatter
   * '0%' on every selected cell and fires `CellChanged` per cell — and does NOT toggle back on
   * a second press. Ctrl+Shift+~ ! @ # $ ^ & stay no-ops on the trial (measured one by one),
   * so they stay unregistered here too. */
  cm.register(
    'formatPercent',
    formatCommand((st) => {
      st.formatter = '0%';
    }),
    53,
    true,
    true,
  );
  /* TASK 138 (battery `f-ctrl-9`/`f-ctrl-9-sel`, Windows): Ctrl+9 hides the selected rows (or
   * just the active cell's row) silently — no events, selection and active cell unchanged.
   * Ctrl+0 (hide column) and both Ctrl+Shift unhide chords are NO-OPS on the trial (measured
   * `f-ctrl-0`, `f-ctrl-0-sel`, `f-ctrl-shift-9`, `f-ctrl-shift-0`, `f-ctrl-shift-9-adj`), so
   * they are deliberately not registered. */
  cm.register(
    'hideRow',
    {
      execute: () => {
        const s = this.view.sheet!;
        s.suspendPaint();
        try {
          for (const range of s.getSelections()) {
            const row0 = Math.max(0, range.row),
              row1 =
                range.row < 0
                  ? s.getRowCount() - 1
                  : range.row + Math.max(1, range.rowCount) - 1;
            for (let r = row0; r <= row1; r++)
              s.setRowVisible(r, false, GC.Spread.Sheets.SheetArea.viewport);
          }
        } finally {
          s.resumePaint();
        }
        return true;
      },
    },
    57,
    true,
  );
}
