import type { DesignerApi as Designer } from '../../designer-api.ts';
import { recordView } from '../../core-internals.ts';
import { activeRanges, activeSheet } from '../base.ts';
import { setStyleProperty } from './style-property.ts';
import { applyFormatNumber } from './format-number.ts';
import { applyFormatAlignment } from './format-alignment.ts';
import { applyFormatFont } from './format-font.ts';
import { applyFormatProtectionAndCellOptions } from './format-cell-options.ts';
import { applyFormatBorders } from './format-borders.ts';
import { applyFormatFill } from './format-fill.ts';

export function applyFormatCells(
  d: Designer,
  data: Record<string, unknown>,
): void {
  const sheet = activeSheet(d);
  const ranges = activeRanges(sheet);
  // TASK 111: while the New Cell Style dialog is open its Format... round-trip edits a working
  // style draft instead of the cells (the trial layers Format Cells over the Style dialog and
  // writes OK into the pending named style).
  const draft = d.newCellStyleDraft
    ? recordView(d.newCellStyleDraft)
    : undefined;
  const set = (property: string, value: unknown): void => {
    if (draft) draft[property] = value;
    else setStyleProperty(sheet, ranges, property, value);
  };
  applyFormatNumber(d, data, sheet, ranges, draft, set);
  applyFormatAlignment(data, sheet, ranges, draft, set);
  applyFormatFont(data, set);
  applyFormatProtectionAndCellOptions(d, data, draft, set);
  applyFormatBorders(d, data, sheet, ranges, draft, set);
  applyFormatFill(d, data, set);
}
