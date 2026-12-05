import type { DesignerApi as Designer } from '../designer-api.ts';
import { CommandNames } from '../names-generated.ts';
import { toggleOption, applyOption2 } from './option-mutations.ts';
import { withPivot } from './pivot-mutation.ts';

export function executePivotStyle(
  d: Designer,
  name: string,
  value: unknown,
): boolean | undefined {
  switch (name) {
    case CommandNames.PivotTableRowHeaders:
      return toggleOption(d, 'showRowHeader');
    case CommandNames.PivotTableColumnHeaders:
      return toggleOption(d, 'showColumnHeader');
    case CommandNames.PivotTableBandedRows:
      return toggleOption(d, 'bandRows');
    case CommandNames.PivotTableBandedColumns:
      return toggleOption(d, 'bandColumns');
    case CommandNames.PivotTableShowHeaders:
      return toggleOption(d, 'showHeaders');
    case CommandNames.PivotTableButtons:
      return toggleOption(d, 'showDrill');
    case CommandNames.PivotTableStyle:
      // The ribbon dropdown (menus.tsx) renders the style gallery; a direct
      // call with a theme key applies it.
      if (typeof value === 'string' && value)
        return applyOption2(d, (pivot) => pivot.theme(value));
      return true;
    case CommandNames.ClearPivotTableStyle:
      // The gallery's Clear entry resets the report to the neutral style.
      return withPivot(d, (pivot) => pivot.theme('light0'));
    case CommandNames.NewPivotTableStyle:
      /* TASK 93: opens the trial's New Pivot Table Style dialog (custom themes are
       * registered through `workbook.customPivotTableThemes`). Called through the API
       * to keep the module graph free of a `designer-custom-styles` import cycle. */
      d.showNewPivotTableStyleDialog();
      return true;
    default:
      return undefined;
  }
}
