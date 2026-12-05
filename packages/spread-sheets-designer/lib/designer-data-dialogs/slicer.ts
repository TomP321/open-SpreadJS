import { dialogErrorMessage } from './dialog-error.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { pivotTablesOf, slicerWriter } from '../core-internals.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeRanges, activeSheet } from '../commands/actions.ts';
import { messageText } from '../resolve.ts';

/**
 * TASK 68: Insert Slicer (Data ribbon). The trial lists the pivot-table fields
 * of the active sheet; with none (like the plain comparison workbook) the list
 * stays empty. OK creates a `sheet.slicers` entry per checked field through the
 * public `add(name, target, item, style, SlicerType.pivotTable)` + `position()` API.
 */
export function showInsertSlicerDialog(d: Designer): void {
  const sheet = activeSheet(d);
  const fields: {
    id: string;
    pivot: string;
    field: string;
    checked: boolean;
  }[] = [];
  for (const pivot of pivotTablesOf(sheet).all()) {
    for (const sourceField of pivot.getSourceFields?.() ?? []) {
      const label = String(
        sourceField.caption ?? sourceField.fieldName ?? sourceField.name ?? '',
      );
      if (label)
        fields.push({
          id: `${pivot.name()}::${label}`,
          pivot: String(pivot.name()),
          field: label,
          checked: false,
        });
    }
  }
  d.showDialog(
    TemplateNames.InsertSlicerDialogTemplate ?? 'insertSlicerDialogTemplate',
    { fields },
    (data) => {
      // The slicer dialog echoes the field records provided above through its dynamic binding.
      const chosen = (
        (data.fields as {
          pivot: string;
          field: string;
          checked?: boolean;
        }[]) ?? []
      ).filter((item) => item.checked);
      if (!chosen.length) return;
      const slicers = slicerWriter(sheet);
      const slicerType = d.gc.Spread.Sheets.Slicers.SlicerType.pivotTable;
      const range = activeRanges(sheet)[0];
      let top =
        (Math.max(0, range?.row ?? 0) + Math.max(1, range?.rowCount ?? 1) + 1) *
        20;
      for (const item of chosen) {
        const name = `${item.field} Slicer`.replace(/[\\/*?:[\]]/g, ' ');
        const created = slicers.add(
          name,
          item.pivot,
          item.field,
          undefined,
          slicerType,
        );
        created.position?.({
          x: (Math.max(0, range?.col ?? 0) + 7) * 90,
          y: top,
        });
        top += 280;
      }
      d.invalidate();
    },
    (error) => {
      if (dialogErrorMessage(error) !== 'Cancelled')
        d.showMessageBox(
          String(error),
          messageText(d, 'insertSlicer', 'Insert Slicer'),
          3,
        );
    },
  );
}
