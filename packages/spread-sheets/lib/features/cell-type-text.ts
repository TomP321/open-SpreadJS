import { asRecord } from '../object-access.ts';
import { Base } from './cell-type-base.ts';
import { GC } from '../generated/enums.ts';
import { deserializeValue, type JsonRecord } from '../serialization.ts';

const EditorType = GC.Spread.Sheets.CellTypes.EditorType;

/**
 * Default cell type for ordinary formatted text.
 * @remarks editorType records the requested editor kind; Base still creates a content-editable div.
 */
export class Text extends Base {
  override typeName = '1';
  allowOverflow = true;
  editorType: number;
  constructor(editorType?: number) {
    super();
    this.editorType = editorType ?? EditorType.editableDiv ?? 1;
  }
  override fromJSON(settings: unknown): void {
    const json = asRecord(deserializeValue(settings));
    if (json.allowOverflow !== undefined) this.allowOverflow = !!json.allowOverflow;
    if (json.editorType !== undefined) this.editorType = Number(json.editorType);
  }
  override toJSON(): JsonRecord {
    // Trial key order (probe f40ct6-registry): `allowOverflow` comes before the type id.
    return { allowOverflow: this.allowOverflow, typeName: this.typeName, editorType: this.editorType };
  }
}
