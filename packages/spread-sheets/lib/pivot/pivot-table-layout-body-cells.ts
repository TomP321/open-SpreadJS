import type { PivotTableState } from './pivot-table-state.ts';
import type { LayoutCell } from './layout.ts';
import type {
  ColLeaf,
  PivotLabel,
  RowEntry,
} from './pivot-table-layout-types.ts';
import type { PivotFieldModel } from './engine.ts';
import type { IPivotTableOption } from './types.ts';
import { getBuiltInTheme } from './pivot-table-style-utils.ts';
import { layoutRowLabels } from './pivot-table-layout-row-labels.ts';
import { layoutRowValues } from './pivot-table-layout-row-values.ts';
export function layoutBodyCells(
  this: PivotTableState,
  cells: LayoutCell[],
  rows: RowEntry[],
  leaves: ColLeaf[],
  rowFields: PivotFieldModel[],
  colFields: PivotFieldModel[],
  valueFields: PivotFieldModel[],
  options: IPivotTableOption,
  compact: boolean,
  tabular: boolean,
  showValuesRow: boolean,
  showDrill: boolean,
  bodyTop: number,
  labelCols: number,
  valueLeft: number,
  dataCols: number,
  label: PivotLabel,
): void {
  const stripeSlot = (entry: RowEntry): string | undefined => {
    if (!options.bandRows || entry.kind !== 'item') return undefined;
    const position = rows.filter((row) => row.kind === 'item').indexOf(entry);
    if (position < 0) return undefined;
    const theme = this.themeObject ?? getBuiltInTheme(this.themeKey);
    const size = Math.max(1, Number(theme?.firstRowStripSize() ?? 1));
    return Math.floor(position / size) % 2 === 0
      ? 'firstRowStripeStyle'
      : 'secondRowStripeStyle';
  };
  const rowLabelSlot = (
    entry: RowEntry,
    col: number,
    stripe: string | undefined,
  ): string => {
    if (entry.kind === 'grand') return 'grandTotalRowStyle';
    if (entry.kind === 'subtotal')
      return `subtotalRow${Math.min(3, Math.max(1, entry.level + 1))}Style`;
    if (entry.kind === 'group' && (compact || col === entry.level))
      return `rowSubheading${Math.min(3, entry.level + 1)}Style`;
    return stripe ?? 'wholeTableStyle';
  };
  rows.forEach((entry, rowIndex) => {
    const gridRow = bodyTop + rowIndex;
    if (entry.kind === 'blank') {
      for (let c = 0; c < valueLeft + dataCols; c++)
        cells.push({
          row: gridRow,
          col: c,
          kind: 'value',
          text: '',
          slot: 'blankRowStyle',
        });
      return;
    }
    const own = compact ? 0 : entry.level;
    const stripe = stripeSlot(entry);
    layoutRowLabels.call(
      this,
      cells,
      entry,
      rowIndex,
      gridRow,
      own,
      stripe,
      rowLabelSlot,
      rowFields,
      colFields,
      valueFields,
      labelCols,
      compact,
      tabular,
      showValuesRow,
      showDrill,
      options,
      label,
    );
    layoutRowValues.call(
      this,
      cells,
      entry,
      gridRow,
      stripe,
      leaves,
      rowFields,
      colFields,
      valueLeft,
      options,
    );
  });
}
