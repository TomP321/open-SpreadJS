import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeSheet } from '../commands/actions.ts';
import { selectionBounds } from '../commands/base.ts';
import { currentRegion } from '../data-engine.ts';
import { SPARK_DIALOG_SPECS } from '../sparkline-dialog-specs.ts';
import { messageText } from '../resolve.ts';
import { toA1 } from '../commands/insert.ts';

/** "Create Sparklines" dialog; `sparklineFunction` selects LINE/AREA/COLUMN/... formulas.
 *  TASK 68: like the trial, a single-cell selection expands to the current region.
 *  TASK 93: the formula types the trial gives a dedicated dialog (per-argument fields)
 *  open `formulaSparklineDialogTemplate` instead; the generic dialog now carries the
 *  trial's `isFormulaSparkline` checkbox (checked by default). */
export function showSparklineDialog(
  d: Designer,
  sparklineFunction: string,
): void {
  const sheet = activeSheet(d);
  const bounds = selectionBounds(sheet);
  const region =
    bounds.rowCount <= 1 && bounds.colCount <= 1
      ? currentRegion(sheet, {
          row: Math.max(0, bounds.row),
          col: Math.max(0, bounds.col),
          rowCount: 1,
          colCount: 1,
        })
      : bounds;
  const spec = SPARK_DIALOG_SPECS[sparklineFunction];
  if (spec) {
    const data = {
      sparklineFunction,
      // TASK 144 (battery `sparkline*.<cmd>.postOverlays.titles[0]`): the trial titles the
      // per-type dialogs by type — "BulletSparkline Setting", "MonthSparkline Dialog", ...
      dialogTitle: spec.title,
      fields: Object.fromEntries(
        spec.fields.map((field) => [field.key, field.def]),
      ),
      locationRange: '',
    };
    d.showDialog(
      'formulaSparklineDialogTemplate',
      data,
      (submitted) => {
        try {
          d.runUndoable('applyFormulaSparkline', {
            data: { ...submitted, sparklineFunction },
          });
        } catch (error) {
          // The core/dialog rejection may carry a message; preserve the existing optional property access.
          d.showMessageBox(
            String(
              (error as { message?: unknown } | null | undefined)?.message ??
                error,
            ),
            messageText(d, 'createSparklines', 'Create Sparklines'),
            3,
          );
        }
      },
      (error) => {
        // The core/dialog rejection may carry a message; preserve the existing optional property access.
        if (
          (error as { message?: unknown } | null | undefined)?.message !==
          'Cancelled'
        )
          d.showMessageBox(
            String(error),
            messageText(d, 'createSparklines', 'Create Sparklines'),
            3,
          );
      },
    );
    return;
  }
  const data = {
    sparklineFunction,
    dataRange: toA1({
      row: Math.max(0, region.row),
      col: Math.max(0, region.col),
      rowCount: Math.max(1, region.rowCount),
      colCount: Math.max(1, region.colCount),
    }),
    locationRange: '',
    isFormulaSparkline: true,
  };
  d.showDialog(
    'createSparklinesDialogTemplate',
    data,
    (submitted) => {
      try {
        d.runUndoable('applySparklines', {
          data: { ...submitted, sparklineFunction },
        });
      } catch (error) {
        // The core/dialog rejection may carry a message; preserve the existing optional property access.
        d.showMessageBox(
          String(
            (error as { message?: unknown } | null | undefined)?.message ??
              error,
          ),
          'SpreadJS Designer',
          3,
        );
      }
    },
    (error) => {
      // The core/dialog rejection may carry a message; preserve the existing optional property access.
      if (
        (error as { message?: unknown } | null | undefined)?.message !==
        'Cancelled'
      )
        d.showMessageBox(
          String(error),
          messageText(d, 'createSparklines', 'Create Sparklines'),
          3,
        );
    },
  );
}
