import type { PivotSheet } from './pivot-table-sheet.ts';
import { PivotTableLayoutType } from './types.ts';
import { PivotTableTheme } from './theme.ts';
import type {
  IDataPosition,
  IPivotArea,
  IPivotStyle,
  PivotSource,
} from './types.ts';
import type { ResolvedSource } from './source.ts';
import { PivotCache } from './engine.ts';
import type { PivotFieldModel } from './engine.ts';
import { ConditionRuleBase } from '../features/cf-base.ts';
import type { PivotLayoutModel } from './layout.ts';
import type { DerivedColumn } from './grouping.ts';
/** Internal view of the private instance state retained in PivotTable. */
export interface PivotTableFields {
  sheet: PivotSheet;
  row: number;
  col: number;
  pivotName: string;
  layout: PivotTableLayoutType;
  themeObject: PivotTableTheme | undefined;
  themeKey: string;
  sourceInput: PivotSource;
  resolved: ResolvedSource | undefined;
  cache: PivotCache;
  models: PivotFieldModel[];
  collapsed: Map<string, Set<string>>;
  expanded: Map<string, Set<string>>;
  filteredRows: Set<number> | undefined;
  overwrite: Map<string, number>;
  customStyles: IPivotStyle[];
  conditionalRules: { areas: IPivotArea[]; rule: ConditionRuleBase }[];
  valuePos: IDataPosition;
  layoutModel: PivotLayoutModel | undefined;
  axis: {
    headerRows: number;
    labelCols: number;
    valuesOuter: boolean;
    colFields: number;
    valueFields: number;
    contentTop: number;
  };
  written: { row: number; col: number }[];
  suspendCount: number;
  cacheId: string;
  _formatterWritten: Set<string>;
  groups: {
    name: string;
    kind: 'date' | 'number' | 'text';
    origin: string;
    spec: Record<string, unknown>;
  }[];
  calcFields: Map<string, string>;
  derived: Map<string, DerivedColumn & { kind: string; origin: string }>;
  _stale: boolean;
  _lastEmitted: number;
}
