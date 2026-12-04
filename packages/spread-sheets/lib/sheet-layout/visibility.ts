import type { Worksheet } from '../worksheet.ts';
import { Events } from '../events.ts';
import { designerSerializationMode } from '../serialization-mode.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

/* ---- More `Worksheet` method bodies (moved out unchanged; `this` renamed
   to the `sheet` parameter). ---- */

export function _setRowVisible(sheet: Worksheet, row: number, value: boolean, area = VIEW, record = true): void {
    const layout = sheet._rowLayout(area),
      old = layout.isVisible(row);
    if (old !== value) {
      // TASK 134 battery 6 (`batt6.setRowVisible`/`setRowHidden`): the trial offers the
      // cancellable `RowChanging` before a visibility change, then the `RowChanged`.
      const changing = sheet.axisInfo('row', row, area, 'isVisible', old, value);
      changing.cancel = false;
      sheet._emit(Events.RowChanging, changing);
      if (changing.cancel) return;
    }
    layout.setVisible(row, value, record);
    // TASK 140 (t135 keys `hideRows`/`unHideRows`, probe `.probe/t140/idx-probe.mjs`):
    // hiding rows walks the serialized `topCellIndex` down past the hidden band
    // (hide 0..4 -> 5); unhiding never walks it back (`hider1`: hide 0 then show 0
    // keeps 1 — the trial's value is sticky). Only the viewport area tracks it.
    if (!value && area === VIEW) {
      let top = Number(sheet.settings.topCellIndex ?? 0);
      while (top < sheet.getRowCount(VIEW) - 1 && !layout.isVisible(top)) top++;
      sheet.settings.topCellIndex = top;
    }
    sheet.axisChanged('row', row, area, 'isVisible', old, value);
}

export function _setColumnVisible(sheet: Worksheet, col: number, value: boolean, area = VIEW, record = true): void {
    const layout = sheet._columnLayout(area),
      old = layout.isVisible(col);
    if (old !== value) {
      const changing = sheet.axisInfo('col', col, area, 'isVisible', old, value);
      changing.cancel = false;
      sheet._emit(Events.ColumnChanging, changing);
      if (changing.cancel) return;
    }
    layout.setVisible(col, value, record);
    /* TASK 144 (battery `hideColumns`: hide 0..2 -> leftCellIndex 3): like the rows'
     * `topCellIndex` walk (TASK 140), hiding columns walks the serialized `leftCellIndex`
     * past the hidden band. Unhiding never walks it back. Only the viewport area tracks it,
     * and ONLY the Designer build does it for columns at all — the plain build's API answers
     * `leftCellIndex: 0` after the same hides (TASK 140 probe `hideC3`). */
    if (!value && area === VIEW && designerSerializationMode()) {
      let left = Number(sheet.settings.leftCellIndex ?? 0);
      while (left < sheet.getColumnCount(VIEW) - 1 && !layout.isVisible(left)) left++;
      sheet.settings.leftCellIndex = left;
    }
    sheet.axisChanged('col', col, area, 'isVisible', old, value);
}
