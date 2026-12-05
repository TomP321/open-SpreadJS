import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { ruleStyle, cfEnums } from './rule-access.ts';
import { conditionFormatsOf } from '../core-internals.ts';
import { activeSheet } from '../commands/base.ts';
import { quickRanges, quickOperators } from './quick-operators.ts';
import { CF_QUICK_STYLES } from '../dialogs/CfQuickRuleDialog.tsx';

/** Writes the rule one quick dialog describes, through the public `conditionalFormats` API. */
export function applyQuickConditionalRule(
  designer: Designer,
  data: DialogData,
): void {
  const record = data;
  const kind = String(record.kind ?? 'greaterThan');
  const formats = conditionFormatsOf(activeSheet(designer));
  const ranges = quickRanges(designer);
  const ops = quickOperators(designer);
  const presetIndex = Math.max(
    0,
    Math.min(CF_QUICK_STYLES.length - 1, Number(record.preset ?? 0)),
  );
  /* A "Custom Format..." pick stays in `style` and wins over the preset list. */
  // Custom style comes from the format dialog's open draft.
  const style = ruleStyle(
    designer,
    (record.style as Record<string, unknown> | undefined) ??
      CF_QUICK_STYLES[presetIndex].style,
  );
  const numberOrText = (raw: unknown): unknown => {
    const text = String(raw ?? '').trim();
    const asNumber = Number(text);
    return text !== '' && Number.isFinite(asNumber) ? asNumber : text;
  };
  /* TASK 146 battery (cf/highlightCellsRulesGreaterThan/ok, official probe): the trial's quick dialog
   * hands numeric bounds to the core as formula strings, so the rule serialises
   * `value1:"=100"` plus `formula:"100"`. */
  const formulaOrText = (raw: unknown): unknown => {
    const value = numberOrText(raw);
    return typeof value === 'number' ? `=${value}` : value;
  };
  // The dynamic enum table holds the runtime direction members.
  const top10 = Number(
    (
      cfEnums(designer).Top10RuleDirection as
        Record<string, unknown> | undefined
    )?.bottom ?? 1,
  );
  const isPercent = kind === 'top10Percent' || kind === 'bottom10Percent';
  /* TASK 149b (official probe cf-greater/val-empty, both quick dialogs): an EMPTY value box commits
   * the bare `""` operand (no `formula`) — unlike the API `addCellValueRule(gt, "", …)` form. */
  const markEmpty = (rule: unknown): unknown => {
    // The core rule's dialogEmptyOperand flag is not declared by the public API.
    if (rule && !String(record.value1 ?? '').trim())
      (rule as { dialogEmptyOperand?: boolean }).dialogEmptyOperand = true;
    return rule;
  };
  switch (kind) {
    case 'greaterThan':
      markEmpty(
        formats.addCellValueRule?.(
          ops.greaterThan,
          formulaOrText(record.value1),
          undefined,
          style,
          ranges,
        ),
      );
      break;
    case 'lessThan':
      markEmpty(
        formats.addCellValueRule?.(
          ops.lessThan,
          formulaOrText(record.value1),
          undefined,
          style,
          ranges,
        ),
      );
      break;
    case 'between': {
      // The core rule carries an internal flag for the dialog's empty operand form.
      const rule = formats.addCellValueRule?.(
        ops.between,
        formulaOrText(record.value1),
        formulaOrText(record.value2),
        style,
        ranges,
      ) as { dialogEmptyOperand?: boolean } | undefined;
      if (
        rule &&
        (!String(record.value1 ?? '').trim() ||
          !String(record.value2 ?? '').trim())
      )
        rule.dialogEmptyOperand = true;
      break;
    }
    case 'equalTo':
      markEmpty(
        formats.addCellValueRule?.(
          ops.equalsTo,
          formulaOrText(record.value1),
          undefined,
          style,
          ranges,
        ),
      );
      break;
    case 'textContains':
      formats.addSpecificTextRule?.(
        ops.contains,
        String(record.value1 ?? ''),
        style,
        ranges,
      );
      break;
    case 'dateOccurring':
      formats.addDateOccurringRule?.(
        Number(record.dateType ?? 1),
        style,
        ranges,
      );
      break;
    case 'duplicate':
      if (String(record.duplicateMode ?? 'duplicate') === 'unique')
        formats.addUniqueRule?.(style, ranges);
      else formats.addDuplicateRule?.(style, ranges);
      break;
    case 'top10':
    case 'top10Percent':
      formats.addTop10Rule?.(
        0,
        Number(numberOrText(record.rank) ?? 10),
        style,
        ranges,
        isPercent,
      );
      break;
    case 'bottom10':
    case 'bottom10Percent':
      formats.addTop10Rule?.(
        top10,
        Number(numberOrText(record.rank) ?? 10),
        style,
        ranges,
        isPercent,
      );
      break;
    case 'aboveAverage':
      formats.addAverageRule?.(0, style, ranges);
      break;
    case 'belowAverage':
      formats.addAverageRule?.(1, style, ranges);
      break;
    default:
      break;
  }
  designer.invalidate();
}
