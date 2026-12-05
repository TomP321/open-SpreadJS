import type { TableSheet } from './index.ts';
import { Workbook } from '../workbook.ts';
import type { TableSheetPanel } from './panel.ts';
import type {
  PanelOptions,
  ViewColumn,
  SummaryField,
  GroupEntry,
} from './panel-types.ts';

export interface PanelState {
  name: string;
  host: HTMLElement;
  options: PanelOptions;
  sheet?: TableSheet;
  unsubscribe?: () => void;
  unsubscribeSheet?: () => void;
  drag?: { field: string; index: number; group: boolean };
  pointerDrag?: {
    field: string;
    index: number;
    group: boolean;
    x: number;
    y: number;
    active: boolean;
  };
  mini?: Workbook;
  documentDragCleanup?: () => void;
  root: HTMLElement;
  fieldContainer: HTMLElement;
  fieldPanel: HTMLElement;
  groupPanel: HTMLElement;
  groupList: HTMLUListElement;
  summary: HTMLElement;
  selectedGroup: number;
  summaryDrafts: SummaryField[];
  resize?: ResizeObserver;
  hostDragOver: (event: DragEvent) => void;
  hostDrop: (event: DragEvent) => void;
  layout(): void;
  bindDocumentDrag(): void;
  destroyMini(): void;
  updateMini(): void;
  renderGroups(): void;
  renderSummary(): void;
  addCalculateRow(): void;
  columns(): ViewColumn[];
  fieldName(column?: ViewColumn): string;
  setVisible(index: number, value: boolean): void;
  setAllVisible(value: boolean): void;
  viewportColumn(index: number): number;
  groups(): GroupEntry[];
  hasGroup(field: string): number;
  addGroup(field: string): void;
  removeGroup(field: string): void;
  markMoveSpan(caption: string): void;
  beginRename(input: HTMLInputElement, group: GroupEntry, index: number): void;
  commitSummary(
    field: string,
    index: number,
    kind: 'formula' | 'caption' | 'slice',
    value: string,
  ): void;
  writeSummaries(
    field: string,
    update: (summaries: SummaryField[]) => SummaryField[],
  ): void;
}

export function panelState(panel: TableSheetPanel): PanelState {
  // The panel helpers operate on the actual instance (including its private
  // members), so the listeners and the class share exactly the same state.
  return panel as unknown as PanelState;
}
