import { Base } from './cell-type-base.ts';
import { Text } from './cell-type-text.ts';
import { ColumnHeader, RowHeader, Corner } from './cell-type-headers.ts';
import { CheckBox } from './cell-type-checkbox.ts';
import { Button } from './cell-type-button.ts';
import { ComboBox } from './cell-type-combo-box.ts';
import { HyperLink } from './cell-type-hyperlink.ts';
import { CheckBoxList } from './cell-type-checkbox-list.ts';
import { RadioButtonList } from './cell-type-radio-button-list.ts';
import { ButtonList } from './cell-type-button-list.ts';
import { DataObject } from './cell-type-data-object.ts';
import { Diagonal } from './cell-type-diagonal.ts';
import { FileUpload } from './cell-type-file-upload.ts';
import { RangeTemplate } from './cell-type-range-template.ts';
import { Picture } from './cell-type-picture.ts';
import type { JsonRecord } from '../serialization.ts';

const REGISTRY: Record<string, () => Base> = {
  '1': () => new Text(),
  '2': () => new ColumnHeader(),
  '3': () => new RowHeader(),
  '4': () => new Corner(),
  '5': () => new CheckBox(),
  '6': () => new Button(),
  '7': () => new ComboBox(),
  '8': () => new HyperLink(),
  '16': () => new RangeTemplate(),
  '18': () => new DataObject(''),
  '11': () => new RadioButtonList(),
  '12': () => new CheckBoxList(),
  '13': () => new ButtonList(),
  '15': () => new Picture(),
  '19': () => new FileUpload(),
  '20': () => new Diagonal(),
};
export function cellTypeFromJSON(value: unknown): Base | null {
  if (!value) return null;
  if (value instanceof Base) return value;
  if (typeof value !== 'object') return null;
  const json = value as JsonRecord;
  const typeName = String(json.typeName ?? '1');
  const factory = REGISTRY[typeName] ?? (() => new Text());
  const instance = factory();
  if (instance instanceof Text && json.allowOverflow === false) instance.allowOverflow = false;
  instance.fromJSON(value);
  return instance;
}
export function defaultCellType(): Text {
  return new Text();
}
export function isDefaultCellType(value: unknown): boolean {
  return !value || (value as Base).typeName === '1';
}
