import { useRef, useState } from 'react';
import type { useDesigner } from './store.ts';
import { shapesOf } from './core-internals.ts';
import { columnName } from './app-helpers.ts';
import { useFormulaBarName } from './use-formula-bar-name.ts';
import { formulaBarText } from './formula-bar-text.ts';
import { useFormulaBarWorkbook } from './use-formula-bar-workbook.ts';
import { formulaBarEditorBridge } from './formula-bar-editor-bridge.ts';
import { useFormulaBarSync } from './use-formula-bar-sync.ts';

export function useFormulaBarModel(d: ReturnType<typeof useDesigner>, version: number) {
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
  const { nameValue, setNameValue, syncName, handleNameCommit } = useFormulaBarName(displayName);
  const [formulaValue, setFormulaValue] = useState(formula);
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef(sheet);
  sheetRef.current = sheet;
  // Supervisor fix (2026-12-02): the event refresh below may set the SAME formula text (e.g. two
  // empty cells of one column), which React skips — the name box then kept the previous cell
  // (C13 -> C16 still showed "C13"). Bump a tick so every refresh re-reads the active cell.
  const [, setRefreshTick] = useState(0);
  const mountBar = useFormulaBarWorkbook(d, sheetRef, inputRef, setFormulaValue, setEditing, setRefreshTick);
  const { mirrorToEditor, commitFromBar } = formulaBarEditorBridge(d, sheetRef, formulaValue, setFormulaValue, setEditing);
  const syncBar = useFormulaBarSync({
    d, version, sheetRef, inputRef, layerRef, setFormulaValue, setEditing, setRefreshTick,
    reference, row, col, displayName, formula, syncName, editing,
  });
  return {
    sheet, formula, nameValue, setNameValue, handleNameCommit, formulaValue, setFormulaValue,
    editing, setEditing, inputRef, layerRef, mountBar, syncBar, mirrorToEditor, commitFromBar,
  };
}
