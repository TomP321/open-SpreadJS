import type { DesignerApi as Designer } from '../designer-api.ts';
import { recordView } from '../core-internals.ts';
import { activeSheet } from '../commands/actions.ts';

export function showDefaultValueDialog(
  d: Designer,
  row: number,
  col: number,
): void {
  const sheet = activeSheet(d);
  const current = sheet.getDefaultValue(row, col);
  d.showDialog(
    'defaultValueDialogTemplate',
    { value: current == null ? '' : String(current) },
    (data) => {
      const raw = data.value;
      // Like a cell editor, a numeric string becomes a number and a boolean stays a boolean.
      let parsed = raw;
      if (raw === '' || raw == null) parsed = null;
      else if (
        typeof raw === 'string' &&
        raw.trim() !== '' &&
        Number.isFinite(Number(raw))
      )
        parsed = Number(raw);
      sheet.setDefaultValue(row, col, parsed);
      d.invalidate();
    },
    () => undefined,
  );
}
/** Rich text... editor for a cell (text + font; per-run styling is a known gap). */
export function showRichTextDialog(
  d: Designer,
  row: number,
  col: number,
): void {
  const sheet = activeSheet(d);
  const style = sheet.getStyle(row, col);
  d.showDialog(
    'richTextDialogTemplate',
    {
      content: String(sheet.getValue(row, col) ?? ''),
      fontFamily: String(
        style?.fontFamily ?? sheet.getDefaultStyle()?.fontFamily ?? 'Calibri',
      ),
      fontSize: Number(style?.fontSize ?? 11),
    },
    (data) => {
      sheet.setValue(row, col, String(data.content ?? ''));
      const base = style?.clone?.() ?? new d.gc.Spread.Sheets.Style();
      const next: Record<string, unknown> = recordView(base);
      next.fontFamily = String(data.fontFamily ?? next.fontFamily ?? 'Calibri');
      // Our core keeps a raw number here (the contract types `fontSize` as string); write it through the bag view.
      next.fontSize = Number(data.fontSize) || 11;
      sheet.setStyle(row, col, base);
      d.invalidate();
    },
    () => undefined,
  );
}
/** Transform Cells... dialog: apply a `LAMBDA(x, expr)`-style formula to each selected cell. */
export function showTransformCells(d: Designer): void {
  d.showDialog(
    'transformCellsDialogTemplate',
    { formula: 'UPPER(x)', scope: 'cell' },
    (data) => {
      const raw = String(data.formula ?? '').trim();
      if (!raw) return;
      d.runUndoable('transformCells', { expression: raw });
    },
    () => undefined,
  );
}
