import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { SheetArea } from '../../core-internals.ts';
import { recordView } from '../../core-internals.ts';
import type { GC } from '@mescius/spread-sheets';
import { activeSheet } from '../base.ts';

/** Header Cells dialog: writes the header-area style of one row/column header cell. */
const HEADER_H_ALIGN: Record<string, number> = { left: 0, center: 1, right: 2, general: 3 };
const HEADER_V_ALIGN: Record<string, number> = { top: 0, center: 1, bottom: 2 };
const HEADER_LINE_STYLE: Record<string, number> = { none: 0, thin: 1, medium: 2, thick: 3, dotted: 4, dashed: 5 };
export function applyHeaderStyle(d: Designer, args: Record<string, unknown>): void {
  const GC = d.gc;
  const sheet = activeSheet(d);
  const area = Number(args.area) as SheetArea, row = Number(args.row), col = Number(args.col);
  const prefix = String(args.prefix), data = (args.data ?? {}) as Record<string, unknown>;
  const style = sheet.getStyle(row, col, area)?.clone?.() ?? new GC.Spread.Sheets.Style();
  const color = (value: unknown): unknown => (String(value ?? '') ? String(value) : undefined);
  style.backColor = color(data[`${prefix}backColor`]) as string | undefined;
  style.foreColor = color(data[`${prefix}foreColor`]) as string | undefined;
  const font = String(data[`${prefix}font`] ?? '');
  if (font) style.font = font;
  style.formatter = String(data[`${prefix}formatter`] ?? '') || undefined;
  style.hAlign = (HEADER_H_ALIGN[String(data[`${prefix}hAlign`] ?? 'general')] ?? 3) as GC.Spread.Sheets.HorizontalAlign;
  style.vAlign = (HEADER_V_ALIGN[String(data[`${prefix}vAlign`] ?? 'top')] ?? 0) as GC.Spread.Sheets.VerticalAlign;
  style.textIndent = Number(data[`${prefix}textIndent`] ?? 0);
  for (const key of ['borderLeft', 'borderRight', 'borderTop', 'borderBottom', 'diagonalUp', 'diagonalDown']) {
    const name = String(data[`${prefix}${key}`] ?? 'none');
    recordView(style)[key] = name === 'none' ? undefined : new GC.Spread.Sheets.LineBorder('#000000', HEADER_LINE_STYLE[name] ?? 1);
  }
  const radius = String(data[`${prefix}borderRadius`] ?? '').trim();
  if (radius) style.borderRadius = radius;
  style.locked = !!data[`${prefix}locked`];
  style.wordWrap = !!data[`${prefix}wordWrap`];
  style.shrinkToFit = !!data[`${prefix}shrinkToFit`];
  style.isVerticalText = !!data[`${prefix}verticalText`];
  sheet.setStyle(row, col, style, area);
}
