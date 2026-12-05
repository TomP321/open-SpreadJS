/** Gallery names of the Cell Types dropdown that map to a core cell type.
 *  TASK 135 battery (`.probe/t135/run-official-fixed2.json` keys `<cmd>.postOverlays`/`<cmd>.after.diff`):
 *  measured on the official, the whole Cell Types gallery opens the type's SETTING dialog
 *  on execute and touches no workbook cell (`after.diff` empty, `postOverlays` +1 dialog):
 *  buttonListCellType -> "ButtonList CellType", checkboxCellType -> "CheckBox CellType",
 *  checkboxListCellType -> "Checkbox List CellType", comboBoxCellType -> "ComboBox CellType",
 *  dataObjectCellType -> "DataObject CellType", diagonalCellType -> "Diagonal CellType",
 *  fileUploadCellType -> "File Upload", hyperlinkCellType -> "HyperLink CellType",
 *  radioListCellType -> "Radio List CellType", rangeTemplateCellType -> "Range Template",
 *  ribbonButtonButtonCellType -> "Button CellType";
 *  dateTimePickerCellType/monthPickerCellType/timePickerCellType/sliderCellType/colorPickerCellType/
 *  listCellType/calculatorCellType -> the shared "Format Cells" editor (cell dropdowns).
 *  OK in the setting dialog applies the type over the selection; Cancel/Escape is the official's
 *  no-op. The old TASK 93 note ("gallery applies real types" / "add-in notice") measured OUR side. */
export const GALLERY_CELL_TYPE_DIALOGS: Record<
  string,
  { template: string; title: string }
> = {
  buttonListCellType: {
    template: 'buttonListCellTypeDialogTemplate',
    title: 'ButtonList CellType',
  },
  checkboxCellType: {
    template: 'checkboxCellTypeDialogTemplate',
    title: 'CheckBox CellType',
  },
  checkboxListCellType: {
    template: 'checkboxListCellTypeDialogTemplate',
    title: 'Checkbox List CellType',
  },
  comboBoxCellType: {
    template: 'comboBoxCellTypeDialogTemplate',
    title: 'ComboBox CellType',
  },
  dataObjectCellType: {
    template: 'dataObjectCellTypeDialogTemplate',
    title: 'DataObject CellType',
  },
  diagonalCellType: {
    template: 'diagonalCellTypeDialogTemplate',
    title: 'Diagonal CellType',
  },
  fileUploadCellType: {
    template: 'fileUploadCellTypeDialogTemplate',
    title: 'File Upload',
  },
  hyperlinkCellType: {
    template: 'hyperlinkCellTypeDialogTemplate',
    title: 'HyperLink CellType',
  },
  radioListCellType: {
    template: 'radioListCellTypeDialogTemplate',
    title: 'Radio List CellType',
  },
  rangeTemplateCellType: {
    template: 'rangeTemplateCellTypeDialogTemplate',
    title: 'Range Template',
  },
  ribbonButtonButtonCellType: {
    template: 'buttonCellTypeDialogTemplate',
    title: 'Button CellType',
  },
};
export const GALLERY_FORMAT_EDITOR_TYPES = new Set([
  'calculatorCellType',
  'colorPickerCellType',
  'dateTimePickerCellType',
  'listCellType',
  'monthPickerCellType',
  'sliderCellType',
  'timePickerCellType',
]);
/** Cell Types class name per gallery command (the dialog OK writes this type over the selection). */
export const GALLERY_CELL_TYPE_CLASS: Record<string, string> = {
  buttonListCellType: 'ButtonList',
  checkboxCellType: 'CheckBox',
  checkboxListCellType: 'CheckBoxList',
  comboBoxCellType: 'ComboBox',
  dataObjectCellType: 'DataObject',
  diagonalCellType: 'Diagonal',
  fileUploadCellType: 'FileUpload',
  hyperlinkCellType: 'HyperLink',
  radioListCellType: 'RadioButtonList',
  rangeTemplateCellType: 'RangeTemplate',
  ribbonButtonButtonCellType: 'Button',
};
