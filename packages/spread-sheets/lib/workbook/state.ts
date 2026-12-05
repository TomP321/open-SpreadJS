import type { DataManager } from '../data/index.ts';
import type { WorkbookRenderer } from '../rendering.ts';
import type { NameInfo, Style } from '../primitives.ts';
import type { EventHub } from '../events.ts';
import type { UndoManager } from '../commands.ts';
import type { CalcEngine } from '../calc/engine.ts';
import type { ExternalReferenceStore } from '../external-refs.ts';
import type { TableTheme } from '../features/tables.ts';
import type { PivotTableTheme } from '../pivot/theme.ts';
import type { SlicerStyle, TimelineStyle } from '../features/slicers/styles.ts';
import type { JsonRecord } from '../serialization.ts';
import type { Batching } from '../sheet-common.ts';
import type { SheetTab, Workbook } from '../workbook.ts';

interface WorkbookPrivateState {
  calc?: CalcEngine;
  externalRefs: ExternalReferenceStore;
  dataManagerInstance: DataManager;
  active: number;
  start: number;
  nameCounter: number;
  renderer?: WorkbookRenderer;
  host?: HTMLElement;
  defaultTheme: TableTheme | null | undefined;
  _defaultThemes: {
    pivot?: PivotTableTheme | string;
    slicer?: SlicerStyle | string;
    timeline?: TimelineStyle | string;
  };
  destroyed: boolean;
  addedHostClass: boolean;
  events: EventHub;
  batch: Batching;
  history: UndoManager;
  names: Map<string, NameInfo>;
  namedStyles: Map<string, Style>;
  extraJSON: JsonRecord;
  assertAlive(): void;
  tabSheets(): SheetTab[];
  _syncSheetSelection(): void;
  _rebaseSheetNameCounter(): void;
  _resolvedDefaultThemes(): {
    pivot?: PivotTableTheme;
    slicer?: SlicerStyle;
    timeline?: TimelineStyle;
  };
  _restorePivotTables(json: Record<string, unknown>): void;
}

export function workbookState(workbook: Workbook): WorkbookPrivateState {
  // TypeScript hides the private members structurally; the helpers use the
  // original receiver, so events and callbacks observe the same live state.
  return workbook as unknown as WorkbookPrivateState;
}
