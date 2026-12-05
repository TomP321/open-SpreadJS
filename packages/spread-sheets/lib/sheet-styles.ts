/**
 * Style, cell-type, validator and per-cell extras API of `Worksheet`:
 * `getStyle`/`setStyle`/`getActualStyle` cascade, named-style resolution,
 * formatter/cell-type/data-validator accessors and the tag/default-value/
 * binding-path/alt-text cell extras. Bodies moved out of `worksheet.ts`
 * unchanged (`this` renamed to the `sheet` parameter); the class keeps thin
 * delegating methods.
 */

export {
  lenientStyleWriteScope,
  getStyle,
  setStyle,
} from './sheet-style-storage.ts';
export { getDefaultStyle, setDefaultStyle } from './sheet-style-default.ts';
export { getActualStyle } from './sheet-style-actual.ts';
export { fillStyleRecord, resolvedStyleForCopy } from './sheet-style-copy.ts';
export {
  _tableStyleAt,
  _themeFontRaw,
  getStyleName,
} from './sheet-style-lookup.ts';
export {
  getCellStyleRecord,
  setCellStyleRecord,
  materializeEditStyle,
  setStyleName,
  _setStyleProperty,
} from './sheet-style-edit.ts';
export { getFormatter, setFormatter } from './sheet-style-formatter.ts';
export { getCellType, setCellType } from './sheet-style-cell-type.ts';
export {
  getDataValidator,
  _setDataValidator,
  isValid,
  _removeValidatorRanges,
} from './sheet-style-validation.ts';
export { _setValidatorRecord } from './sheet-style-validation-record.ts';
export {
  getTag,
  setTag,
  getDefaultValue,
  setDefaultValue,
  getBindingPath,
  getAltText,
  setAltText,
  tag,
  setBindingPath,
} from './sheet-style-metadata.ts';
