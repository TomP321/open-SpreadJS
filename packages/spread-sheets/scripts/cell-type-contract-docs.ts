import { originalDeclarationDoc } from './contract-docs.ts';

const sources = {
  'CellTypes.Base': 'features/cell-type-base.ts',
  'CellTypes.Button': 'features/cell-type-button.ts',
  'CellTypes.ButtonList': 'features/cell-type-button-list.ts',
  'CellTypes.CheckBox': 'features/cell-type-checkbox.ts',
  'CellTypes.CheckBoxList': 'features/cell-type-checkbox-list.ts',
  'CellTypes.ColumnHeader': 'features/cell-type-headers.ts',
  'CellTypes.ComboBox': 'features/cell-type-combo-box.ts',
  'CellTypes.Corner': 'features/cell-type-headers.ts',
  'CellTypes.DataObject': 'features/cell-type-data-object.ts',
  'CellTypes.Diagonal': 'features/cell-type-diagonal.ts',
  'CellTypes.FileUpload': 'features/cell-type-file-upload.ts',
  'CellTypes.HyperLink': 'features/cell-type-hyperlink.ts',
  'CellTypes.RadioButtonList': 'features/cell-type-radio-button-list.ts',
  'CellTypes.RangeTemplate': 'features/cell-type-range-template.ts',
  'CellTypes.RowHeader': 'features/cell-type-headers.ts',
  'CellTypes.Text': 'features/cell-type-text.ts',
  'CellTypes.CheckBoxTextAlign': 'generated/enums.ts',
  'CellTypes.Direction': 'generated/enums.ts',
  'CellTypes.DivergeDirection': 'generated/enums.ts',
  'CellTypes.EditorType': 'generated/enums.ts',
  'CellTypes.EditorValueType': 'generated/enums.ts',
  'CellTypes.HyperLinkTargetType': 'generated/enums.ts',
  'CellTypes.SelectionMode': 'generated/enums.ts',
  'CellTypes.TextAlign': 'generated/enums.ts',
  'CellState.CellStateManager': 'features/cell-state.ts',
  CellStatesType: 'generated/enums.ts',
};

/** Raccoglie i JSDoc originali delle dichiarazioni dei tipi di cella e degli stili sovrapposti per stato. */
export function cellTypeContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  for (const [path, file] of Object.entries(sources)) {
    const name =
      file === 'generated/enums.ts'
        ? `GC.Spread.Sheets.${path}`
        : path.slice(path.lastIndexOf('.') + 1);
    docs.set(`GC.Spread.Sheets.${path}`, originalDeclarationDoc(name, file));
  }
  return docs;
}
