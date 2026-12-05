import type { DesignerApi as Designer } from '../designer-api.ts';
import { internals, recordView } from '../core-internals.ts';
import { activeSheet } from '../commands/actions.ts';

/** Headers... dialog (row/column header cells), entry point for the row/col context menus. */
export function showHeadersDialog(
  d: Designer,
  axis?: 'row' | 'col',
  index?: number,
): void {
  const sheet = activeSheet(d);
  const selection = sheet.getSelections()[0];
  const resolvedAxis =
    axis ??
    (selection && selection.row >= 0 && selection.col < 0 ? 'row' : 'col');
  const resolvedIndex = index ?? activeHeaderIndex();
  function activeHeaderIndex(): number {
    if (resolvedAxis === 'row')
      return selection?.row >= 0 ? selection.row : sheet.getActiveRowIndex();
    return selection?.col >= 0 ? selection.col : sheet.getActiveColumnIndex();
  }
  const prefixes: ('row' | 'col')[] = ['row', 'col'];
  const data: Record<string, unknown> = { index: Math.max(0, resolvedIndex) };
  for (const prefix of prefixes) {
    const area = prefix === 'row' ? 2 : 1;
    const r = prefix === 'row' ? Math.max(0, resolvedIndex) : 0;
    const c = prefix === 'col' ? Math.max(0, resolvedIndex) : 0;
    const style = recordView(sheet.getStyle(r, c, area));
    const border = (key: string): string => {
      const line = style?.[key];
      // A dynamically indexed style member is a border; its style can be absent.
      return line
        ? String((line as { style?: unknown }).style ?? 'thin')
        : 'none';
    };
    const alignName: Record<number, string> = {
      0: 'left',
      1: 'center',
      2: 'right',
      3: 'general',
    };
    const vAlignName: Record<number, string> = {
      0: 'top',
      1: 'center',
      2: 'bottom',
    };
    Object.assign(data, {
      [`${prefix}value`]: String(sheet.getValue(r, c, area) ?? ''),
      [`${prefix}backColor`]: String(style?.backColor ?? ''),
      [`${prefix}foreColor`]: String(style?.foreColor ?? ''),
      [`${prefix}font`]: String(style?.font ?? ''),
      [`${prefix}formatter`]: String(style?.formatter ?? ''),
      [`${prefix}hAlign`]: alignName[Number(style?.hAlign ?? 3)] ?? 'general',
      [`${prefix}vAlign`]: vAlignName[Number(style?.vAlign ?? 0)] ?? 'top',
      [`${prefix}textIndent`]: Number(style?.textIndent ?? 0),
      [`${prefix}borderLeft`]: border('borderLeft'),
      [`${prefix}borderRight`]: border('borderRight'),
      [`${prefix}borderTop`]: border('borderTop'),
      [`${prefix}borderBottom`]: border('borderBottom'),
      [`${prefix}diagonalUp`]: border('diagonalUp'),
      [`${prefix}diagonalDown`]: border('diagonalDown'),
      [`${prefix}borderRadius`]: String(style?.borderRadius ?? '0 0 0 0'),
      [`${prefix}locked`]: style?.locked === true,
      [`${prefix}wordWrap`]: style?.wordWrap === true,
      [`${prefix}shrinkToFit`]: style?.shrinkToFit === true,
      [`${prefix}verticalText`]: style?.isVerticalText === true,
    });
  }
  d.showDialog(
    'headerCellsDialogTemplate',
    data,
    (submitted) => {
      const target = Math.max(0, Number(submitted.index) || 0);
      for (const prefix of prefixes) {
        const area = prefix === 'row' ? 2 : 1;
        const r = prefix === 'row' ? target : 0;
        const c = prefix === 'col' ? target : 0;
        sheet.setValue(r, c, String(submitted[`${prefix}value`] ?? ''), area);
        d.runUndoable('applyHeaderStyle', {
          area,
          row: r,
          col: c,
          data: submitted,
          prefix,
        });
      }
      d.invalidate();
    },
    () => undefined,
  );
}
/** Outline Column... dialog (indicator options stored on the worksheet). */
export function showOutlineColumnDialog(d: Designer, col?: number): void {
  const sheet = internals(activeSheet(d));
  const current = sheet.outlineColumnOptions ?? {};
  d.showDialog(
    'outlineColumnDialogTemplate',
    {
      showIndicator: current.showIndicator !== false,
      showImage: !!current.showImage,
      customImage: !!current.customImage,
      showCheckBox: !!current.showCheckBox,
      maxLevel: Number(current.maxLevel ?? 3),
      column: col ?? 0,
    },
    (data) => {
      sheet.outlineColumnOptions = {
        ...current,
        showIndicator: !!data.showIndicator,
        showImage: !!data.showImage,
        customImage: !!data.customImage,
        showCheckBox: !!data.showCheckBox,
        maxLevel: Number(data.maxLevel) || 1,
      };
      d.invalidate();
    },
    () => undefined,
  );
}
