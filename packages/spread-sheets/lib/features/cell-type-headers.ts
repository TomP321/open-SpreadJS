import { Base } from './cell-type-base.ts';
import type { JsonRecord } from '../serialization.ts';

/** Cell type for column labels, with text overflow disabled. */
export class ColumnHeader extends Base {
  override typeName = '2';
  allowOverflow = false;
  override toJSON(): JsonRecord { return { allowOverflow: this.allowOverflow, typeName: this.typeName }; }
}
/** Cell type for row labels, with text overflow disabled. */
export class RowHeader extends Base {
  override typeName = '3';
  allowOverflow = false;
  override toJSON(): JsonRecord { return { allowOverflow: this.allowOverflow, typeName: this.typeName }; }
}
/** Cell type for the intersection of the row and column headers, with text overflow disabled. */
export class Corner extends Base {
  override typeName = '4';
  allowOverflow = false;
  override toJSON(): JsonRecord { return { allowOverflow: this.allowOverflow, typeName: this.typeName }; }
}
