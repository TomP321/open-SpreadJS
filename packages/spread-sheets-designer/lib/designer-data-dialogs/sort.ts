import { dialogErrorMessage } from './dialog-error.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeSheet } from '../commands/actions.ts';
import { sortDataFromSelection } from '../dialogs/DataDialogs.tsx';
import { type Bounds, type SortLevel } from '../data-engine.ts';
import { messageText } from '../resolve.ts';

/** Custom Sort dialog. The trial keeps the level list for the whole session. */
export function showSort(d: Designer): void {
  /* TASK 135 battery (customSortData/customSortEditing.after.sel): opening the Sort
   * dialog moves the sheet selection down by one row (the trial treats the first
   * row as the header: A1:C5 → A2:C5, active cell A2) — before computing the levels. */
  const sortSheet = activeSheet(d);
  const sortSel = sortSheet.getSelections()[0];
  const data = sortDataFromSelection(d, d._sortSettings);
  /* TASK 146 battery (customSortData/cancel): the trial only moves the selection when it
   * INCLUDES the region's header row (A1:C5 → A2:C5). A selection that already starts below
   * the header (B2:C5 in the A1:C5 block) is left untouched, so a Cancel leaves the workbook
   * unchanged. */
  // sortDataFromSelection returns the region in a generic DialogData binding.
  const sortRegion = data.region as Bounds;
  if (
    sortSel &&
    sortSel.row >= 0 &&
    sortSel.col >= 0 &&
    sortSel.rowCount > 1 &&
    sortSel.colCount > 0 &&
    data.hasHeaders === true &&
    sortSel.row === sortRegion.row &&
    sortRegion.rowCount > 1
  ) {
    // setActiveCell FIRST, then setSelection: our core (like the official) collapses an
    // existing range to the active cell when setActiveCell runs after setSelection, which
    // would leave the launcher showing only A2 instead of the A2:C5 data block.
    sortSheet.setActiveCell(sortSel.row + 1, sortSel.col);
    sortSheet.setSelection(
      sortSel.row + 1,
      sortSel.col,
      sortSel.rowCount - 1,
      sortSel.colCount,
    );
  }
  d.showDialog(
    TemplateNames.CustomSortDialogTemplate ?? 'customSortDialogTemplate',
    data,
    (submitted) => {
      // TASK 146 battery (sort-filter/customSortData, official): OK with an incomplete level applies
      // NOTHING — the dialog stays open (the preValidate hook below answers the trial's box in the
      // live flow; this guard keeps direct/command commits equally inert for the same input).
      if (!Array.isArray(submitted.levels)) return;
      // Sort dialog levels and flags are the template's typed fields in DialogData.
      const levels = submitted.levels as SortLevel[];
      if (!levels.every((level) => (level.column ?? -1) >= 0)) return;
      d._sortSettings = {
        levels: submitted.levels as SortLevel[],
        hasHeaders: submitted.hasHeaders as boolean,
        byRows: submitted.byRows as boolean,
      };
      d.runUndoable('applySort', { data: submitted });
      /* TASK 149 (ex/sort-headersel full-az-ok, official): after a successful sort the trial expands
       * the selection to the whole sorted region (header row included) and clears the active cell
       * (JSON `activeRow`/`activeCol` go missing); when the selection already equalled the region it
       * stays untouched. */
      // The submitted region retains the Bounds shape seeded by sortDataFromSelection.
      const region = submitted.region as Bounds;
      const sheet = activeSheet(d);
      const current = sheet.getSelections()[0];
      if (
        region &&
        region.row >= 0 &&
        current &&
        (current.row !== region.row ||
          current.col !== region.col ||
          current.rowCount !== region.rowCount ||
          current.colCount !== region.colCount)
      ) {
        sheet.setSelection(
          region.row,
          region.col,
          region.rowCount,
          region.colCount,
        );
        // The trial clears the active cell (its JSON then omits activeRow/activeCol as null) — in
        // the core that is the internal active slot set to null (getActive*Index then reads 0).
        // These internal active slots are not represented in the public worksheet contract.
        const owner = sheet as unknown as {
          activeRow: number | null;
          activeCol: number | null;
        };
        owner.activeRow = null;
        owner.activeCol = null;
      }
    },
    (error) => {
      if (dialogErrorMessage(error) !== 'Cancelled')
        d.showMessageBox(String(error), messageText(d, 'sort', 'Sort'), 3);
    },
    // TASK 146 battery (sort-filter/customSortData, official probe): OK with a level whose "Sort by"
    // column was never chosen does NOT close the trial's dialog — it silently refuses to apply.
    // TASK 149 (ex/sort by-empty/headers-off/add-level-ok, official): the refusal answers with the
    // trial's message box 'All sort criteria must have a column or row specified…'.
    (submitted) => {
      // The Sort template binds level records, not arbitrary array members.
      const complete =
        !Array.isArray(submitted.levels) ||
        (submitted.levels as SortLevel[]).every(
          (level) => (level.column ?? -1) >= 0,
        );
      if (!complete)
        d.showMessageBox(
          messageText(
            d,
            'sortCriteriaMissingColumn',
            'All sort criteria must have a column or row specified. Check the selected sort criteria and try again.',
          ),
          'SpreadJS Designer',
          1,
        );
      return complete;
    },
  );
}
