import type { InteractionState } from './interaction-state.ts';
export const interactionTabHitMethods = {
  tabHit(clientX: number, clientY: number) {
    const rect = this.view.tabs.getBoundingClientRect();
    if (
      clientX < rect.left ||
      clientX >= rect.right ||
      clientY < rect.top ||
      clientY >= rect.bottom
    )
      return undefined;
    const vertical = this.view.tabVertical;
    const along = vertical ? clientY - rect.top : clientX - rect.left;
    const across = vertical ? clientX - rect.left : clientY - rect.top;
    for (let i = this.view.tabHits.length - 1; i >= 0; i--) {
      const hit = this.view.tabHits[i];
      if (along < hit.x || along >= hit.x + hit.width) continue;
      if (hit.cross && (across < hit.cross[0] || across >= hit.cross[1]))
        continue;
      return hit;
    }
    return undefined;
  },
  /**
   * TASK 133 (tab-hover probe, both sides): the trial bolds the label of a hovered non-active
   * sheet tab (only glyph pixels change — no background tint; the active tab is already bold, so
   * hovering it changes nothing). Our strip had no hover state at all.
   */
  tabHover(event: PointerEvent): void {
    const view = this.view;
    if (this.tabDrag !== undefined) return;
    const hit = this.tabHit(event.clientX, event.clientY);
    const active = view.workbook.getActiveSheetIndex();
    const next =
      hit && hit.index >= 0 && hit.index !== active ? hit.index : undefined;
    if (next !== view.hoverTab) {
      view.hoverTab = next;
      view.schedule();
    }
  },
  clearTabHover(): void {
    if (this.view.hoverTab !== undefined) {
      this.view.hoverTab = undefined;
      this.view.schedule();
    }
  },
} satisfies ThisType<InteractionState>;
