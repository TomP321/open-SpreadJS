import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { DataValidator } from '../../core-internals.ts';
import { dataValidationFactory } from '../../core-internals.ts';
import type { GC } from '@mescius/spread-sheets';
import { activeSheet, selectionBounds } from '../base.ts';

export function applyDataValidation(
  d: Designer,
  data: Record<string, unknown>,
): void {
  const sheet = activeSheet(d);
  const GC = d.gc;
  const V = dataValidationFactory(GC);
  const kind = String(data.validationType ?? 'Any value');
  let validator: DataValidator | null = null;
  switch (kind) {
    case 'List':
      validator = V.createListValidator(String(data.source ?? ''));
      break;
    case 'Whole number':
    case 'Decimal': {
      const op = Number(data.operator ?? 0);
      validator = V.createNumberValidator(
        op,
        data.source ?? data.formula1 ?? 0,
        data.formula2 ?? null,
        kind === 'Whole number',
      );
      break;
    }
    case 'Date':
      validator = V.createDateValidator(
        Number(data.operator ?? 0),
        data.source ?? data.formula1 ?? '',
        data.formula2 ?? '',
      );
      break;
    case 'Time':
      validator = V.createTimeValidator(
        Number(data.operator ?? 0),
        data.source ?? data.formula1 ?? '',
        data.formula2 ?? '',
      );
      break;
    case 'Text length':
      validator = V.createTextLengthValidator(
        Number(data.operator ?? 0),
        data.source ?? data.formula1 ?? 0,
        data.formula2 ?? 0,
      );
      break;
    case 'Custom':
      validator = V.createFormulaValidator(String(data.source ?? ''));
      break;
    /* TASK 149 (ex/dv-error error-toggle/style-Warning/style-Information, ex/dv-message-input-toggle,
     * official): with Allow = Any value the trial still commits a bare validator when an Error Alert /
     * Input Message / Highlight option was changed (probed: a toggle-off writes showErrorMessage:false);
     * an untouched Any-value OK removes the validation (TASK 146 probe). */
    default:
      if (
        data.showErrorMessage === false ||
        data.showInputMessage === false ||
        Number(data.errorStyle ?? 0) !== 0 ||
        Number(data.highlightType ?? 0) !== 0 ||
        !!(
          data.errorTitle ||
          data.errorMessage ||
          data.inputTitle ||
          data.inputMessage
        )
      )
        validator = new V.DefaultDataValidator();
      break;
  }
  validator?.ignoreBlank?.(data.ignoreBlank === true);
  validator?.inCellDropdown?.(data.inCellDropdown !== false);
  validator?.showErrorMessage?.(data.showErrorMessage !== false);
  validator?.errorTitle?.(String(data.errorTitle ?? ''));
  validator?.errorMessage?.(String(data.errorMessage ?? ''));
  validator?.errorStyle?.(Number(data.errorStyle ?? 0));
  validator?.showInputMessage?.(data.showInputMessage !== false);
  validator?.inputTitle?.(String(data.inputTitle ?? ''));
  validator?.inputMessage?.(String(data.inputMessage ?? ''));
  if (
    data.highlightType !== undefined ||
    data.highlightColor !== undefined ||
    data.highlightPosition !== undefined ||
    data.highlightImage
  ) {
    const highlightType = Number(data.highlightType ?? 0);
    const style: GC.Spread.Sheets.DataValidation.IHighLightStyle = {
      type: highlightType,
      color: String(data.highlightColor ?? 'red'),
    };
    /* TASK 149 (ex/dv-highlight hl-dogear/hl-icon-ok, official): the dog-ear highlight stores a
     * `position` (trial default 0), the icon highlight stores position (default 4) AND image. */
    if (highlightType === 1)
      style.position = Number(data.highlightPosition ?? 0);
    if (highlightType === 2) {
      style.position = Number(data.highlightPosition ?? 4);
      style.image = String(data.highlightImage ?? '');
    }
    validator?.highlightStyle?.(style);
  }
  const { row, col, rowCount, colCount } = selectionBounds(sheet);
  /* TASK 146 battery (validation/dataValidation, official probe): the trial installs the validator as
   * ONE range assignment over the selection — the JSON then carries a single merged range
   * (`"ranges": "B2:C5"`, `ranges:[{row:1,col:1,rowCount:4,colCount:2}]`), not one entry per cell. */
  // Null removes the validation at runtime; the contract requires a DataValidator.
  sheet.setDataValidator(
    row,
    col,
    rowCount,
    colCount,
    validator as DataValidator,
  );
}

export function applyCircleInvalid(d: Designer): void {
  const sheet = activeSheet(d);
  const { row, col, rowCount, colCount } = selectionBounds(sheet);
  let touched = false;
  for (let r = row; r < row + rowCount; r++) {
    for (let c = col; c < col + colCount; c++) {
      const validator = sheet.getDataValidator(r, c);
      if (!validator) continue;
      validator.highlightStyle({ type: 0, color: 'red' });
      sheet.setDataValidator(r, c, validator);
      touched = true;
    }
  }
  if (touched) d.getWorkbook().options.highlightInvalidData = true;
}
export function applyClearCircles(d: Designer): void {
  d.getWorkbook().options.highlightInvalidData = false;
}
