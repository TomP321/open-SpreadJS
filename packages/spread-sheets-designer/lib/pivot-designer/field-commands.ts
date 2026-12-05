import type { DesignerApi as Designer } from '../designer-api.ts';
import { CommandNames } from '../names-generated.ts';
import { pivotPanelTable } from './active-pivot.ts';
import { pivotActiveFieldName } from './active-field.ts';
import { withPivot } from './pivot-mutation.ts';
import { expandCollapseField } from './option-mutations.ts';

export function executePivotField(
  d: Designer,
  name: string,
): boolean | undefined {
  switch (name) {
    case CommandNames.PivotTableFieldSetting:
    case CommandNames.PivotTableValueFieldSetting: {
      const pivot = pivotPanelTable(d);
      if (!pivot) return true;
      const field =
        pivotActiveFieldName(d) || pivot.getFieldsByArea()[0]?.fieldName || '';
      if (!field) return true;
      const info = pivot.getField(field);
      if (info && info.pivotArea === 3) d.showValueFieldSettings(field);
      else d.showPivotFieldSettings(field);
      return true;
    }
    case CommandNames.PivotTableAutoFitColumn:
      return withPivot(d, (pivot) => pivot.autoFitColumn());
    case CommandNames.PivotTableExpandField:
      return expandCollapseField(d, false);
    case CommandNames.PivotTableCollapseField:
      return expandCollapseField(d, true);
    default:
      return undefined;
  }
}
