import './interaction-dependencies.ts';
import { FormulaHints } from './features/formula-hints.ts';
import type { Cell, Drag, GanttHit } from './interaction-types.ts';
import type { Worksheet } from './worksheet.ts';
import { Range, Style } from './primitives.ts';
import { CommentUi } from './comment-ui.ts';
import type { WorkbookRenderer } from './rendering.ts';
import type { InteractionState } from './interaction-state.ts';
import { bindGridPointer } from './interaction-bind-grid-pointer.ts';
import { bindWheel } from './interaction-bind-wheel.ts';
import { bindClipboard } from './interaction-bind-clipboard.ts';
import { bindKeyboardSink } from './interaction-bind-keyboard-sink.ts';
import { bindEditor } from './interaction-bind-editor.ts';
import { bindTabs } from './interaction-bind-tabs.ts';
import { bindDismissal } from './interaction-bind-dismissal.ts';
import type { InteractionPrivateMethods } from './interaction-private-methods.ts';
import { installInteractionMethods } from './interaction-methods.ts';
import './interaction-api.ts';
export { encodeTSV, decodeTSV } from './interaction-clipboard-text.ts';
export { seriesValue } from './interaction-series.ts';
export {
  isMacPlatform,
  isGeckoRuntime,
  isFirefoxUserAgent,
} from './interaction-platform.ts';

export class Interaction {
  private abort = new AbortController();
  private hints: FormulaHints;
  private formulaLayer?: HTMLElement;
  private editorContainer?: HTMLElement;
  /** Hidden 1-character SPAN used to read the natural line-box height of the editor font (TASK 159). */
  private lineBoxMeter?: HTMLElement;
  private referenceLayers: HTMLElement[] = [];
  private drag?: Drag;
  private anchor: Cell = { row: 0, col: 0 };
  private editing?: {
    sheet: Worksheet;
    row: number;
    col: number;
    oldValue: unknown;
    enter: boolean;
  };
  /* TASK 160 (both-sides probe `t160-dv-*.json`): the trial's commit-then-validate pipeline for a
   * UI edit rejected by a Stop/Warning data validation — the editor COMMITTED the parsed value to
   * the model while the alert is open (getValue/getText return the rejected text; dependent
   * formulas recompute; NO `CellChanged`/`ValueChanged`/`RangeChanged` is announced, no undo entry
   * is recorded), the editor closes and the status goes back to Ready. Alert OK restores the cell
   * silently and reopens the editor with the text; Cancel restores silently. `endEdit` parks the
   * rollback state here; `validationRetry`/`validationCancel` consume it. */
  private _dvPending?: {
    sheet: Worksheet;
    row: number;
    col: number;
    text: string;
    previous: { value: unknown; formula: string | null };
  };
  private buttonPress?: { row: number; col: number; index: number };
  private pointReference?: {
    start: number;
    end: number;
    anchor: Cell;
    last: Cell;
  };
  private pointDragging = false;
  private formulaBar?: HTMLElement;
  private cut = false;
  private clipboard?: {
    sheet: Worksheet;
    range: Range;
    values: unknown[][];
    formulas: unknown[][];
    styles: (Style | null)[][];
    text?: string;
    html?: string;
  };
  /** TASK 136: comment whose anchor cell was last clicked — the trial keeps its box click-active. */
  armedComment?: { row: number; col: number };
  private menu?: HTMLElement;
  /** TASK 108: the open in-cell list validation dropdown. */
  private validationList?: HTMLElement;
  private ants?: ReturnType<typeof setInterval>;
  private tabDrag?: number;
  private tabPointerX = 0;
  private tabPointerY = 0;
  /** Drag feedback while a sheet tab is moved: the drop marker above the strip and the ghost label at the pointer. */
  private tabDragMarker?: HTMLDivElement;
  private tabDragGhost?: HTMLDivElement;
  private touch?: { x: number; y: number; moved: boolean };
  private touchPress?: {
    x: number;
    y: number;
    timer: ReturnType<typeof setTimeout>;
  };
  /** TASK 131: set once a long-press has fired — the release then must NOT select (trial: long
   *  press leaves the selection alone; `.probe/t131/dgrid` official shows no CellClick at all). */
  private touchPressFired = false;
  /* TASK 131 (touch/pen on Windows tablets): multi-touch gesture state. */
  /** Live touch pointers over the grid (id → overlay-space position). */
  private touchPointers = new Map<number, { x: number; y: number }>();
  /** Pinch session: base finger distance and base zoom (trial: zoom scales with the ratio). */
  private pinch?: { distance: number; zoom: number };
  /** Press record of a touch pointer: a tap (pointer-up without a pan) selects on release. */
  private touchTap?: {
    hit: { row: number; col: number; sheetArea: number };
    x: number;
    y: number;
  };
  /** Fling velocity in px/ms (EMA over pointermove samples), for kinetic scroll. */
  private touchVelocity?: { vx: number; vy: number; t: number };
  private inertia?: number;
  /** Last touch tap (for double-tap-to-edit) — position in overlay px, time ms. */
  private lastTap?: { x: number; y: number; time: number };
  private ganttDrag?: { hit: GanttHit; fromX: number; fromY: number };
  private ganttTipEl?: HTMLElement;
  readonly commentUi: CommentUi;
  /** TASK 106: invisible contenteditable focus target — see the constructor for why. */
  readonly keyboardSink: HTMLElement;
  /** TASK 114: character of the printable keydown waiting for its keypress (idle-cell typing). */
  private pendingType?: string;
  /** TASK 114: true while a dead-key/IME composition started on the sink runs over an idle cell. */
  private idleComposition = false;

