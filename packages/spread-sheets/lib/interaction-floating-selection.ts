import type { InteractionState } from './interaction-state.ts';
export const interactionFloatingSelectionMethods = {
  /** The floating objects (chart/shape/picture/…) whose selection flag is set, with their owner. */
  selectedFloatingObjects(): Array<{
    owner: { all?: () => unknown[]; remove?: (name: string) => unknown };
    object: { name?: () => unknown };
  }> {
    // Add-ons expose heterogeneous owner collections by dynamic key, not an index signature on Worksheet.
    const sheet = this.view.sheet as unknown as Record<
      string,
      { all?: () => unknown[]; remove?: (name: string) => unknown } | undefined
    >;
    const found: Array<{
      owner: { all?: () => unknown[]; remove?: (name: string) => unknown };
      object: { name?: () => unknown };
    }> = [];
    for (const key of [
      'floatingObjects',
      'pictures',
      'shapes',
      'charts',
      'dataCharts',
    ]) {
      const owner = sheet[key];
      if (!owner) continue;
      for (const item of owner.all?.() ?? []) {
        // Owner collections share selection/name hooks even when their concrete item types differ.
        const object = item as {
          isSelected?: () => boolean;
          name?: () => unknown;
        };
        if (object?.isSelected?.() === true) found.push({ owner, object });
      }
    }
    return found;
  },
  /**
   * TASK 116 (measured on the trial, `?side=official`): with a floating object selected the
   * Delete key belongs to the OBJECT — it removes the selected chart/shape/picture and leaves
   * the selected cells untouched. The sheet host keeps the keyboard focus after a click, so the
   * routing must happen here as well as on the object element (features/floating-objects.ts).
   */
  removeSelectedFloatingObjects(): boolean {
    const victims = this.selectedFloatingObjects();
    if (!victims.length) return false;
    for (const victim of victims) {
      try {
        victim.owner.remove?.(String(victim.object.name?.() ?? ''));
      } catch {
        /* already gone */
      }
    }
    this.view.schedule();
    return true;
  },
} satisfies ThisType<InteractionState>;
