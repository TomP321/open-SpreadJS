import { dialogErrorMessage } from './dialog-error.ts';
import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { recordView } from '../core-internals.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeSheet, topCell } from '../commands/actions.ts';
import { validationDefaults } from '../dialogs/extra-templates.ts';
import { messageText } from '../resolve.ts';

export function showDataValidation(d: Designer): void {
  const sheet = activeSheet(d),
    { row, col } = topCell(sheet);
  const validator = sheet.getDataValidator(row, col);
  const data: Record<string, unknown> = { ...validationDefaults };
  data.highlightColor = '#FF0000'; // TASK 146 battery (validation/dataValidation): the trial's dialog installs `#FF0000`, the raw API default stays `red`.
  if (validator) {
    const types = recordView(d.gc.Spread.Sheets.DataValidation.CriteriaType);
    const labels: Record<string, string> = {
      wholeNumber: 'Whole number',
      decimalValues: 'Decimal',
      list: 'List',
      date: 'Date',
      time: 'Time',
      textLength: 'Text length',
      custom: 'Custom',
    };
    data.validationType =
      Object.entries(labels).find(
        ([key]) => types[key] === validator.type(),
      )?.[1] ?? 'Any value';
    data.operator = validator.comparisonOperator();
    data.source = validator.value1(row, col) ?? '';
    data.formula2 = validator.value2(row, col) ?? '';
    // Every option key below is a contract getter on the validator; read them through this typed table.
    const optionGetters: Record<string, () => unknown> = {
      ignoreBlank: () => validator.ignoreBlank(),
      inCellDropdown: () => validator.inCellDropdown(),
      showErrorMessage: () => validator.showErrorMessage(),
      showInputMessage: () => validator.showInputMessage(),
      errorTitle: () => validator.errorTitle(),
      errorMessage: () => validator.errorMessage(),
      inputTitle: () => validator.inputTitle(),
      inputMessage: () => validator.inputMessage(),
      errorStyle: () => validator.errorStyle(),
    };
    for (const key of Object.keys(optionGetters))
      data[key] = optionGetters[key]();
    const highlight = validator.highlightStyle();
    if (highlight && typeof highlight === 'object') {
      data.highlightType = highlight.type ?? 0;
      data.highlightColor = highlight.color ?? 'red';
      data.highlightPosition = highlight.position ?? 4;
      data.highlightImage = highlight.image ?? '';
    }
  }
  d.showDialog(
    TemplateNames.DataValidationDialogTemplate ??
      'dataValidationDialogTemplate',
    data,
    (submitted) => {
      /* TASK 146 battery (validation/dataValidation): the trial's dialog passes numeric bounds through to the
       * validator (`expected: 1`, not `"1"`); a plain numeric string is coerced, formulas stay text.
       * TASK 149 (ex/dv-settings-textlen-between-official): Text length bounds stay STRINGS ("2"/"5"). */
      const coerceKind =
        String(submitted.validationType ?? '') !== 'Text length';
      const coerce = (value: unknown): unknown => {
        const text = String(value ?? '').trim();
        return coerceKind &&
          text !== '' &&
          !text.startsWith('=') &&
          isFinite(Number(text))
          ? Number(text)
          : value;
      };
      /* TASK 149 (ex/dv-settings-date-pair-ok, official): a typed date is stored as the trial's OADate
       * marker ("/OADate(46023)/" for 1/1/2026) — handing the core a Date serializes exactly that. */
      const asDate = (value: unknown): unknown => {
        const text = String(value ?? '').trim();
        if (!text || text.startsWith('=')) return value;
        const stamp = Date.parse(text);
        return Number.isNaN(stamp) ? value : new Date(stamp);
      };
      const temporal = String(submitted.validationType ?? '') === 'Date';
      const prepared: DialogData = {
        ...submitted,
        source: temporal
          ? asDate(coerce(submitted.source))
          : coerce(submitted.source),
        formula1: temporal
          ? asDate(coerce(submitted.formula1))
          : coerce(submitted.formula1),
        formula2: temporal
          ? asDate(coerce(submitted.formula2))
          : coerce(submitted.formula2),
      };
      d.runUndoable('applyDataValidation', { data: prepared });
    },
    (error) => {
      if (dialogErrorMessage(error) !== 'Cancelled')
        d.showMessageBox(
          String(error),
          messageText(d, 'dataValidation', 'Data Validation'),
          3,
        );
    },
    (submitted) => {
      /* TASK 146 battery (validation/dataValidation, official probe): with a two-value criteria
       * (`between`/`not between`) the trial refuses OK — message box "You must enter both a Maximum
       * and a Minimum." — and keeps the Data Validation dialog open. */
      const kind = String(submitted.validationType ?? 'Any value');
      const operator = Number(submitted.operator ?? 0);
      const twoValue =
        kind === 'Whole number' ||
        kind === 'Decimal' ||
        kind === 'Date' ||
        kind === 'Time' ||
        kind === 'Text length';
      const empty = (v: unknown) => String(v ?? '').trim() === '';
      /* TASK 149 (ex/dv-settings-allow-*-official): the trial validates every criteria on OK and
       * keeps the dialog open — per-kind messages ("You must enter a Source." for List,
       * "You must enter a Formula." for Custom, "You must enter both an End Date and a Start
       * Date." for a half-filled Date pair, the Maximum/Minimum pair message otherwise). */
      if (kind === 'List' && empty(submitted.source)) {
        d.showMessageBox(
          messageText(d, 'youMustEnterASource', 'You must enter a Source.'),
          'SpreadJS Designer',
          1,
        );
        return false;
      }
      if (kind === 'Custom' && empty(submitted.source)) {
        d.showMessageBox(
          messageText(d, 'youMustEnterAFormula', 'You must enter a Formula.'),
          'SpreadJS Designer',
          1,
        );
        return false;
      }
      if (
        twoValue &&
        (operator === 6 || operator === 7) &&
        (empty(submitted.source) || empty(submitted.formula2))
      ) {
        const pairMessage =
          kind === 'Date'
            ? messageText(
                d,
                'youMustEnterBothAnEndDateAndAStartDate',
                'You must enter both an End Date and a Start Date.',
              )
            : messageText(
                d,
                'youMustEnterBothAMaximumAndAMinimum',
                'You must enter both a Maximum and a Minimum.',
              );
        d.showMessageBox(pairMessage, 'SpreadJS Designer', 1);
        return false;
      }
      return true;
    },
  );
}
/** Data Validation ▸ Circle Invalid Data / Clear Validation Circles. */
export function showCircleInvalidData(d: Designer): void {
  d.runUndoable('circleInvalidData', {});
}
export function showClearInvalidCircles(d: Designer): void {
  d.runUndoable('clearInvalidCircles', {});
}