  constructor(readonly view: WorkbookRenderer) {
    const { root, overlay, editor, tabs } = view,
      signal = this.abort.signal;
    this.commentUi = new CommentUi(view);
    // TASK 136 (battery keys ui-comment-date-copy, ui-comment-hl, ui-cobj-hl, ui-comment-date):
    // a click that lands on the DOM box of the armed comment resets the pending copy too
    // (the trial routes it to the comment shape, not the grid).
    this.commentUi.setPointerHook((row, col) => {
      if (
        this.armedComment &&
        this.armedComment.row === row &&
        this.armedComment.col === col
      )
        this._commentCopyReset(row, col);
    });
    this.hints = new FormulaHints(
      view.workbook,
      editor,
      (start, end, value) => {
        editor.setRangeText(value, start, end, 'end');
        editor.dispatchEvent(new Event('input', { bubbles: true }));
        editor.focus();
      },
    );
    // The extracted listener installers need private fields invisible on the nominal Interaction type.
    // The structural state view describes the very same instance without changing field visibility.
    const state = this as unknown as InteractionState;
    bindGridPointer.call(state, view, root, overlay, signal);
    bindWheel(view, root, signal);
    bindClipboard.call(state, root, signal);
    // TASK 106 (MacBook clipboard): the official trial keeps an unstyled contenteditable DIV focused
    // while the sheet owns the keyboard (measured in designer-compare: document.activeElement is a
    // CE div). Chrome only dispatches native copy/cut/paste ClipboardEvents when focus is inside an
    // editable element — without one, keyboard Ctrl/Cmd+C/X/V stays a plain keydown and the
    // `copy`/`cut`/`paste` listeners above never run (mouse/context-menu copy still worked, which is
    // why the gap went unnoticed). Keep an invisible 1px contenteditable "keyboard sink" inside the
    // root focused; every sheet keystroke and clipboard event bubbles from it to the root listeners.
    this.keyboardSink = document.createElement('div');
    bindKeyboardSink.call(state, root, signal);
    bindEditor.call(state, editor, signal);
    bindTabs.call(state, view, tabs, editor, signal);
    bindDismissal.call(state, signal);
    this.registerCommands();
  }

  /** TASK 136 (battery key ui-cancel-changing): the keyboard-path copy was cancelled; the paired native clipboard event is swallowed. */
  private keyCopyCancelled = false;
  /** Programmatic Copy/Cut (used by the Designer context menu, mirrors Ctrl+C/X). */
  /** performance.now() of the last keyboard copy/cut chord (the native copy event that follows only fills the OS clipboard). */
  private keyCopyAt = 0;
  /** A keyboard paste chord waits one tick for the native paste event before using the internal clipboard. */
  private keyPastePending = false;

