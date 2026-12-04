/* TASK 109 — the quick dialogs behind the Conditional Format gallery items.
 *
 * The trial does NOT reuse the "New Formatting Rule" dialog for these menu items:
 * each one opens its own small modal (measured black-box on the running v19 trial:
 * 460x159 for "Greater Than", 681x159 for "Between", 419x156 for "A Date
 * Occurring", 442x156 for "Top 10 Items", …). The dialog is one question line,
 * the value editor(s), a small live preview of the chosen format, the "with"
 * combo of preset styles and OK/Cancel; the rule only appears when OK is clicked.
 * Only the trial's wording and geometry are reproduced — the markup, CSS and the
 * preset preview are our own. */
import React, { type FC } from 'react';
import { Flex, Input, Space, Typography, theme, type GlobalToken } from 'antd';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import { RangePickerTrigger } from './RangePickerTrigger.tsx';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { DialogCombo } from './DialogCombo.tsx';
import { T } from './t.ts';

/** One entry of the quick dialogs' "with" combo. The names are the trial's; the
 *  colours/borders are what the trial writes into the rule it produces. */
export interface QuickStylePreset { key: string; label: string; style?: Record<string, unknown> }

const thinRedLine = { style: 1, color: '#8B0000' };
export const CF_QUICK_STYLES: QuickStylePreset[] = [
  { key: 'lightRedFillDarkRedText', label: 'Light Red Fill with Dark Red Text', style: { backColor: '#FFB6C1', foreColor: '#8B0000' } },
  { key: 'yellowFillDarkYellowText', label: 'Yellow Fill with Dark Yellow Text', style: { backColor: '#F0E68C', foreColor: '#BDB76B' } },
  { key: 'greenFillDarkGreenText', label: 'Green Fill with Dark Green Text', style: { backColor: '#90EE90', foreColor: '#006400' } },
  { key: 'lightRedFill', label: 'Light Red Fill', style: { backColor: '#FFB6C1' } },
  { key: 'redText', label: 'Red Text', style: { foreColor: '#8B0000' } },
  { key: 'redBorder', label: 'Red Border', style: { borderLeft: { ...thinRedLine }, borderTop: { ...thinRedLine }, borderRight: { ...thinRedLine }, borderBottom: { ...thinRedLine } } },
  { key: 'customFormat', label: 'Custom Format...' },
];
/** Index of the "Custom Format..." entry (it opens the Format Cells dialog). */
export const CF_QUICK_CUSTOM_INDEX = CF_QUICK_STYLES.length - 1;

/** The quick rule one menu item describes. */
export type QuickRuleKind = 'greaterThan' | 'lessThan' | 'between' | 'equalTo' | 'textContains'
  | 'dateOccurring' | 'duplicate' | 'top10' | 'top10Percent' | 'bottom10' | 'bottom10Percent' | 'aboveAverage' | 'belowAverage';

/** The "A Date Occurring" combo: the trial's display order with the public
 *  `DateOccurringType` value each entry writes (Yesterday is type 1). */
export const CF_DATE_OCCURRING_OPTIONS: { key: string; label: string; type: number }[] = [
  { key: 'yesterday', label: 'Yesterday', type: 1 }, { key: 'today', label: 'Today', type: 0 },
  { key: 'tomorrow', label: 'Tomorrow', type: 2 }, { key: 'last7Days', label: 'In the last 7 days', type: 3 },
  { key: 'lastWeek', label: 'Last week', type: 8 }, { key: 'thisWeek', label: 'This week', type: 7 },
  { key: 'nextWeek', label: 'Next week', type: 9 }, { key: 'lastMonth', label: 'Last month', type: 5 },
  { key: 'thisMonth', label: 'This month', type: 4 }, { key: 'nextMonth', label: 'Next month', type: 6 },
];

interface QuickSpec {
  titleKey: string; title: string;
  promptKey: string; prompt: string;
  /** What the trial puts between the question line and the "with" combo. */
  editor: 'value' | 'twoValues' | 'text' | 'date' | 'duplicate' | 'rank' | 'average';
}

