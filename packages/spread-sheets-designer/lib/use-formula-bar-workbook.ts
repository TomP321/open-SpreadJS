import { useCallback, useRef, type RefObject, type Dispatch, type SetStateAction } from 'react';
import { GC as core } from '@mescius/spread-sheets';
import type { Worksheet } from './core-internals.ts';
import type { useDesigner } from './store.ts';
import { formulaBarText } from './formula-bar-text.ts';

export function useFormulaBarWorkbook(
  d: ReturnType<typeof useDesigner>, sheetRef: RefObject<Worksheet>, inputRef: RefObject<HTMLInputElement | null>,
  setFormulaValue: Dispatch<SetStateAction<string>>, setEditing: Dispatch<SetStateAction<boolean>>,
  setRefreshTick: Dispatch<SetStateAction<number>>,
) {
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
  return mountBar;
}
