import type { PivotTableState } from './pivot-table-state.ts';
import type { LayoutCell } from './layout.ts';
import type { PivotLabel, RowEntry } from './pivot-table-layout-types.ts';
import type { PivotFieldModel } from './engine.ts';
import type { IPivotTableOption } from './types.ts';
import { GRAND_TOTAL_CAPTION } from './pivot-table-defaults.ts';
import { missingText } from './pivot-table-aggregate-utils.ts';
export function layoutRowLabels(this: PivotTableState, cells: LayoutCell[], entry: RowEntry, rowIndex: number, gridRow: number, own: number, stripe: string | undefined, rowLabelSlot: (entry: RowEntry, col: number, stripe: string | undefined) => string, rowFields: PivotFieldModel[], colFields: PivotFieldModel[], valueFields: PivotFieldModel[], labelCols: number, compact: boolean, tabular: boolean, showValuesRow: boolean, showDrill: boolean, options: IPivotTableOption, label: PivotLabel): void {
  for (let c = 0; c < labelCols; c++) {
    let text = '';
    if (entry.kind === 'grand') text = c === 0 ? GRAND_TOTAL_CAPTION : '';
    else if (entry.kind === 'subtotal') text = c === own ? `${label(rowFields[entry.level], entry.path[entry.level])} Total` : '';
    else if (entry.kind === 'group') text = c === own ? label(rowFields[entry.level], entry.path[entry.level]) : '';
    else if (!rowFields.length)
      text = rowIndex === 0 && c === 0 && colFields.length > 0 && !showValuesRow && valueFields.length === 1
        ? valueFields[0]!.displayName : '';
    else if (compact) text = label(rowFields[entry.path.length - 1], entry.path[entry.path.length - 1]);
    else {
      const item = entry.path[c];
      // Outline: the group row carries the parent label. Tabular has no group
      // rows, so the first item of a group repeats it (`fillDownLabels` all).
      const firstOfGroup = entry.firstOf.slice(c + 1).every(Boolean);
      text = item == null ? missingText(options)
        : c === rowFields.length - 1 || options.fillDownLabels || (tabular && firstOfGroup) ? label(rowFields[c], item) : '';
    }
    // Drill buttons: group rows carry them; tabular has no group rows, so the
    // first row of a group carries the button of each of its parent levels.
    const firstOfGroup = entry.kind === 'item' && entry.firstOf.slice(c + 1).every(Boolean);
    const drillLevel = entry.kind === 'group' ? entry.level
      : tabular && !compact && entry.kind === 'item' && firstOfGroup ? c : -1;
    const hasDrill = showDrill && drillLevel >= 0 && drillLevel < rowFields.length - 1;
    cells.push({
      row: gridRow, col: c,
      kind: entry.kind === 'grand' ? 'grandLabel' : entry.kind === 'subtotal' ? 'subtotalLabel' : 'rowLabel',
      text: text === '' ? undefined : text, slot: rowLabelSlot(entry, c, stripe), level: entry.level,
      indent: this.labelIndent(entry.kind, entry.level, rowFields.length, compact),
      expand: hasDrill ? true : undefined,
      drillField: hasDrill ? rowFields[drillLevel]!.sourceName : undefined,
      drillItem: hasDrill ? String(entry.path[drillLevel] ?? '') : undefined,
      collapsed: hasDrill
        ? (entry.kind === 'group' ? entry.values : this.isCollapsedItem(rowFields[drillLevel]!.sourceName, String(entry.path[drillLevel])))
        : undefined,
      drillOffset: compact && drillLevel > 0 ? 11 + 16 * drillLevel : 11,
    });
  }
}
