import type { DesignerApi as Designer } from '../designer-api.ts';
import {
  cellStateRows,
  rangeText,
  parseCellStateRange,
  commitCellStates,
} from '../dialogs/CellStatesDialogs.tsx';
import { activeSheet, selectionBounds } from '../commands/base.ts';
import { currentRegion } from '../data-engine.ts';
import type { CellStateRow } from '../dialogs/CellStatesDialogs.tsx';
import { CELL_STATE_TEMPLATE } from './templates.ts';
import { showManageCellStatesDialog } from './cell-states-manager.ts';

/** Add Cell States: opens the Create dialog for a new row of the working list.
 *  TASK 68: the trial's standalone `addCellState` command opens the editor with
 *  the current (expanded) selection, so without an open manager we commit OK
 *  straight to the sheet. */
export function addCellState(designer: Designer): void {
  const standalone = !designer._cellStatesDraft;
  if (standalone)
    designer._cellStatesDraft = {
      rows: cellStateRows(activeSheet(designer)),
      creating: null,
    };
  const draft = designer._cellStatesDraft;
  if (!draft || !draft.rows) return;
  const sheet = activeSheet(designer);
  const bounds = selectionBounds(sheet);
  const single = bounds.rowCount <= 1 && bounds.colCount <= 1;
  const region = single
    ? currentRegion(sheet, {
        row: Math.max(0, bounds.row),
        col: Math.max(0, bounds.col),
        rowCount: 1,
        colCount: 1,
      })
    : bounds;
  const row: CellStateRow = {
    row: Math.max(0, region.row),
    col: Math.max(0, region.col),
    rowCount: Math.max(1, region.rowCount),
    colCount: Math.max(1, region.colCount),
    state: 1,
    style: {},
  };
  draft.creating = row;
  if (!standalone) {
    showCreateCellState(designer, row);
    return;
  }
  designer.showDialog(
    CELL_STATE_TEMPLATE,
    { state: row.state, range: rangeText(row), style: { ...row.style } },
    (data) => {
      designer._cellStatesDraft = null;
      const parsed = parseCellStateRange(String(data.range ?? ''));
      const added: CellStateRow = {
        row: parsed?.row ?? row.row,
        col: parsed?.col ?? row.col,
        rowCount: parsed?.rowCount ?? row.rowCount,
        colCount: parsed?.colCount ?? row.colCount,
        state: Number(data.state ?? row.state),
        style: { ...(data.style ?? {}) },
      };
      commitCellStates(designer, sheet, [...(draft.rows ?? []), added]);
    },
    () => {
      designer._cellStatesDraft = null;
    },
  );
}

function showCreateCellState(designer: Designer, row: CellStateRow): void {
  designer.showDialog(
    CELL_STATE_TEMPLATE,
    { state: row.state, range: rangeText(row), style: { ...row.style } },
    (data) => {
      const current = designer._cellStatesDraft;
      if (!current || !current.rows) return;
      const parsed = parseCellStateRange(String(data.range ?? ''));
      current.rows = [
        ...current.rows,
        {
          row: parsed?.row ?? row.row,
          col: parsed?.col ?? row.col,
          rowCount: parsed?.rowCount ?? row.rowCount,
          colCount: parsed?.colCount ?? row.colCount,
          state: Number(data.state ?? row.state),
          style: { ...(data.style ?? {}) },
        },
      ];
      current.creating = null;
      showManageCellStatesDialog(designer, current.rows);
    },
    () => {
      const current = designer._cellStatesDraft;
      if (current) current.creating = null;
      showManageCellStatesDialog(designer);
    },
  );
}