export const CF_QUICK_SPECS: Record<QuickRuleKind, QuickSpec> = {
  greaterThan: { titleKey: 'greaterThanDialog', title: 'Greater Than', promptKey: 'greaterThanPrompt', prompt: 'Format cells that are GREATER THAN:', editor: 'value' },
  lessThan: { titleKey: 'lessThanDialog', title: 'Less Than', promptKey: 'lessThanPrompt', prompt: 'Format cells that are LESS THAN:', editor: 'value' },
  between: { titleKey: 'betweenDialog', title: 'Between', promptKey: 'betweenPrompt', prompt: 'Format cells that are BETWEEN:', editor: 'twoValues' },
  equalTo: { titleKey: 'equalToDialog', title: 'Equal To', promptKey: 'equalToPrompt', prompt: 'Format cells that are EQUAL TO:', editor: 'value' },
  textContains: { titleKey: 'textThatContains', title: 'Text That Contains', promptKey: 'textContainsPrompt', prompt: 'Format cells that contain the text:', editor: 'text' },
  dateOccurring: { titleKey: 'aDateOccurring', title: 'A Date Occurring', promptKey: 'dateOccurringPrompt', prompt: 'Format cells that contain a date occurring:', editor: 'date' },
  duplicate: { titleKey: 'duplicateValuesDialog', title: 'Duplicate Values', promptKey: 'duplicateContainsPrompt', prompt: 'Format cells that contain:', editor: 'duplicate' },
  top10: { titleKey: 'top10ItemsDialog', title: 'Top 10 Items', promptKey: 'rankTopPrompt', prompt: 'Format cells that rank in the TOP:', editor: 'rank' },
  top10Percent: { titleKey: 'top10PercentDialog', title: 'Top 10%', promptKey: 'rankTopPrompt', prompt: 'Format cells that rank in the TOP:', editor: 'rank' },
  bottom10: { titleKey: 'bottom10ItemsDialog', title: 'Bottom 10 Items', promptKey: 'rankBottomPrompt', prompt: 'Format cells that rank in the BOTTOM:', editor: 'rank' },
  bottom10Percent: { titleKey: 'bottom10PercentDialog', title: 'Bottom 10%', promptKey: 'rankBottomPrompt', prompt: 'Format cells that rank in the BOTTOM:', editor: 'rank' },
  aboveAverage: { titleKey: 'aboveAverageDialog', title: 'Above Average', promptKey: 'aboveAveragePrompt', prompt: 'Format cells that are ABOVE AVERAGE:', editor: 'average' },
  belowAverage: { titleKey: 'belowAverageDialog', title: 'Below Average', promptKey: 'belowAveragePrompt', prompt: 'Format cells that are BELOW AVERAGE:', editor: 'average' },
};

/** The command name -> quick kind table (the ribbon items of the two rule groups). */
export function quickRuleKind(commandName: string): QuickRuleKind | undefined {
  const map: Record<string, QuickRuleKind> = {
    highlightCellsRulesGreaterThan: 'greaterThan', highlightCellsRulesLessThan: 'lessThan',
    highlightCellsRulesBetween: 'between', highlightCellsRulesEqualTo: 'equalTo',
    highlightCellsRulesContains: 'textContains', highlightCellsRulesDateOccurring: 'dateOccurring',
    highlightCellsRulesDuplicateValues: 'duplicate',
    topBottomRulesTop10: 'top10', topBottomRulesTop10Percent: 'top10Percent',
    topBottomRulesBottom10: 'bottom10', topBottomRulesBottom10Percent: 'bottom10Percent',
    topBottomRulesAboveAverage: 'aboveAverage', topBottomRulesBelowAverage: 'belowAverage',
  };
  return map[commandName];
}

/** The default draft of one quick dialog (the trial's initial field values). */
export function quickRuleData(kind: QuickRuleKind): Record<string, unknown> {
  const spec = CF_QUICK_SPECS[kind];
  return {
    kind, preset: 0, dialogTitle: T(spec.titleKey, spec.title),
    value1: '0', value2: '0', rank: '10', dateType: 1, duplicateMode: 'duplicate',
  };
}

interface Props { designer: Designer; data: Record<string, unknown>; update: (path: string | undefined, value: unknown) => void }

interface LProps { children: React.ReactNode; className?: string }

const L: FC<LProps> = (props) =>
  <span className={props.className ?? 'gc-dialog-label'}>{props.children}</span>;

/** The live preview of the preset the "with" combo selects: our own 20 px square that
 *  paints the rule's fill, text colour and border (no bitmap, drawn from the style). */
function quickPreviewCss(style: Record<string, unknown> | undefined, token: GlobalToken): React.CSSProperties {
  const border = (style?.borderLeft ?? style?.borderTop) as { color?: string; style?: number } | undefined;
  const css: React.CSSProperties = {
    background: (style?.backColor as string | undefined) ?? token.colorBgContainer,
    color: (style?.foreColor as string | undefined) ?? token.colorText,
    border: `1px solid ${border && Number(border.style) && border.color ? border.color : token.colorBorder}`,
  };
  if (border && Number(border.style)) css.boxShadow = `inset 0 0 0 1px ${border.color ?? token.colorBorder}`;
  return css;
}

interface SelProps { value: unknown; options: { text: string; value: unknown }[]; onChange: (value: unknown) => void; ariaLabel: string }

