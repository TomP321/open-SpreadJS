import { GC as Enums } from './generated/enums.ts';
import {
  Base as CellTypeBase,
  Button,
  ButtonList,
  CheckBox,
  CheckBoxList,
  ColumnHeader,
  ComboBox,
  Corner,
  DataObject,
  Diagonal,
  FileUpload,
  HyperLink,
  Picture as PictureCellType,
  RadioButtonList,
  RangeTemplate,
  RowHeader,
  Text,
} from './features/cell-types.ts';

export function sheetCellTypes() {
  return {
    CellTypes: {
      ...Enums.Spread.Sheets.CellTypes,
      Base: CellTypeBase,
      Text,
      Button,
      CheckBox,
      ComboBox,
      HyperLink,
      CheckBoxList,
      RadioButtonList,
      ButtonList,
      Corner,
      ColumnHeader,
      RowHeader,
      DataObject,
      Diagonal,
      FileUpload,
      Picture: PictureCellType,
      RangeTemplate,
    },
  };
}
