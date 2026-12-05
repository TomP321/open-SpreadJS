import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { activeSheet, selectionBounds } from '../commands/base.ts';
import { cfEnums, ruleStyle } from './rule-access.ts';
import { conditionFormatsOf } from '../core-internals.ts';
import { deleteConditionalRule } from './manager-actions.ts';
import { applyScaleRule } from './apply-scale-rule.ts';

/** Adds the rule the dialog describes to the selection, through the public API. */
export function applyConditionalRule(
  designer: Designer,
  data: DialogData,
  editing?: number,
): void {
  const sheet = activeSheet(designer);
  const bounds = selectionBounds(sheet);
  const sheets = designer.gc.Spread.Sheets;
  const enums = cfEnums(designer);
  const RangeCtor = sheets.Range;
  const ranges = [
    new RangeCtor(
      Math.max(0, bounds.row),
      Math.max(0, bounds.col),
      Math.max(1, bounds.rowCount),
      Math.max(1, bounds.colCount),
    ),
  ];
  const formats = conditionFormatsOf(sheet);
  // Custom style is a record from the Format Cells draft.
  const style = ruleStyle(
    designer,
    (data.style ?? undefined) as Record<string, unknown> | undefined,
  );
  const num = (key: string, fallback: number): number =>
    Number(data[key] ?? fallback);
  const value = (text: unknown): unknown => {
    const raw = String(text ?? '').trim();
    if (!raw) return undefined;
    const asNumber = Number(raw);
    return Number.isFinite(asNumber) ? asNumber : raw;
  };
  if (editing !== undefined) deleteConditionalRule(designer, editing, false);
  const type = num('type', 0);
  /* TASK 149 (ex/cf-new-scale min-number/max-formula/3color/databar/icons-ok, official): the trial
   * stores typed scale values as STRINGS ("10", "=MAX(B2:B5)") and its dialog installs the classic
   * red/yellow/green defaults (#F00/#FF0/#080) plus the Data Bar option set below (all read back
   * from the trial's toJSON). The midpoint defaults to Percentile(4) with value "50". */
  const scaleValue = (text: unknown): unknown => {
    const raw = String(text ?? '').trim();
    return raw || undefined;
  };
  switch (type) {
    case 0: {
      applyScaleRule(designer, data, formats, style, ranges, num, scaleValue);
      break;
    }
    case 1: {
      const operator = num('operator', 6);
      const between = operator === 6 || operator === 7; // ComparisonOperators.between / notBetween
      /* TASK 146 battery (cf/highlightCellsRulesGreaterThan, official probe): the trial's dialogs hand
       * the cell-value bounds to the core as FORMULA strings — `addCellValueRule(gt, "=100")` — so the
       * rule answers `value1()==="=100"`, `formula()==="100"` and the JSON carries both keys.
       * TASK 146 probe (probe-cf-new, official New Formatting Rule OK): for between/notBetween the
       * trial passes an EMPTY second bound as `""` (JSON `"value2":""`, no `formula` key). */
      /* TASK 149 (ex/cf-greater-val-empty-ok, official): an empty Value is committed as the empty
       * string (`value1:""`, no `formula` key) — the trial does not omit it. */
      const formulaValue = (text: unknown): unknown => {
        const raw = String(text ?? '').trim();
        if (!raw) return '';
        return raw.startsWith('=') ? raw : `=${raw}`;
      };
      if (between) {
        // The core rule carries an internal flag for the dialog's empty operand form.
        const rule = formats.addCellValueRule?.(
          operator,
          formulaValue(data.value1),
          String(data.value2 ?? ''),
          style,
          ranges,
        ) as { dialogEmptyOperand?: boolean } | undefined;
        /* TASK 149b (official probe both paths): the API quotes an empty operand (`value1:"=\"\""`),
         * the trial's DIALOG commits it as the bare `""` (also the empty SECOND bound, TASK 146
         * probe) — mark the rule for the dialog form. */
        if (
          rule &&
          (!String(data.value1 ?? '').trim() ||
            !String(data.value2 ?? '').trim())
        )
          rule.dialogEmptyOperand = true;
      } else {
        // The core rule carries an internal flag for the dialog's empty operand form.
        const rule = formats.addCellValueRule?.(
          operator,
          formulaValue(data.value1),
          undefined,
          style,
          ranges,
        ) as { dialogEmptyOperand?: boolean } | undefined;
        if (rule && !String(data.value1 ?? '').trim())
          rule.dialogEmptyOperand = true;
      }
      break;
    }
    case 2: {
      // Runtime enum members are read from the dynamic namespace view.
      const direction = Number(
        (enums.Top10RuleDirection as Record<string, unknown> | undefined)
          ?.top ?? 0,
      );
      const rankType = Number(
        (enums.RuleDirection as Record<string, unknown> | undefined)?.top ?? 0,
      );
      void direction;
      void rankType;
      formats.addTop10Rule?.(
        data.isTop === false ? 1 : 0,
        Number(value(data.rank) ?? 10),
        style,
        ranges,
        !!data.isPercent,
      );
      break;
    }
    case 3: {
      // public AverageConditionType: aboveAverage 0 / belowAverage 1 (trial's default: above)
      formats.addAverageRule?.(data.average === 'below' ? 1 : 0, style, ranges);
      break;
    }
    case 4: {
      if (data.uniqueOrDuplicate === 'unique')
        formats.addUniqueRule?.(style, ranges);
      else formats.addDuplicateRule?.(style, ranges);
      break;
    }
    case 5: {
      formats.addFormulaRule?.(
        String(data.formula ?? 'TRUE') || 'TRUE',
        style,
        ranges,
      );
      break;
    }
    case 6: {
      const state = num('state', 1);
      if (data.stateScope === 'column')
        formats.addColumnStateRule?.(state, style, ranges);
      else formats.addRowStateRule?.(state, style, ranges);
      break;
    }
  }
  designer.invalidate();
}
