import {
  useRef,
  type RefObject,
  type Dispatch,
  type SetStateAction,
} from 'react';
import type { Worksheet } from './core-internals.ts';
import type { useDesigner } from './store.ts';
import { formulaBarText } from './formula-bar-text.ts';

interface FormulaBarSyncOptions {
  d: ReturnType<typeof useDesigner>;
  version: number;
  sheetRef: RefObject<Worksheet>;
  inputRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>;
  layerRef: RefObject<HTMLDivElement | null>;
  setFormulaValue: Dispatch<SetStateAction<string>>;
  setEditing: Dispatch<SetStateAction<boolean>>;
  setRefreshTick: Dispatch<SetStateAction<number>>;
  reference: string;
  row: number;
  col: number;
  displayName: string;
  formula: string;
  syncName: () => void;
  editing: boolean;
}

export function useFormulaBarSync({
  d,
  version,
  sheetRef,
  inputRef,
  layerRef,
  setFormulaValue,
  setEditing,
  setRefreshTick,
  reference,
  row,
  col,
  displayName,
  formula,
  syncName,
  editing,
}: FormulaBarSyncOptions) {
  const insertionNonce = useRef(0);
  const pendingInsertion = useRef<string | null>(null);
  const focusFrame = useRef<number | null>(null);
  /* TASK 160 (both-sides probe `t160-editor.json`): an app-driven workbook reseed (`wb.fromJSON`)
   * discards an open cell editor silently (core `interaction._abandonEditing`) and the Designer
   * re-renders through the `workbookReloaded` hook — no public event refreshes the bar, so on every
   * Designer version bump the bar re-reads the active cell unless the user is mid-edit (bar focused
   * or a cell editor open). The trial shows the NEW workbook's cell text right after the reseed. */
  const lastVersion = useRef<number | undefined>(undefined);
  const lastRef = useRef(
    `${reference}:${row}:${col}:${displayName}:${formula}`,
  );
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
      const sheet = sheetRef.current;
      if (document.activeElement !== inputRef.current && !sheet.isEditing?.()) {
        setFormulaValue(
          formulaBarText(
            sheet,
            Math.max(0, sheet.getActiveRowIndex()),
            Math.max(0, sheet.getActiveColumnIndex()),
          ),
        );
        setRefreshTick((tick) => tick + 1);
      }
    }
    const key = `${reference}:${row}:${col}:${displayName}:${formula}`;
    if (lastRef.current !== key) {
      lastRef.current = key;
      syncName();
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
    const input = inputRef.current,
      layer = layerRef.current;
    if (input && layer) layer.scrollLeft = input.scrollLeft;
  };
  return syncBar;
}
