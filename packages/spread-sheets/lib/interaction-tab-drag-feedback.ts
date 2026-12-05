import type { InteractionState } from './interaction-state.ts';
export const interactionTabDragFeedbackMethods = {
  /**
   * Where a dragged tab would land, as the strip coordinate of the insertion edge: the left edge of the slot
   * under the pointer, the first slot's left edge before the strip, the last slot's right edge after it
   * (the same rule `dropTab` applies).
   */
  tabDropEdge(along: number): number | undefined {
    const slots = this.view.tabSlotRects;
    const slot = slots.find((s) => along >= s.x && along < s.x + s.width);
    if (slot) return slot.x;
    const first = slots[0],
      last = slots[slots.length - 1];
    if (first && along < first.x) return first.x;
    if (last && along >= last.x + last.width) return last.x + last.width;
    return undefined;
  },
  /**
   * Sheet-tab drag feedback, as observed on the official (black-box): once the pointer has moved more than
   * the drag threshold, a small down-pointing black triangle (6 x 3 px) sits just above the strip on the
   * insertion edge, and a light-blue label with the sheet name follows the pointer.
   */
  showTabDragFeedback(event: PointerEvent): void {
    const view = this.view,
      wb = view.workbook;
    if (
      this.tabDrag === undefined ||
      view.tabVertical ||
      !wb.options.allowSheetReorder
    )
      return;
    if (Math.abs(event.clientX - this.tabPointerX) <= 5 && !this.tabDragGhost)
      return;
    const rootRect = view.root.getBoundingClientRect(),
      tabRect = view.tabs.getBoundingClientRect();
    if (!this.tabDragMarker) {
      const marker = document.createElement('div');
      marker.className = 'gc-tab-drag-marker';
      Object.assign(marker.style, {
        position: 'absolute',
        width: '0',
        height: '0',
        borderLeft: '3px solid transparent',
        borderRight: '3px solid transparent',
        borderTop: '3px solid #000',
        pointerEvents: 'none',
        zIndex: '20',
      });
      view.root.appendChild(marker);
      this.tabDragMarker = marker;
    }
    if (!this.tabDragGhost) {
      const ghost = document.createElement('div');
      ghost.className = 'gc-tab-drag-ghost';
      ghost.textContent = wb.getSheet(this.tabDrag)?.name() ?? '';
      Object.assign(ghost.style, {
        position: 'absolute',
        height: '20px',
        lineHeight: '20px',
        padding: '0 2px',
        borderRadius: '3px',
        background: '#dfeaf8',
        color: '#494949',
        font: '15px Calibri' /* the tab labels' family: same fallback where Calibri is missing */,
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        zIndex: '20',
      });
      view.root.appendChild(ghost);
      this.tabDragGhost = ghost;
    }
    const edge = this.tabDropEdge(event.clientX - tabRect.left);
    if (edge === undefined) this.tabDragMarker.style.display = 'none';
    else
      Object.assign(this.tabDragMarker.style, {
        display: '',
        left: `${tabRect.left - rootRect.left + edge - 3}px`,
        top: `${tabRect.top - rootRect.top - 7}px`,
      });
    Object.assign(this.tabDragGhost.style, {
      left: `${event.clientX - rootRect.left - 15}px`,
      top: `${event.clientY - rootRect.top - 9}px`,
    });
  },
  hideTabDragFeedback(): void {
    this.tabDragMarker?.remove();
    this.tabDragMarker = undefined;
    this.tabDragGhost?.remove();
    this.tabDragGhost = undefined;
  },
} satisfies ThisType<InteractionState>;
