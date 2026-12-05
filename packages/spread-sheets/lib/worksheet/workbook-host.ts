import type { LiveWorkbookOptions } from '../sheet-common.ts';
import type { WorkbookRenderer } from '../rendering.ts';
import type { ICalcEngine } from '../calc.ts';
import type { Worksheet } from '../worksheet.ts';
import type { Style } from '../primitives.ts';
import type { EventInfo } from '../events.ts';
import type { ScenarioManager } from '../features/scenarios.ts';
import type { NamedCellTemplatesManager } from '../named-cell-templates.ts';

/**
 * The structural surface of `Workbook` that `Worksheet` uses through its
 * parent link. Declared here (instead of importing `workbook.ts`) so the
 * dependency between the two classes stays one-directional: `workbook.ts`
 * imports `Worksheet`, `worksheet.ts` imports nothing from `workbook.ts`.
 * `Workbook` satisfies this interface structurally (checked where it passes
 * itself to `sheet._attach(this)`).
 */
export interface WorkbookHost {
  options: LiveWorkbookOptions;
  /** Workbook display name (used by the print pipeline for `&D`-style fields). */
  name: string;
  /** Attached sheets in tab order (read-only view; the workbook owns the array). */
  readonly sheets: readonly Worksheet[];
  _renderer(): WorkbookRenderer | undefined;
  _calcEngine(): ICalcEngine | undefined;
  getActiveSheet(): Worksheet;
  getSheetFromName(name: string): Worksheet;
  getSheetIndex(name: string): number;
  getNamedStyle(name: string): Style;
  /** True while the scenario manager is capturing value writes (hot-path flag). */
  _scenariosCapturing: boolean;
  /** @internal Pivot slicer caches restored before their pivot tables exist; applied at the end of the load. */
  _pendingPivotSlicerCaches?: unknown[];
  /** @internal Set by `Workbook.fromJSON` while the workbook is rebuilt (TASK 128). */
  _jsonLoading?: boolean;
  invalidateLayout(): void;
  repaint(): void;
  isPaintSuspended(): boolean;
  _isCalcSuspended(): boolean;
  _emit(type: string, info: EventInfo): void;
  _hasEvent(type: string): boolean;
  _isEventSuspended(): boolean;
  _isUndoing(): boolean;
  /** Workbook scenarios (scenario capture hooks on the value path). */
  readonly scenarioManager: ScenarioManager;
  /** Workbook named cell templates (`applyNamedCellTemplate` source, TASK 105). */
  readonly namedCellTemplates: NamedCellTemplatesManager;
  /** Collaboration recorder hook (`Workbook.collaboration`, TASK 44 item 4). */
  collaboration?:
    | {
        _recordValue(
          sheetName: string,
          row: number,
          col: number,
          value: unknown,
        ): void;
      }
    | undefined;
  destroy(): void;
}
