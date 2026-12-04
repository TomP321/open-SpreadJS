import React, { useCallback, useMemo, useRef, useState } from 'react';
import { theme } from 'antd';
import { GC as core } from '@mescius/spread-sheets';
import { useDesigner, useDesignerVersion } from './store.ts';
import { extendView, internals, shapesOf, sheetsNamespace, type SheetInternals } from './core-internals.ts';
import { columnName } from './app-helpers.ts';
import { parseNameBoxEntry, resolveReference } from './dialogs/GoToDialogs.tsx';

import { messageText } from './resolve.ts';
import { FormulaNameBox } from './formula-name-box.tsx';
import { FormulaBarActions } from './formula-bar-actions.tsx';

/**
 * TASK 91: what the bar shows for a cell — the formula with its leading `=` (the trial colours
 * the references like the cell editor does; array formulas get the `{=...}` braces), plain
 * values as the trial renders them.
 */
function formulaBarText(sheet: { getFormula(row: number, col: number): string | undefined; getValue(row: number, col: number): unknown }, row: number, col: number): string {
  const formula = sheet.getFormula(row, col);
  if (formula != null && formula !== '') {
    const array = extendView<SheetInternals, object>(sheet)._arrayFormula?.(row, col);
    return array ? `{=${formula}}` : `=${formula}`;
  }
  const value = sheet.getValue(row, col);
  return value == null ? '' : generalText(value);
}

/** The core's shared formula colourer (same tokenizer as the cell editor and `FormulaTextBox`). */
const colorSegments: (text: string) => { text: string; color?: string }[] = (text) => sheetsNamespace(core)._formulaColorSegments?.(text) ?? [{ text }];

/** The trial's bar shows a value as its `General` text (culture separators, `TRUE`, dates). */
const generalText: (value: unknown) => string = (value) => sheetsNamespace(core)._generalText?.(value) ?? String(value);

/** True when the bar colourises its content — the trial colours `=...` formulas but paints the
 *  array-formula `{=...}` braces plain (measured: one uncoloured span for the whole text). */
const isFormulaText = (text: string): boolean => text.startsWith('=') && !text.startsWith('{=');

/* Formula bar ------------------------------------------------------------ */

