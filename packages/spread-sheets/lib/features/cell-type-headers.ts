import { Base } from './cell-type-base.ts';
import type { JsonRecord } from '../serialization.ts';

export class ColumnHeader extends Base {
  override typeName = '2';
  allowOverflow = false;
  override toJSON(): JsonRecord { return { allowOverflow: this.allowOverflow, typeName: this.typeName }; }
}
export class RowHeader extends Base {
  override typeName = '3';
  allowOverflow = false;
  override toJSON(): JsonRecord { return { allowOverflow: this.allowOverflow, typeName: this.typeName }; }
}
export class Corner extends Base {
  override typeName = '4';
  allowOverflow = false;
  override toJSON(): JsonRecord { return { allowOverflow: this.allowOverflow, typeName: this.typeName }; }
}
