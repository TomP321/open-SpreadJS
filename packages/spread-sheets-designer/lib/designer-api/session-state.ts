import type { Worksheet } from '../core-internals.ts';
import type { SortLevel } from '../data-engine.ts';
import type { SettingValue } from '../settings-model.ts';
import type { ClipboardData, DockPane } from './interaction-contracts.ts';
import type { DesignerEventHandler } from './dialog-contracts.ts';

export interface DesignerSessionState {
  _clipboard: ClipboardData | null;
  /** Chart Cut/Copy payload (chart JSON); consumed by paste when a chart is copied. */
  _chartClipboard: { cut: boolean; items: Record<string, unknown>[] } | null;
  /** Custom Sort level list remembered across opens (trial session state). */
  _sortSettings: {
    levels: SortLevel[];
    hasHeaders: boolean;
    byRows: boolean;
  } | null;
  /** Last `Series` dialog options; the trial reuses them on the next open (not re-derived from the selection). */
  _seriesSettings: {
    seriesIn: string;
    type: string;
    unit: string;
    trend: boolean;
    step: string;
    stop: string;
  } | null;
  /** Sheets whose Page Layout defaults have been synced into printInfo (trial parity). */
  _pageSetupSynced: WeakSet<object>;
  _protectedWorkbook: boolean;
  _structureProtection: { protected: boolean; password: string };
  _focusCell: boolean;
  _focusAutoHighlight: boolean;
  /* TASK 135: mirrors of official ribbon states measured by the command battery. */
  _templateDesignChecked: boolean;
  _scenarioPanelOpen: boolean;
  _autoGenerateLabel: boolean;
  _fitScaleDirty: boolean;
  /** Paper menu used at least once this session (TASK 55 checkbox behavior). */
  _paperTouched: boolean;
  _selectionPaneOpen: boolean;
  _commandPaletteOpen: boolean;
  _formulaEditorOpen: boolean;
  /** PivotTable docked field-list panel (TASK 47): open flag + shown pivot name. */
  _pivotFieldListOpen: boolean;
  /** True after the field-list panel has been opened once (stays mounted, hidden). */
  _pivotFieldListMounted: boolean;
  _pivotFieldListName: string | null;
  /**
   * TASK 77 (trial probes t77-follow/t77-manualclose/t77-reopen): while true the panel follows
   * the selection into a pivot; a MANUAL close (Field List toggle, panel X button, or a Field
   * List execution with no active pivot) switches the follow off until a pivot is created or the
   * Field List command opens the panel on an active pivot again.
   */
  _pivotFieldListFollow: boolean;
  /** Open chevron menu of a field-list panel item (page pixel anchor). */
  _pivotItemMenu: {
    fieldName: string;
    x: number;
    y: number;
    nonce: number;
  } | null;
  /** Command names recently run through executeCommand, most recent first (feeds the Command Palette). */
  _recentCommands: string[];
  _formulaInsertion: { text: string; nonce: number } | null;
  _commentIndex: number;
  _showComments: boolean;
  /** TASK 77: open dock panes in mount order and the visible one (see the trial-measured comment in designer.ts). */
  _dockPanes: DockPane[];
  _dockActive: DockPane | null;
  _settingsBefore: Record<string, SettingValue> | null;
  _rangePick: { index: number; done: (address: string) => void } | null;
  /** Undo-bridge bookkeeping (sheet registry keyed by the numbers sent with command payloads). */
  _undoTarget?: string;
  _undoSheets: Map<number, Worksheet>;
  _undoSheetIds: WeakMap<object, number>;
  /** TASK 157 item 5: true while the undo bridge is applying/replaying one of its commands; the
   *  CommentChanged recorder skips events raised by the bridge itself (no double entries). */
  _undoBridgeBusy: boolean;
  /** Workbook event subscriptions (re-bound on setWorkbook, released on destroy). */
  _workbookHandlers: [string, DesignerEventHandler][];
}