export const FormulaBar: React.FC = () => {
  const d = useDesigner();
  const version = useDesignerVersion();
  const { token } = theme.useToken();
  // TASK 147 (official battery q7/q8-official): the bar's bottom handle drags the formula area
  // taller (free height, the text box fills it and wraps). The height lives on the Designer so
  // it survives re-renders, like the trial's.
  const [barHeight, setBarHeight] = useState(() => (d as { _formulaBarHeight?: number })._formulaBarHeight ?? 22);
  const expanded = barHeight > 24;
  // Preserve the persisted drag height while allowing larger consumer controls and fonts.
  const controlHeight = Math.max(22, token.controlHeightSM, Math.ceil(token.fontSize * token.lineHeight) + 2 * token.lineWidth);
  const visibleHeight = barHeight + controlHeight - 22;
  const panelHeight = visibleHeight + token.marginXXS + 10;
  const panelStyle: React.CSSProperties & { '--designer-font': string } = {
    '--designer-font': token.fontFamily,
    height: panelHeight, flexBasis: panelHeight, background: token.colorBgContainer,
    color: token.colorText, fontFamily: token.fontFamily, fontSize: token.fontSize, lineHeight: token.lineHeight,
  };
  const editorStyle: React.CSSProperties = {
    background: token.colorBgContainer, border: `${token.lineWidth}px solid ${token.colorBorder}`,
    borderRadius: token.borderRadiusSM, paddingInline: token.paddingXS, color: token.colorText,
    caretColor: token.colorText, lineHeight: expanded ? token.lineHeight : `${visibleHeight - 2 * token.lineWidth}px`,
  };
  const startBarResize = (event: React.MouseEvent): void => {
    event.preventDefault();
    const startY = event.clientY;
    const startH = barHeight;
    const move = (moveEvent: MouseEvent): void => {
      const h = Math.max(22, Math.min(window.innerHeight / 2, startH + moveEvent.clientY - startY));
      (d as { _formulaBarHeight?: number })._formulaBarHeight = h;
      setBarHeight(h);
    };
    const up = (): void => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  };
  const sheet = d.getWorkbook().getActiveSheet();
  const { row, col } = { row: Math.max(0, sheet.getActiveRowIndex()), col: Math.max(0, sheet.getActiveColumnIndex()) };
  const reference = `${columnName(col)}${row + 1}`;
  // The trial shows the clicked name in the name box until the active cell moves.
  const tracked = d.getNameBoxSelection?.();
  const trackedName = tracked && tracked.row === row && tracked.col === col ? tracked.name : undefined;
  // When a shape/picture/camera is selected the name box shows its display name (trial behavior).
  const selected = shapesOf(sheet).all().filter((shape) => shape.isSelected());
  const displayName = selected.length === 1 ? String(selected[0].name()) : selected.length > 1 ? `${selected.length} Shapes` : trackedName ?? reference;
  const formula = formulaBarText(sheet, row, col);
  const [nameValue, setNameValue] = useState(displayName);
  const [formulaValue, setFormulaValue] = useState(formula);
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const insertionNonce = useRef(0);
  const pendingInsertion = useRef<string | null>(null);
  const focusFrame = useRef<number | null>(null);
  const sheetRef = useRef(sheet);
  sheetRef.current = sheet;
  // Supervisor fix (2026-12-02): the event refresh below may set the SAME formula text (e.g. two
  // empty cells of one column), which React skips — the name box then kept the previous cell
  // (C13 -> C16 still showed "C13"). Bump a tick so every refresh re-reads the active cell.
  const [, setRefreshTick] = useState(0);
  /* TASK 160 (both-sides probe `t160-editor.json`): an app-driven workbook reseed (`wb.fromJSON`)
   * discards an open cell editor silently (core `interaction._abandonEditing`) and the Designer
   * re-renders through the `workbookReloaded` hook — no public event refreshes the bar, so on every
   * Designer version bump the bar re-reads the active cell unless the user is mid-edit (bar focused
   * or a cell editor open). The trial shows the NEW workbook's cell text right after the reseed. */
  const lastVersion = useRef<number | undefined>(undefined);
  /* TASK 156 item 3 (`.probe/t156/bar.mjs`, both sides): while the user types in a CELL, the
   * trial's formula bar mirrors the editor text live (`=SUM(C2:C4`, `abc`), and typing in the
   * formula bar opens/feeds the cell editor (`hello-bar` appeared in the editor while the bar
   * kept focus). The core emits `EditChange` per keystroke and owns the bridge both ways —
   * `startEdit` + the interaction's `updateFromFormulaBar`, exactly like the core FormulaTextBox. */
  const unbindWorkbook = useRef<(() => void) | null>(null);
  // The stable outer ref owns the workbook listeners, independently of value
  // updates and of the input/textarea swap when resizing the bar.
  const mountBar = useCallback((element: HTMLDivElement | null): void => {
    unbindWorkbook.current?.();
    unbindWorkbook.current = null;
    if (!element) return;
    const wb = d.getWorkbook();
    const events = (core as unknown as { Spread: { Sheets: { Events: Record<string, string> } } }).Spread.Sheets.Events;
    const onEditChange = (_sender: unknown, info: { editingText?: string }): void => {
      if (typeof info?.editingText === 'string') setFormulaValue(info.editingText);
    };
    const refreshFromCell = (): void => {
      const s = sheetRef.current;
      setFormulaValue(formulaBarText(s, Math.max(0, s.getActiveRowIndex()), Math.max(0, s.getActiveColumnIndex())));
    };
    /* The core FormulaTextBox listens to exactly this event set (a move of the active cell never
     * reaches the Designer's render loop; the grid's Enter-move announces the NEW active cell
     * last, via `EnterCellInternal`, after `SelectionChanged` — same event list as the core box);
     * a focused bar is never overwritten (its own guard). */
    const refreshEvents = [events.SelectionChanged, events.ActiveSheetChanged, events.ValueChanged, events.EnterCell, (events as Record<string, string>).EnterCellInternal, (events as Record<string, string>).ActiveSheetChangedInternal].filter(Boolean);
    const onRefresh = (): void => {
      if (document.activeElement === inputRef.current) return;
      // While a cell editor is open the text belongs to the editor (mirrored via EditChange);
      // pointing moves the selection but must not replace it with the cell underneath.
      if (sheetRef.current.isEditing?.()) return;
      refreshFromCell();
      setEditing(false);
      setRefreshTick((tick) => tick + 1);
    };
    wb.bind(events.EditChange, onEditChange);
    wb.bind(events.EditEnded, onRefresh);
    for (const event of refreshEvents) wb.bind(event, onRefresh);
    unbindWorkbook.current = () => {
      wb.unbind(events.EditChange, onEditChange);
      wb.unbind(events.EditEnded, onRefresh);
      for (const event of refreshEvents) wb.unbind(event, onRefresh);
    };
  }, [d]);
  const mirrorToEditor = (value: string, el: HTMLInputElement | HTMLTextAreaElement): void => {
    const s = sheetRef.current;
    if (s.isEditing?.()) {
      internals(s)._view()?.interaction?.updateFromFormulaBar?.(value, el, el.selectionStart ?? value.length);
      el.focus();
    } else {
      s.startEdit?.(false, value);
      internals(s)._view()?.interaction?.updateFromFormulaBar?.(value, el, el.selectionStart ?? value.length);
      el.focus();
    }
  };
  const commitFromBar = (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>, move: 'down' | 'right'): void => {
    const s = sheetRef.current;
    if (s.isEditing?.()) {
      // The editor is open (mirrored): commit through it (Enter in the bar commits + moves, trial t6).
      s.endEdit(false);
      const r = Math.max(0, s.getActiveRowIndex()), c = Math.max(0, s.getActiveColumnIndex());
      const targetRow = move === 'down' ? Math.min(r + 1, s.getRowCount() - 1) : r;
      const targetCol = move === 'right' ? Math.min(c + 1, s.getColumnCount() - 1) : c;
      const view = internals(s);
      if (view._userSetActiveCell) view._userSetActiveCell(targetRow, targetCol);
      else s.setActiveCell(targetRow, targetCol);
      d.invalidate();
    } else {
      d.commitFormula(formulaValue, move);
    }
    // A focused bar is skipped by the event refresh (core FormulaTextBox rule) — re-read now.
    setFormulaValue(formulaBarText(s, Math.max(0, s.getActiveRowIndex()), Math.max(0, s.getActiveColumnIndex())));
    setEditing(false);
    event.currentTarget.blur();
  };
  // TASK 147 (battery nameBox.typedInvalid): the trial restores the box to the text it SHOWED
  // before the invalid edit (which can be a defined NAME like "MyName", not the cell reference),
  // so the last committed box text is tracked separately from the recomputed display name.
  const committedName = useRef(displayName);
  const lastRef = useRef(`${reference}:${row}:${col}:${displayName}:${formula}`);
  // This inner ref runs after the editor DOM has committed. Version and cell
  // guards retain the original refresh order without an effect or a remount.
  const syncBar = (element: HTMLDivElement | null): void => {
    if (focusFrame.current !== null) {
      cancelAnimationFrame(focusFrame.current);
      focusFrame.current = null;
    }
    if (!element) return;
    if (lastVersion.current !== version) {
      lastVersion.current = version;
      const s = sheetRef.current;
      if (document.activeElement !== inputRef.current && !s.isEditing?.()) {
        setFormulaValue(formulaBarText(s, Math.max(0, s.getActiveRowIndex()), Math.max(0, s.getActiveColumnIndex())));
        setRefreshTick((tick) => tick + 1);
      }
    }
    const key = `${reference}:${row}:${col}:${displayName}:${formula}`;
    if (lastRef.current !== key) {
      lastRef.current = key;
      committedName.current = displayName;
      setNameValue(displayName);
      if (!editing) setFormulaValue(formula);
    }
    const insertion = d._formulaInsertion;
    if (insertion && insertion.nonce !== insertionNonce.current) {
      insertionNonce.current = insertion.nonce;
      setFormulaValue(insertion.text);
      setEditing(true);
      pendingInsertion.current = insertion.text;
    }
    // Retain an unapplied caret request across ref replay (StrictMode) but
    // cancel its frame on detach so no stale callback can focus a removed bar.
    if (pendingInsertion.current !== null) {
      focusFrame.current = requestAnimationFrame(() => {
        focusFrame.current = null;
        const text = pendingInsertion.current;
        pendingInsertion.current = null;
        if (text !== null) {
          inputRef.current?.focus();
          inputRef.current?.setSelectionRange(text.length, text.length);
        }
      });
    }
    const input = inputRef.current, layer = layerRef.current;
    if (input && layer) layer.scrollLeft = input.scrollLeft;
  };
  // TASK 91: syntax colouring for `=`/`{=` content, rendered behind the (transparent-text) input.
  const colored = isFormulaText(formulaValue);
  const segments = useMemo(() => (colored ? colorSegments(formulaValue) : []), [colored, formulaValue]);
  const handleNameCommit = (): void => {
    // TASK 147/159/161: navigate or define a name, restoring the last valid text on invalid input.
    const plainReference = !!parseNameBoxEntry(d, nameValue) || (() => {
      const target = resolveReference(d, nameValue);
      return !!target && !target.name;
    })();
    if (!d.commitReference(nameValue)) {
      d.showMessageBox(messageText(d, 'nameBoxInvalid', 'You must enter a valid reference you want to go to, or type a valid name for the selection.'), messageText(d, 'designerDialogTitle', 'SpreadJS Designer'), 3);
      setNameValue(committedName.current);
    } else if (nameValue !== '') {
      if (plainReference) {
        const now = d.getWorkbook().getActiveSheet();
        const address = `${columnName(Math.max(0, now.getActiveColumnIndex()))}${Math.max(0, now.getActiveRowIndex()) + 1}`;
        committedName.current = address;
        setNameValue(address);
      } else {
        committedName.current = nameValue;
      }
    }
  };
  return (
    <div className="gc-designer-panel-container-vertical gc-designer-formula-panel" ref={mountBar} style={panelStyle}>
      <div className="gc-designer-panel" style={{ height: '100%' }}>
        <div className="gc-designer-resize-container">
          <div className="gc-designer-formula-bar" ref={syncBar} style={{ height: visibleHeight, marginTop: token.marginXXS, paddingInline: token.paddingXS, gap: token.marginXXS }}>
            <FormulaNameBox value={nameValue} onChange={setNameValue} onCommit={handleNameCommit} />
            <span className="gc-designer-formula-bar-splitter" aria-hidden="true" style={{ color: token.colorTextTertiary, height: controlHeight }}><i /><i /><i /></span>
            <FormulaBarActions
              onCancel={() => { if (sheet.isEditing?.()) sheet.endEdit(true); setFormulaValue(formula); setEditing(false); }}
              onCommit={() => { if (sheet.isEditing?.()) sheet.endEdit(false); else d.commitFormula(formulaValue); setEditing(false); }}
            />
            <div className="gc-designer-formula-bar-text-box" data-expanded={expanded || undefined} style={editorStyle}>
              <div ref={layerRef} className="gc-designer-formula-color-layer" aria-hidden="true" style={{ visibility: colored ? 'visible' : 'hidden' }}>
                {segments.map((segment, index) => (
                  <span key={index} style={segment.color ? { color: segment.color } : undefined}>{segment.text}</span>
                ))}
              </div>
              {expanded ? (
                <textarea
                  className={`gc-designer-formula-input${colored ? ' colored' : ''}`}
                  ref={inputRef as unknown as React.RefObject<HTMLTextAreaElement>}
                  value={formulaValue}
                  tabIndex={-1}
                  onFocus={() => setEditing(true)}
                  onChange={(event) => { setFormulaValue(event.target.value); mirrorToEditor(event.target.value, event.currentTarget); }}
                  onScroll={(event) => { if (layerRef.current) { layerRef.current.scrollLeft = event.currentTarget.scrollLeft; layerRef.current.scrollTop = event.currentTarget.scrollTop; } }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') { event.preventDefault(); commitFromBar(event, 'down'); return; }
                    if (event.key === 'Tab') { event.preventDefault(); commitFromBar(event, 'right'); return; }
                    // TASK 147 (battery formula.afterEsc): Escape reverts the bar to the cell's real
                    // content (the trial re-reads the empty cell → ""), canceling the edit.
                    if (event.key === 'Escape') { if (sheet.isEditing?.()) sheet.endEdit(true); setFormulaValue(formula); setEditing(false); }
                  }}
                  onBlur={() => { if (editing) setEditing(false); }}
                />
              ) : (
                <input
                  className={`gc-designer-formula-input${colored ? ' colored' : ''}`}
                  ref={inputRef as React.RefObject<HTMLInputElement>}
                  value={formulaValue}
                  /* TASK 130 (official AX): the trial formula text box is an unnamed contenteditable
                     that is NOT part of the Tab order (focus arrives by click/script only). */
                  tabIndex={-1}
                  onFocus={() => setEditing(true)}
                  onChange={(event) => { setFormulaValue(event.target.value); mirrorToEditor(event.target.value, event.currentTarget); }}
                  onScroll={(event) => { if (layerRef.current) layerRef.current.scrollLeft = event.currentTarget.scrollLeft; }}
                  onKeyDown={(event) => {
                    // TASK 147 (official battery q6-official): Enter commits and moves the active
                    // cell DOWN (A21 -> A22, focus back to the grid), Tab commits and moves it
                    // RIGHT (A22 -> B22); Escape cancels the edit and reverts the bar to the cell.
                    if (event.key === 'Enter') { event.preventDefault(); commitFromBar(event, 'down'); return; }
                    if (event.key === 'Tab') { event.preventDefault(); commitFromBar(event, 'right'); return; }
                    if (event.key === 'Escape') { if (sheet.isEditing?.()) sheet.endEdit(true); setFormulaValue(formula); setEditing(false); }
                  }}
                  onBlur={() => { if (editing) setEditing(false); }}
                />
              )}
            </div>
          </div>
          <div className="gc-designer-resize-container-vertical-handle gc-designer-resize-container-bottom-handle" role="separator" aria-orientation="horizontal" style={{ color: token.colorBorder }} onMouseDown={startBarResize} />
        </div>
      </div>
    </div>
  );
};
