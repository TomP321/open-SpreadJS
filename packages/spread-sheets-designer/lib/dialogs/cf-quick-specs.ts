import { T } from './t.ts';

/** One entry of the quick dialogs' "with" combo. The names are the trial's; the
 *  colours/borders are what the trial writes into the rule it produces. */
export interface QuickStylePreset {
  key: string;
  label: string;
  style?: Record<string, unknown>;
}

const thinRedLine = { style: 1, color: '#8B0000' };
export const CF_QUICK_STYLES: QuickStylePreset[] = [
  {
    key: 'lightRedFillDarkRedText',
    label: 'Light Red Fill with Dark Red Text',
    style: { backColor: '#FFB6C1', foreColor: '#8B0000' },
  },
  {
    key: 'yellowFillDarkYellowText',
    label: 'Yellow Fill with Dark Yellow Text',
    style: { backColor: '#F0E68C', foreColor: '#BDB76B' },
  },
  {
    key: 'greenFillDarkGreenText',
    label: 'Green Fill with Dark Green Text',
    style: { backColor: '#90EE90', foreColor: '#006400' },
  },
  {
    key: 'lightRedFill',
    label: 'Light Red Fill',
    style: { backColor: '#FFB6C1' },
  },
  { key: 'redText', label: 'Red Text', style: { foreColor: '#8B0000' } },
  {
    key: 'redBorder',
    label: 'Red Border',
    style: {
      borderLeft: { ...thinRedLine },
      borderTop: { ...thinRedLine },
      borderRight: { ...thinRedLine },
      borderBottom: { ...thinRedLine },
    },
  },
  { key: 'customFormat', label: 'Custom Format...' },
];
/** Index of the "Custom Format..." entry (it opens the Format Cells dialog). */
export const CF_QUICK_CUSTOM_INDEX = CF_QUICK_STYLES.length - 1;

/** The quick rule one menu item describes. */
export type QuickRuleKind =
  | 'greaterThan'
  | 'lessThan'
  | 'between'
  | 'equalTo'
  | 'textContains'
  | 'dateOccurring'
  | 'duplicate'
  | 'top10'
  | 'top10Percent'
  | 'bottom10'
  | 'bottom10Percent'
  | 'aboveAverage'
  | 'belowAverage';

/** The "A Date Occurring" combo: the trial's display order with the public
 *  `DateOccurringType` value each entry writes (Yesterday is type 1). */
export const CF_DATE_OCCURRING_OPTIONS: {
  key: string;
  label: string;
  type: number;
}[] = [
  { key: 'yesterday', label: 'Yesterday', type: 1 },
  { key: 'today', label: 'Today', type: 0 },
  { key: 'tomorrow', label: 'Tomorrow', type: 2 },
  { key: 'last7Days', label: 'In the last 7 days', type: 3 },
  { key: 'lastWeek', label: 'Last week', type: 8 },
  { key: 'thisWeek', label: 'This week', type: 7 },
  { key: 'nextWeek', label: 'Next week', type: 9 },
  { key: 'lastMonth', label: 'Last month', type: 5 },
  { key: 'thisMonth', label: 'This month', type: 4 },
  { key: 'nextMonth', label: 'Next month', type: 6 },
];

interface QuickSpec {
  titleKey: string;
  title: string;
  promptKey: string;
  prompt: string;
  /** What the trial puts between the question line and the "with" combo. */
  editor:
    'value' | 'twoValues' | 'text' | 'date' | 'duplicate' | 'rank' | 'average';
}

