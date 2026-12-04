import type { DesignerApi as Designer } from "../designer-api.ts";

export function executeCellType(d: Designer, name: string): boolean {
  switch (name) {
    /* TASK 135 battery, Cell Types gallery split:
     * - The 11 dedicated types open their own settings dialog on a bare execute and
     *   change NO data (the settings dialogs belong to the cell-editors add-in, not yet
     *   ported — documented gap; wb parity is kept by changing nothing). The ribbon
     *   menu path (value undefined) still stamps the type directly.
     * - The 7 dropdown-editor types open the Format Cells dialog (official title
     *   "Format Cells", wb untouched) — on click AND on execute. */
    case "ribbonButtonButtonCellType":
    case "checkboxCellType":
    case "comboBoxCellType":
    case "fileUploadCellType":
    case "hyperlinkCellType":
    case "rangeTemplateCellType":
    case "dataObjectCellType":
    case "diagonalCellType":
    case "checkboxListCellType":
    case "radioListCellType":
    case "buttonListCellType":
      /* TASK 144 (battery, 11 keys): the official opens the type's setting dialog on EVERY
       * execute — bare, ribbon (`executeCommand(name, name)`) and battery
       * (`execute(d, name, {}, undefined)`) alike. The old gate skipped the dialog exactly for
       * the battery shape (propertyName set + `value !== undefined` — `{}` IS defined). */
      d.applySelectionCellType(name);
      return true;
    case "calculatorCellType":
    case "colorPickerCellType":
    case "dateTimePickerCellType":
    case "listCellType":
    case "monthPickerCellType":
    case "sliderCellType":
    case "timePickerCellType":
      d.showFormatCells();
      return true;
    /* TASK 75: the trial clears the cell's type / dropdown buttons through the style
     * (serialized as `cellType: null` / `cellButtons: []`). */
    case "clearCellType":
      d.clearSelectionCellType();
      return true;
    case "clearCellDropdown":
      d.clearSelectionCellDropdown();
      return true;
    /* TASK 135 battery: the dropdown-editor gallery items open the Format Cells dialog
     * (official title "Format Cells", wb untouched) — the old note box is gone.
     * `namedCellTemplatesListContent` opens NOTHING on the official (bare execute is a
     * silent no-op) — ours matched that probe too. */
    case "workflowList":
    case "multiColumnPicker":
      d.showFormatCells();
      return true;
    case "namedCellTemplatesListContent":
      return true;
    default:
      return false;
  }
}
