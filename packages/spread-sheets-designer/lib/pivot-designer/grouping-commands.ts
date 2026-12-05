import type { DesignerApi as Designer } from '../designer-api.ts';
import { CommandNames } from '../names-generated.ts';
import { showPivotGrouping } from './grouping-dialog.ts';
import { withPivot, reapply } from './pivot-mutation.ts';
import { pivotActiveFieldName } from './active-field.ts';
import { activePivot } from './active-pivot.ts';

export function executePivotGrouping(
  d: Designer,
  name: string,
  value: unknown,
): boolean | undefined {
  switch (name) {
    case CommandNames.PivotTableGroupSelection:
    case CommandNames.PivotTableGroupField:
      /* TASK 93: the trial's Group opens the Grouping dialog (date units or
       * number buckets) for the active pivot field. */
      showPivotGrouping(d);
      return true;
    case CommandNames.PivotTableUnGroup:
      return withPivot(d, (pivot) => {
        const field = pivotActiveFieldName(d);
        if (!field) return;
        pivot.ungroup(field);
        reapply(pivot);
      });
    case CommandNames.PivotFilterConnections:
      return true; // disabled in the trial without the data-manager module
    case CommandNames.PivotTableName: {
      // Editing the ribbon name box renames the active pivot (trial parity).
      const next = typeof value === 'string' ? value.trim() : '';
      const pivot = activePivot(d);
      if (pivot && next && next !== pivot.name())
        withPivot(d, (item) => {
          item.name(next);
          void item.refresh();
        });
      return true;
    }
    default:
      return undefined;
  }
}
