import { adjustDecimals, setNumberFormat } from '../style-actions.ts';
import { unhandledAction } from './action-handler.ts';
import type { BuiltinAction } from './action-handler.ts';

export const applyNumberFormatCommands: BuiltinAction = (
  d,
  name,
  args,
  _sheet,
  value,
) => {
  switch (name) {
    // Trial (TASK 75): the Number Format combo is applied by the ribbon with a property
    // name; a bare `execute(designer, undefined, value)` does nothing there.
    case 'ribbonNumberFormat':
      if (args.propertyName === undefined) return;
      setNumberFormat(d, String(value ?? 'General'));
      return;
    /* Trial (TASK 75): the Focus Cell colour is applied by the ribbon menu (property name
     * set); a bare execute leaves the workbook alone. */
    case 'focusCellColor':
    case 'focusCellColorPicker':
      if (args.propertyName === undefined && args.value === undefined) return;
      d.applyFocusCellColor(String(value ?? '#00b050'));
      return;
    case 'formatGeneral':
      setNumberFormat(d, 'General');
      return;
    case 'numberFormat':
      setNumberFormat(d, '0.00');
      return;
    /* Trial formats (TASK 75 probe): currency/accounting/long date/time carry the
     * `[$$-409]` / `[$-409]` locale tokens and the accounting separators. */
    case 'currencyFormat':
      setNumberFormat(d, '[$$-409]#,##0.00');
      return;
    case 'accountingFormat':
      setNumberFormat(
        d,
        '_([$$-409]* #,##0.00_);_([$$-409]* (#,##0.00);_([$$-409]* "-"??_);_(@_)',
      );
      return;
    case 'shortDateFormat':
      setNumberFormat(d, 'm/d/yyyy');
      return;
    case 'longDateformat':
      setNumberFormat(d, '[$-409]dddd, mmmm dd, yyyy');
      return;
    case 'timeFormat':
      setNumberFormat(d, '[$-409]h:mm:ss AM/PM');
      return;
    case 'percentageFormat':
      setNumberFormat(d, '0.00%');
      return;
    case 'fractionFormat':
      setNumberFormat(d, '# ?/?');
      return;
    case 'scientificFormat':
      setNumberFormat(d, '0.00E+00');
      return;
    case 'textFormat':
      setNumberFormat(d, '@');
      return;
    /* Trial (TASK 75 sweep): the quick "%" button uses `0%` (no decimals), unlike the
     * Number group's `percentageFormat` which uses `0.00%`. */
    case 'formatPercentage':
      setNumberFormat(d, '0%');
      return;
    case 'formatComma':
      setNumberFormat(d, '_(* #,##0.00_);_(* (#,##0.00);_(* "-"??_);_(@_)');
      return;
    /* TASK 144 (battery increaseDecimal, run r8): with the gallery payload `{}` the trial does NOT
     * touch the cells for INCREASE — the decimals step needs a usable numeric payload; the real
     * ribbon/menu paths (no value) keep the TASK 75 behaviour.
     * TASK 144 (battery decreaseDecimal, run r8): DECREASE is different — the official writes the
     * empty format to the WHOLE selection even with this payload (`decreaseDecimal:wb.sheets.Data.
     * data.dataTable.<r>.<c>.style = {fontForColumnWidth:null,formatter:"",name:null}`), so the
     * guard covers only the increase case (the r7 data that suggested otherwise was HMR-polluted). */
    case 'increaseDecimal':
      if (typeof value === 'object' && value !== null) return;
      adjustDecimals(d, 1);
      return;
    case 'decreaseDecimal':
      adjustDecimals(d, -1);
      return;
    default:
      return unhandledAction;
  }
};
