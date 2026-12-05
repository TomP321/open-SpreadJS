import { T } from './t.ts';

/** The trial's "Select a Rule Type:" rows, in its order. */
export const CF_RULE_TYPES = [
  'Format all cells based on their values',
  'Format only cells that contain',
  'Format only top or bottom ranked values',
  'Format only values that are above or below average',
  'Format only unique or duplicate values',
  'Use a formula to determine which cells to format',
  'Use a state to determine which rows or columns to format',
];

/** What "Format all cells based on their values" can format with (the trial's combo). */
/* TASK 68: the trial's Format style list for "Format all cells based on their
 * values" (measured from the running v19 trial). */
export const CF_VALUE_FORMATS = [
  '2-Color Scale',
  '3-Color Scale',
  'Data Bar',
  'Icon Sets',
  'Sparkline',
];

/* The dialogs.* resource keys of the operator captions (uiKey cannot derive them:
 * 'equal to' -> `equalTo`, 'greater than or equal to' -> `greaterThanOrEqual`). */
export const OPERATOR_KEYS: Record<string, string> = {
  between: 'between',
  'not between': 'notBetween',
  'equal to': 'equalTo',
  'not equal to': 'notEqualTo',
  'greater than': 'greaterThan',
  'less than': 'lessThan',
  'greater than or equal to': 'greaterThanOrEqual',
  'less than or equal to': 'lessThanOrEqual',
};

/** The "cell value" comparison operators of the trial (its combo order). */
export const CF_OPERATORS: { label: string; value: number }[] = [
  { label: 'between', value: 6 },
  { label: 'not between', value: 7 },
  { label: 'equal to', value: 0 },
  { label: 'not equal to', value: 1 },
  { label: 'greater than', value: 2 },
  { label: 'greater than or equal to', value: 3 },
  { label: 'less than', value: 4 },
  { label: 'less than or equal to', value: 5 },
];

/** Scale/mini max value types, the trial's combo order (public `ScaleValueType`). */
/* TASK 149 (ex/cf-new-scale max-formula-ok, official battery): 'Formula' needs the explicit
 * `formula2` key — uiKey('Formula') resolves to `dialogs.formula` ("Formula:") and the option text
 * then no longer matches the trial's "Formula". */
export const CF_SCALE_TYPES: { label: string; key?: string; value: number }[] =
  [
    { label: 'Lowest Value', value: 1 },
    { label: 'Highest Value', value: 2 },
    { label: 'Number', value: 0 },
    { label: 'Percent', value: 3 },
    { label: 'Percentile', value: 4 },
    { label: T('formula2', 'Formula'), key: 'formula2', value: 6 },
  ];

/* TASK 149 (enum/cf-new combo "Type:" probe on the trial): the Type combo option list is
 * role-dependent — Minimum offers Lowest Value + the four value kinds, Maximum offers Highest
 * Value + the same four, Midpoint only the four value kinds; order: Lowest/Highest Value,
 * Number, Percent, Formula, Percentile. The trial's 3-color default midpoint type is Percentile. */
export const CF_SCALE_TYPE_OPTIONS: Record<'min' | 'mid' | 'max', number[]> = {
  min: [1, 0, 3, 6, 4],
  mid: [0, 3, 6, 4],
  max: [2, 0, 3, 6, 4],
};

/** TASK 146 (cf/conditionFormatNewRule): the colours offered by the scale Color combo
 *  (open set; the trial shows the same classic Excel palette family). */
/* TASK 149 (ex/cf-new-scale 3color/databar-ok, official toJSON): the trial's scale dialog defaults
 * are the classic pure colours — min #F00, mid #FF0, max #080. */
export const SCALE_COLORS = [
  '#f8696b',
  '#ffeb84',
  '#63be7b',
  '#9bc568',
  '#638ec6',
  '#fdba3d',
  '#ffffff',
  '#000000',
];
const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
/** A native `<input type=color>` only accepts 6-digit hex; expand trial tokens like `#F00`. */
export const hex6 = (value: string, fallback: string): string => {
  if (!HEX_COLOR.test(value)) return fallback;
  return value.length === 4
    ? `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`.toLowerCase()
    : value.toLowerCase();
};

/** Types the data bar Minimum / Maximum combos offer (reference order); `Automatic` is the core's auto-min / auto-max. */
export const CF_DATA_BAR_TYPES: Record<
  'min' | 'max',
  { label: string; key?: string; value: number }[]
> = {
  min: [
    { label: 'Automatic', key: 'automatic', value: 5 },
    { label: 'Lowest Value', value: 1 },
    { label: 'Number', value: 0 },
    { label: 'Percent', value: 3 },
    { label: 'Formula', key: 'formula2', value: 6 },
    { label: 'Percentile', value: 4 },
  ],
  max: [
    { label: 'Automatic', key: 'automatic', value: 7 },
    { label: 'Highest Value', value: 2 },
    { label: 'Number', value: 0 },
    { label: 'Percent', value: 3 },
    { label: 'Formula', key: 'formula2', value: 6 },
    { label: 'Percentile', value: 4 },
  ],
};

/** The `IconSetType` families the manager lists by name (public enum, first members). */
export const CF_ICON_SETS: { label: string; value: number }[] = [
  { label: '3 Arrows', value: 0 },
  { label: '3 Traffic Lights (Unrimmed)', value: 5 },
  { label: '3 Traffic Lights (Rimmed)', value: 6 },
  { label: '3 Signs', value: 7 },
  { label: '3 Symbols', value: 8 },
  { label: '4 Arrows', value: 9 },
  { label: '4 Ratings', value: 12 },
  { label: '5 Arrows', value: 17 },
  { label: '5 Ratings', value: 20 },
];
