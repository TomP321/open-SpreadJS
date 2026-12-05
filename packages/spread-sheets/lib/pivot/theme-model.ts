/** Raw per-slot data (also the toJSON shape). */
export interface PivotStyleJSON {
  backColor?: string;
  foreColor?: string;
  font?: string;
  fontFamily?: string;
  fontSize?: string;
  fontStyle?: string;
  fontWeight?: string;
  borderLeft?: { color?: string; style?: number };
  borderTop?: { color?: string; style?: number };
  borderRight?: { color?: string; style?: number };
  borderBottom?: { color?: string; style?: number };
  borderHorizontal?: { color?: string; style?: number };
  borderVertical?: { color?: string; style?: number };
}

export interface PivotThemeJSON {
  name?: string;
  [slot: string]: unknown;
}

// Preserve literal slot names for the typed accessor registry.
export const SLOT_NAMES = [
  'blankRowStyle',
  'columnSubheading1Style',
  'columnSubheading2Style',
  'columnSubheading3Style',
  'firstColumnStripeStyle',
  'firstColumnStyle',
  'firstHeaderCellStyle',
  'firstRowStripeStyle',
  'grandTotalColumnStyle',
  'grandTotalRowStyle',
  'headerRowStyle',
  'reportFilterLabelsStyle',
  'reportFilterValuesStyle',
  'rowSubheading1Style',
  'rowSubheading2Style',
  'rowSubheading3Style',
  'secondColumnStripeStyle',
  'secondRowStripeStyle',
  'subtotalColumn1Style',
  'subtotalColumn2Style',
  'subtotalColumn3Style',
  'subtotalRow1Style',
  'subtotalRow2Style',
  'subtotalRow3Style',
  'wholeTableStyle',
] as const;
// Preserve literal size names for the typed accessor registry.
export const SIZE_NAMES = [
  'firstColumnStripSize',
  'firstRowStripSize',
  'secondColumnStripSize',
  'secondRowStripSize',
] as const;
export type SlotName = (typeof SLOT_NAMES)[number];
export type SizeName = (typeof SIZE_NAMES)[number];