  declare private info: InteractionPrivateMethods['info'];
  declare private point: InteractionPrivateMethods['point'];
  declare private rootPoint: InteractionPrivateMethods['rootPoint'];
  declare private hit: InteractionPrivateMethods['hit'];
  declare private tabHit: InteractionPrivateMethods['tabHit'];
  declare private tabHover: InteractionPrivateMethods['tabHover'];
  declare private clearTabHover: InteractionPrivateMethods['clearTabHover'];
  declare private tabDropEdge: InteractionPrivateMethods['tabDropEdge'];
  declare private showTabDragFeedback: InteractionPrivateMethods['showTabDragFeedback'];
  declare private hideTabDragFeedback: InteractionPrivateMethods['hideTabDragFeedback'];
  declare private dropTab: InteractionPrivateMethods['dropTab'];
  declare private registerCommands: InteractionPrivateMethods['registerCommands'];
  declare private selectAllCycle: InteractionPrivateMethods['selectAllCycle'];
  declare private currentRegion: InteractionPrivateMethods['currentRegion'];
  declare private insertDateChord: InteractionPrivateMethods['insertDateChord'];
  declare private _protectedCellAlert: InteractionPrivateMethods['_protectedCellAlert'];
  declare private editorLineBox: InteractionPrivateMethods['editorLineBox'];
  declare private renderFormulaOverlay: InteractionPrivateMethods['renderFormulaOverlay'];
  declare private drawReference: InteractionPrivateMethods['drawReference'];
  declare private commitFillSelection: InteractionPrivateMethods['commitFillSelection'];
  declare private parseText: InteractionPrivateMethods['parseText'];
  declare private selectedFloatingObjects: InteractionPrivateMethods['selectedFloatingObjects'];
  declare private removeSelectedFloatingObjects: InteractionPrivateMethods['removeSelectedFloatingObjects'];
  declare private keydown: InteractionPrivateMethods['keydown'];
  declare private isForeignEditable: InteractionPrivateMethods['isForeignEditable'];
  declare private keypress: InteractionPrivateMethods['keypress'];
  declare private _fillSelection: InteractionPrivateMethods['_fillSelection'];
  declare private _translateFormula: InteractionPrivateMethods['_translateFormula'];
  declare private moveActiveInBlock: InteractionPrivateMethods['moveActiveInBlock'];
  declare private cycleInBlock: InteractionPrivateMethods['cycleInBlock'];
  declare private pageStep: InteractionPrivateMethods['pageStep'];
  declare private pageBack: InteractionPrivateMethods['pageBack'];
  declare private pageScroll: InteractionPrivateMethods['pageScroll'];
  declare private selectTo: InteractionPrivateMethods['selectTo'];
  declare private applySelectionUnit: InteractionPrivateMethods['applySelectionUnit'];
  declare private resizeHit: InteractionPrivateMethods['resizeHit'];
  declare private handleHit: InteractionPrivateMethods['handleHit'];
  declare private canPoint: InteractionPrivateMethods['canPoint'];
  declare private pointAt: InteractionPrivateMethods['pointAt'];
  declare private startTouchPress: InteractionPrivateMethods['startTouchPress'];
  declare private cancelTouchPress: InteractionPrivateMethods['cancelTouchPress'];
  declare private beginPinch: InteractionPrivateMethods['beginPinch'];
  declare private pinchMove: InteractionPrivateMethods['pinchMove'];
  declare private stopInertia: InteractionPrivateMethods['stopInertia'];
  declare private startInertia: InteractionPrivateMethods['startInertia'];
  declare private registerTap: InteractionPrivateMethods['registerTap'];
  declare private performTouchSelection: InteractionPrivateMethods['performTouchSelection'];
  declare private clickSpanSelection: InteractionPrivateMethods['clickSpanSelection'];
  declare private pointerDown: InteractionPrivateMethods['pointerDown'];
  declare private showMenu: InteractionPrivateMethods['showMenu'];
  declare private validationDropdownAt: InteractionPrivateMethods['validationDropdownAt'];
  declare private openValidationDropdown: InteractionPrivateMethods['openValidationDropdown'];
  declare private applyValidationChoice: InteractionPrivateMethods['applyValidationChoice'];
  declare private _dvRestore: InteractionPrivateMethods['_dvRestore'];
  declare private itemIndexAt: InteractionPrivateMethods['itemIndexAt'];
  declare private handleM4Hit: InteractionPrivateMethods['handleM4Hit'];
  declare private pointerMove: InteractionPrivateMethods['pointerMove'];
  declare private ganttApi: InteractionPrivateMethods['ganttApi'];
  declare private ganttChartHit: InteractionPrivateMethods['ganttChartHit'];
  declare private showGanttTip: InteractionPrivateMethods['showGanttTip'];
  declare private hideGanttTip: InteractionPrivateMethods['hideGanttTip'];
  declare private pointerUp: InteractionPrivateMethods['pointerUp'];
  declare private tableHandleHit: InteractionPrivateMethods['tableHandleHit'];
  declare private recordTableResize: InteractionPrivateMethods['recordTableResize'];
  declare private recordResize: InteractionPrivateMethods['recordResize'];
  declare private doubleClick: InteractionPrivateMethods['doubleClick'];
  declare private doubleClickFill: InteractionPrivateMethods['doubleClickFill'];
  declare private sheetList: InteractionPrivateMethods['sheetList'];
  declare private renameTab: InteractionPrivateMethods['renameTab'];
  declare private copy: InteractionPrivateMethods['copy'];
  declare private copyHtml: InteractionPrivateMethods['copyHtml'];
  declare private workbookOptions: InteractionPrivateMethods['workbookOptions'];
  declare private paste: InteractionPrivateMethods['paste'];
  declare private pasteTarget: InteractionPrivateMethods['pasteTarget'];
  declare private _pasteCells: InteractionPrivateMethods['_pasteCells'];
  declare private undoableMutation: InteractionPrivateMethods['undoableMutation'];
  declare private clearValues: InteractionPrivateMethods['clearValues'];
  declare private clearCopy: InteractionPrivateMethods['clearCopy'];
  declare private _commentCopyReset: InteractionPrivateMethods['_commentCopyReset'];
  declare private commentBoxCovers: InteractionPrivateMethods['commentBoxCovers'];
  declare private fill: InteractionPrivateMethods['fill'];
  declare private move: InteractionPrivateMethods['move'];
  declare private contextMenu: InteractionPrivateMethods['contextMenu'];
  declare private menuCommand: InteractionPrivateMethods['menuCommand'];
  declare private closeMenu: InteractionPrivateMethods['closeMenu'];
  declare private cellButtonAt: InteractionPrivateMethods['cellButtonAt'];
  declare private activateCellButton: InteractionPrivateMethods['activateCellButton'];
}

installInteractionMethods(Interaction.prototype);
