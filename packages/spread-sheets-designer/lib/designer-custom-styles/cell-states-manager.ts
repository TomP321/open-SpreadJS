import type { DesignerApi as Designer } from '../designer-api.ts';
import type { CellStateRow } from '../dialogs/CellStatesDialogs.tsx';
import type { CellStatesDraft } from './drafts.ts';
import {
  cellStateRows,
  commitCellStates,
} from '../dialogs/CellStatesDialogs.tsx';
import { activeSheet } from '../commands/base.ts';
import { CELL_STATES_TEMPLATE } from './templates.ts';
import type { Worksheet } from '../core-internals.ts';

/** Manage Cell States: the working copy stays on the designer until OK commits it. */
export function showManageCellStatesDialog(
  designer: Designer,
  rows?: CellStateRow[],
): void {
  const draft: CellStatesDraft = designer._cellStatesDraft ?? {
    rows: rows ?? cellStateRows(activeSheet(designer)),
    creating: null,
  };
  if (!draft.rows) draft.rows = cellStateRows(activeSheet(designer));
  designer._cellStatesDraft = draft;
  designer.showDialog(
    CELL_STATES_TEMPLATE,
    { rows: draft.rows, selected: -1 },
    (data) => {
      const current = designer._cellStatesDraft;
      designer._cellStatesDraft = null;
      // The manager dialog edits the typed CellStateRow array through its untyped binding.
      commitCellStates(
        designer,
        activeSheet(designer),
        (data.rows ?? current?.rows ?? []) as CellStateRow[],
      );
    },
    () => {
      designer._cellStatesDraft = null;
    },
  );
}

/** Remove Cell State: drops the selected row of the working list. */
export function removeCellState(designer: Designer): void {
  const draft = designer._cellStatesDraft;
  const dialog = designer.dialog;
  if (!draft?.rows || !dialog || dialog.name !== CELL_STATES_TEMPLATE) return;
  const index = Number(dialog.data.selected ?? -1);
  if (index < 0) return;
  draft.rows = draft.rows.filter((_, position) => position !== index);
  dialog.data = { ...dialog.data, rows: draft.rows, selected: -1 };
  designer.invalidate();
}

/** The sheet the cell-state dialogs read (exported for the unit tests). */
export function cellStatesSheet(designer: Designer): Worksheet {
  return activeSheet(designer);
}
