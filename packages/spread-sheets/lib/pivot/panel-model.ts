import { GC } from '../generated/enums.ts';
import { PivotDataType, PivotTableFieldType } from './types.ts';
import { ltext } from '../localization.ts';

export const PanelSection = GC.Spread.Pivot.PivotPanelSection as unknown as {
  fields: number; area: number; viewList: number;
};
export const PanelLayout = GC.Spread.Pivot.PivotPanelLayoutType as unknown as { stack: number; flow: number };

export const ptext = (key: string, fallback: string, ...args: (string | number)[]): string => ltext(`pivotPanel.${key}`, fallback, ...args);
/** Built-in (English) panel captions; `text()` localises them per culture. */
const TEXT = {
  title: 'PivotTable Fields',
  choose: 'Choose fields to add to report',
  drag: 'Drag fields between areas below:',
  defer: 'Defer Layout Update',
  update: 'Update',
  views: 'Views',
  search: 'Search',
  noMatches: 'No matches',
};
export const panelText = (name: keyof typeof TEXT): string => ptext(name, TEXT[name]);
export const AREAS: { area: number; label: string; key: string }[] = [
  { area: PivotTableFieldType.filterField, label: 'Filters', key: 'Filters' },
  { area: PivotTableFieldType.columnField, label: 'Columns', key: 'Columns' },
  { area: PivotTableFieldType.rowField, label: 'Rows', key: 'Rows' },
  { area: PivotTableFieldType.valueField, label: 'Values', key: 'Values' },
];

export interface PanelField {
  sourceName: string;
  displayName: string;
  /** The label of the all-fields tree: the data-source column name (TASK 109). */
  treeName: string;
  dataType: PivotDataType;
  area: number;
  index: number;
}