const Sel: FC<SelProps> = (props) =>
  <DialogCombo className="gc-cf-quick-select" ariaLabel={props.ariaLabel} value={props.value} options={props.options} onChange={props.onChange} />;

/** Body of a Conditional Format quick-rule dialog. */
export const CfQuickRuleBody: FC<Props> = ({ designer, data, update }) => {
  const { token } = theme.useToken();
  const surface = useDialogSurfaceStyle();
  const kind = String(data.kind ?? 'greaterThan') as QuickRuleKind;
  const spec = CF_QUICK_SPECS[kind] ?? CF_QUICK_SPECS.greaterThan;
  const preset = Math.max(0, Math.min(CF_QUICK_STYLES.length - 1, Number(data.preset ?? 0)));
  const style = (data.style ?? CF_QUICK_STYLES[preset].style) as Record<string, unknown> | undefined;
  const percent = kind === 'top10Percent' || kind === 'bottom10Percent';
  const field = (name: string): string => String(data[name] ?? '');
  /* TASK 146 (cf/highlightCellsRulesGreaterThan): the trial's value editor is a range-select
   * (input + a small dropdown button carrying the same accessible name).
   * TASK 149 (it enum, cf-greater control "input|Greater Than"): the accessible name follows the
   * dialog caption, which is a resource — `?lang=it` must translate it with the title. */
  const caption = T(spec.titleKey, spec.title);
  const valueInput = (name: string, label: string): React.ReactElement =>
    <Space.Compact className="gc-cf-quick-value-wrap">
      <Input size="small" className="gc-cf-quick-value" aria-label={label} value={field(name)} onChange={(event) => update(name, event.target.value)} />
      <RangePickerTrigger aria-label={label} tabIndex={-1} data-dialog-default-enter />
    </Space.Compact>;
  return (
    <Flex vertical gap="small" className={`gc-cf-quick gc-cf-quick-${kind}`} style={surface}>
      <Typography.Text strong className="gc-cf-quick-prompt">{T(spec.promptKey, spec.prompt)}</Typography.Text>
      <Flex align="center" wrap gap="small" className="gc-cf-quick-line">
        {(spec.editor === 'value' || spec.editor === 'text') && valueInput('value1', caption)}
        {spec.editor === 'twoValues' && <>
          {/* TASK 149 (ex/cf-between pair, official DOM probe): the trial names BOTH value inputs
           *  with the dialog caption ("Between"); the second one is only separated by the "and" text. */}
          {valueInput('value1', caption)}
          <L className="gc-cf-quick-and">{T('and2', 'and')}</L>
          {valueInput('value2', caption)}
        </>}
        {spec.editor === 'rank' && <>
          <Input size="small" type="number" min={1} className="gc-cf-quick-rank" aria-label={caption} value={field('rank') || '10'} onChange={(event) => update('rank', event.target.value)} />
          {percent && <L className="gc-cf-quick-percent">%</L>}
        </>}
        {spec.editor === 'date' && (
          <Sel ariaLabel={T('dateOccurring2', 'date occurring')} value={String(Number(data.dateType ?? 1))}
            options={CF_DATE_OCCURRING_OPTIONS.map((item) => ({ text: T(item.key, item.label), value: String(item.type) }))}
            onChange={(next) => update('dateType', Number(next))} />
        )}
        {spec.editor === 'duplicate' && (
          <Sel ariaLabel={T('duplicateOrUnique', 'duplicate or unique')} value={String(data.duplicateMode ?? 'duplicate')}
            options={[{ text: T('duplicateWord', 'duplicate'), value: 'duplicate' }, { text: T('uniqueWord', 'unique'), value: 'unique' }]}
            onChange={(next) => update('duplicateMode', String(next))} />
        )}
        {spec.editor === 'average' && <L className="gc-cf-quick-range">{T('forTheSelectedRange', 'for the selected range')}</L>}
        {spec.editor !== 'average' && <span className="gc-cf-quick-preview" style={quickPreviewCss(style, token)} aria-hidden="true" />}
        <L className="gc-cf-quick-with">{T('withWord', 'with')}</L>
        {/* TASK 149 (enum/cf-greater, official): the trial's format-style combo carries NO accessible
         * name (the word "with" is plain prompt text next to it); our combo was naming itself "with". */}
        <Sel ariaLabel="" value={String(preset)}
          options={CF_QUICK_STYLES.map((item, index) => ({ text: T(item.key, item.label), value: String(index) }))}
          onChange={(next) => {
            const index = Number(next);
            /* "Custom Format..." is not a preset: it stacks the Format Cells dialog on
             * top of this draft, like the trial does. */
            if (index === CF_QUICK_CUSTOM_INDEX) { designer.pickConditionalQuickRuleStyle(); return; }
            update('preset', index);
          }} />
      </Flex>
    </Flex>
  );
};
