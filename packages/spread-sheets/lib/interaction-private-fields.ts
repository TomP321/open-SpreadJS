import { FormulaHints } from './features/formula-hints.ts';
import type { Cell, Drag, GanttHit } from './interaction-types.ts';
import type { Worksheet } from './worksheet.ts';
import { Range, Style } from './primitives.ts';
/** Internal view of state retained on Interaction. */
export interface InteractionFields {
  abort: AbortController;
  hints: FormulaHints;
  formulaLayer: HTMLElement | undefined;
  editorContainer: HTMLElement | undefined;
  lineBoxMeter: HTMLElement | undefined;
  referenceLayers: HTMLElement[];
  drag: Drag | undefined;
  anchor: Cell;
  editing:
    | {
        sheet: Worksheet;
        row: number;
        col: number;
        oldValue: unknown;
        enter: boolean;
      }
    | undefined;
  _dvPending:
    | {
        sheet: Worksheet;
        row: number;
        col: number;
        text: string;
        previous: { value: unknown; formula: string | null };
      }
    | undefined;
  buttonPress: { row: number; col: number; index: number } | undefined;
  pointReference:
    { start: number; end: number; anchor: Cell; last: Cell } | undefined;
  pointDragging: boolean;
  formulaBar: HTMLElement | undefined;
  cut: boolean;
  clipboard:
    | {
        sheet: Worksheet;
        range: Range;
        values: unknown[][];
        formulas: unknown[][];
        styles: (Style | null)[][];
        text?: string;
        html?: string;
      }
    | undefined;
  menu: HTMLElement | undefined;
  validationList: HTMLElement | undefined;
  ants: ReturnType<typeof setInterval> | undefined;
  tabDrag: number | undefined;
  tabPointerX: number;
  tabPointerY: number;
  tabDragMarker: HTMLDivElement | undefined;
  tabDragGhost: HTMLDivElement | undefined;
  touch: { x: number; y: number; moved: boolean } | undefined;
  touchPress:
    { x: number; y: number; timer: ReturnType<typeof setTimeout> } | undefined;
  touchPressFired: boolean;
  touchPointers: Map<number, { x: number; y: number }>;
  pinch: { distance: number; zoom: number } | undefined;
  touchTap:
    | {
        hit: { row: number; col: number; sheetArea: number };
        x: number;
        y: number;
      }
    | undefined;
  touchVelocity: { vx: number; vy: number; t: number } | undefined;
  inertia: number | undefined;
  lastTap: { x: number; y: number; time: number } | undefined;
  ganttDrag: { hit: GanttHit; fromX: number; fromY: number } | undefined;
  ganttTipEl: HTMLElement | undefined;
  pendingType: string | undefined;
  idleComposition: boolean;
  keyCopyCancelled: boolean;
  keyCopyAt: number;
  keyPastePending: boolean;
}
