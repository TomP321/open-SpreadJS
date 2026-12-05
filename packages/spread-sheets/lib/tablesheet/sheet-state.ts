import { Worksheet } from '../worksheet.ts';
import { View } from '../data/index.ts';
import { Style } from '../primitives.ts';
import { TableTheme } from '../features/table-style.ts';
import { ruleFromJSON } from '../features/conditional-formatting.ts';
import { DefaultDataValidator } from '../features/data-validation.ts';
import type { SortInfo, RowAction, FilterInfo } from './sheet-types.ts';
import type { TableSheet } from './index.ts';

export interface SheetState extends Worksheet {
  view?: View;
  freeHeader?: Worksheet;
  unsubscribe?: () => void;
  viewListeners: Set<() => void>;
  filters: FilterInfo[];
  sorts: SortInfo[];
  groups: { field: string; [key: string]: unknown }[];
  outlinePosition: number;
  baseRowHeaderWidth?: number;
  detailsVisible: boolean;
  columnVisibility: Map<string, boolean>;
  collapsedGroups: Set<string>;
  hiddenGroupRows: Set<number>;
  hiddenHierarchyRows: Set<number>;
  collapsedHierarchy: Set<object>;
  hierarchyLevels: number[];
  actions: RowAction[];
  tableTheme: TableTheme;
  templateStyles: Map<string, Partial<Style>>;
  templateNames: Map<string, string>;
  templateRules: Map<
    string,
    {
      rules: NonNullable<ReturnType<typeof ruleFromJSON>>[];
      validators: DefaultDataValidator[];
      states: { state: number; style: Partial<Style> }[];
    }
  >;
  groupBy(
    groups?: { field: string; [key: string]: unknown }[],
  ): { field: string; [key: string]: unknown }[];
  groupColumns(): {
    field: string;
    level: number;
    caption: string;
    summary: boolean;
  }[];
  refreshTemplateRules(): void;
  refreshView(): void;
  _hasOutlineColumn(): boolean;
  groupKey(level: number, row: number): string;
  updateGroupVisibility(): void;
  updateHierarchyVisibility(): void;
  updateGroupHeaderWidth(): void;
  _invalidate(): void;
}

export function sheetState(sheet: TableSheet): SheetState {
  // Helpers share the live receiver, including private members that cannot be
  // expressed structurally in TypeScript; no state is copied.
  return sheet as unknown as SheetState;
}
