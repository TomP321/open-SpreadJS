import { Events } from './events.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionTabDropMethods = {
  /** The trial drops onto the tab whose slot contains the cursor: the dragged sheet takes that tab's index (inserting before it). */
  dropTab(event: PointerEvent): void {
    const view = this.view,
      wb = view.workbook,
      from = this.tabDrag!;
    const rect = view.tabs.getBoundingClientRect();
    const along =
      (view.tabVertical ? event.clientY : event.clientX) -
      (view.tabVertical ? rect.top : rect.left);
    const slots = view.tabSlotRects;
    const slot = slots.find((s) => along >= s.x && along < s.x + s.width);
    let target: number;
    if (slot) target = slot.index > from ? slot.index - 1 : slot.index;
    else {
      const first = slots[0],
        last = slots[slots.length - 1];
      // Past either end of the strip the trial clamps the drop to the first or last slot.
      if (first && along < first.x) target = 0;
      else if (last && along >= last.x + last.width)
        target = wb.getSheetCount() - 1;
      else return;
    }
    if (target === from) return;
    const sheet = wb.getSheet(from),
      info = {
        sheet,
        sheetName: sheet.name(),
        fromIndex: from,
        toIndex: target,
        cancel: false,
      };
    wb._emit(Events.SheetMoving, info);
    if (!info.cancel && wb.changeSheetIndex(sheet.name(), target))
      wb._emit(Events.SheetMoved, info);
  },
} satisfies ThisType<InteractionState>;
