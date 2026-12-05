import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { SelectionRange, Worksheet } from '../../core-internals.ts';
import { internals } from '../../core-internals.ts';
import {
  localizeFormatInput,
  numberFormatterFor,
} from '../../dialogs/number-format.ts';

export function applyFormatNumber(
  d: Designer,
  data: Record<string, unknown>,
  sheet: Worksheet,
  ranges: SelectionRange[],
  draft: Record<string, unknown> | undefined,
  set: (property: string, value: unknown) => void,
): void {
  if (
    data.formatCode !== undefined ||
    data.category !== undefined ||
    data.decimals !== undefined ||
    data.separator !== undefined ||
    data.negative !== undefined ||
    data.symbol !== undefined ||
    data.type !== undefined ||
    data.locale !== undefined
  ) {
    // The Number tab owns the formatter: build the exact code the trial writes for the
    // selected category + option state (Custom uses the typed/selected code).
    const category = String(data.category ?? 'General');
    // TASK 116: a Custom code typed in the culture's own separators ("#.##0,00" in it-IT)
    // is normalized to the canonical code shape before it is written.
    const code =
      category === 'Custom'
        ? localizeFormatInput(String(data.formatCode ?? ''), d.gc)
        : (numberFormatterFor(category, {
            decimals: Number(data.decimals ?? 2),
            separator: !!data.separator,
            negative: Number(data.negative ?? 0),
            symbol: Number(data.symbol ?? 1),
            type: Number(data.type ?? 0),
            locale: Number(data.locale ?? 0),
          }) ?? '');
    if (draft) set('formatter', !code || code === 'General' ? undefined : code);
    else
      for (const range of ranges) {
        const r = Math.max(0, range.row),
          c = Math.max(0, range.col);
        const rows =
          range.row < 0
            ? [range.row]
            : Array.from({ length: range.rowCount }, (_, i) => r + i);
        const cols =
          range.col < 0
            ? [range.col]
            : Array.from({ length: range.colCount }, (_, i) => c + i);
        for (const row of rows)
          for (const col of cols)
            internals(sheet)._setStyleProperty(
              row,
              col,
              'formatter',
              !code || code === 'General' ? undefined : code,
            );
      }
  }
}
