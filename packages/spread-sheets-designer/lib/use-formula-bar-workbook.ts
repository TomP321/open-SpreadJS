import {
  useCallback,
  useRef,
  type RefObject,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { GC as core } from '@mescius/spread-sheets';
import { extendView, type Worksheet } from './core-internals.ts';
import type { useDesigner } from './store.ts';
import { formulaBarText } from './formula-bar-text.ts';

export function useFormulaBarWorkbook(
  designer: ReturnType<typeof useDesigner>,
  sheetRef: RefObject<Worksheet>,
  inputRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>,
  setFormulaValue: Dispatch<SetStateAction<string>>,
  setEditing: Dispatch<SetStateAction<boolean>>,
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
  const mountBar = useCallback(
    (element: HTMLDivElement | null): void => {
      unbindWorkbook.current?.();
      unbindWorkbook.current = null;
      if (!element) return;
      const workbook = designer.getWorkbook();
      // The two internal events are installed by the core but not declared in its public contract.
      const events = extendView<
        { EnterCellInternal?: string; ActiveSheetChangedInternal?: string },
        typeof core.Spread.Sheets.Events
      >(core.Spread.Sheets.Events);
      const onEditChange = (
        _sender: unknown,
        info: { editingText?: string },
      ): void => {
        if (typeof info?.editingText === 'string')
          setFormulaValue(info.editingText);
      };
      const refreshFromCell = (): void => {
        const sheet = sheetRef.current;
        setFormulaValue(
          formulaBarText(
            sheet,
            Math.max(0, sheet.getActiveRowIndex()),
            Math.max(0, sheet.getActiveColumnIndex()),
          ),
        );
      };
      /* The core FormulaTextBox listens to exactly this event set (a move of the active cell never
       * reaches the Designer's render loop; the grid's Enter-move announces the NEW active cell
       * last, via `EnterCellInternal`, after `SelectionChanged` — same event list as the core box);
       * a focused bar is never overwritten (its own guard). */
      const refreshEvents = [
        events.SelectionChanged,
        events.ActiveSheetChanged,
        events.ValueChanged,
        events.EnterCell,
        events.EnterCellInternal,
        events.ActiveSheetChangedInternal,
      ].filter((event): event is string => Boolean(event));
      const onRefresh = (): void => {
        if (document.activeElement === inputRef.current) return;
        // While a cell editor is open the text belongs to the editor (mirrored via EditChange);
        // pointing moves the selection but must not replace it with the cell underneath.
        if (sheetRef.current.isEditing?.()) return;
        refreshFromCell();
        setEditing(false);
        setRefreshTick((tick) => tick + 1);
      };
      workbook.bind(events.EditChange, onEditChange);
      workbook.bind(events.EditEnded, onRefresh);
      for (const event of refreshEvents) workbook.bind(event, onRefresh);
      unbindWorkbook.current = () => {
        workbook.unbind(events.EditChange, onEditChange);
        workbook.unbind(events.EditEnded, onRefresh);
        for (const event of refreshEvents) workbook.unbind(event, onRefresh);
      };
    },
    [designer],
  );
  return mountBar;
}