export const CF_QUICK_SPECS: Record<QuickRuleKind, QuickSpec> = {
  greaterThan: {
    titleKey: 'greaterThanDialog',
    title: 'Greater Than',
    promptKey: 'greaterThanPrompt',
    prompt: 'Format cells that are GREATER THAN:',
    editor: 'value',
  },
  lessThan: {
    titleKey: 'lessThanDialog',
    title: 'Less Than',
    promptKey: 'lessThanPrompt',
    prompt: 'Format cells that are LESS THAN:',
    editor: 'value',
  },
  between: {
    titleKey: 'betweenDialog',
    title: 'Between',
    promptKey: 'betweenPrompt',
    prompt: 'Format cells that are BETWEEN:',
    editor: 'twoValues',
  },
  equalTo: {
    titleKey: 'equalToDialog',
    title: 'Equal To',
    promptKey: 'equalToPrompt',
    prompt: 'Format cells that are EQUAL TO:',
    editor: 'value',
  },
  textContains: {
    titleKey: 'textThatContains',
    title: 'Text That Contains',
    promptKey: 'textContainsPrompt',
    prompt: 'Format cells that contain the text:',
    editor: 'text',
  },
  dateOccurring: {
    titleKey: 'aDateOccurring',
    title: 'A Date Occurring',
    promptKey: 'dateOccurringPrompt',
    prompt: 'Format cells that contain a date occurring:',
    editor: 'date',
  },
  duplicate: {
    titleKey: 'duplicateValuesDialog',
    title: 'Duplicate Values',
    promptKey: 'duplicateContainsPrompt',
    prompt: 'Format cells that contain:',
    editor: 'duplicate',
  },
  top10: {
    titleKey: 'top10ItemsDialog',
    title: 'Top 10 Items',
    promptKey: 'rankTopPrompt',
    prompt: 'Format cells that rank in the TOP:',
    editor: 'rank',
  },
  top10Percent: {
    titleKey: 'top10PercentDialog',
    title: 'Top 10%',
    promptKey: 'rankTopPrompt',
    prompt: 'Format cells that rank in the TOP:',
    editor: 'rank',
  },
  bottom10: {
    titleKey: 'bottom10ItemsDialog',
    title: 'Bottom 10 Items',
    promptKey: 'rankBottomPrompt',
    prompt: 'Format cells that rank in the BOTTOM:',
    editor: 'rank',
  },
  bottom10Percent: {
    titleKey: 'bottom10PercentDialog',
    title: 'Bottom 10%',
    promptKey: 'rankBottomPrompt',
    prompt: 'Format cells that rank in the BOTTOM:',
    editor: 'rank',
  },
  aboveAverage: {
    titleKey: 'aboveAverageDialog',
    title: 'Above Average',
    promptKey: 'aboveAveragePrompt',
    prompt: 'Format cells that are ABOVE AVERAGE:',
    editor: 'average',
  },
  belowAverage: {
    titleKey: 'belowAverageDialog',
    title: 'Below Average',
    promptKey: 'belowAveragePrompt',
    prompt: 'Format cells that are BELOW AVERAGE:',
    editor: 'average',
  },
};

/** The command name -> quick kind table (the ribbon items of the two rule groups). */
export function quickRuleKind(commandName: string): QuickRuleKind | undefined {
  const map: Record<string, QuickRuleKind> = {
    highlightCellsRulesGreaterThan: 'greaterThan',
    highlightCellsRulesLessThan: 'lessThan',
    highlightCellsRulesBetween: 'between',
    highlightCellsRulesEqualTo: 'equalTo',
    highlightCellsRulesContains: 'textContains',
    highlightCellsRulesDateOccurring: 'dateOccurring',
    highlightCellsRulesDuplicateValues: 'duplicate',
    topBottomRulesTop10: 'top10',
    topBottomRulesTop10Percent: 'top10Percent',
    topBottomRulesBottom10: 'bottom10',
    topBottomRulesBottom10Percent: 'bottom10Percent',
    topBottomRulesAboveAverage: 'aboveAverage',
    topBottomRulesBelowAverage: 'belowAverage',
  };
  return map[commandName];
}

/** The default draft of one quick dialog (the trial's initial field values). */
export function quickRuleData(kind: QuickRuleKind): Record<string, unknown> {
  const spec = CF_QUICK_SPECS[kind];
  return {
    kind,
    preset: 0,
    dialogTitle: T(spec.titleKey, spec.title),
    value1: '0',
    value2: '0',
    rank: '10',
    dateType: 1,
    duplicateMode: 'duplicate',
  };
}
