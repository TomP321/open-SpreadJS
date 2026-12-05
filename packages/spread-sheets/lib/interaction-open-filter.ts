import type { RowFilterBase } from './features/filters.ts';
import { filterMenu } from './features/filter-menu.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionOpenFilterMethods = {
  openFilter(
    filter: RowFilterBase,
    column: number,
    x: number,
    y: number,
    title: string,
  ): void {
    this.closeMenu();
    const root = filterMenu(
      this.view.sheet!,
      filter,
      column,
      title,
      () => this.closeMenu(),
      (dialog) => {
        this.closeMenu();
        this.view.root.append(dialog);
        this.menu = dialog;
      },
    );
    // The trial aligns to the cell's left and clamps to the host edge.
    Object.assign(root.style, {
      left: `${Math.max(5, Math.min(x + this.view.cellRect(0, filter.range!.col + column).width - 239, this.view.width - 244)) + this.view.viewportX}px`,
      top: `${Math.max(0, Math.min(y, this.view.height - 416)) + this.view.viewportY}px`,
    });
    this.view.root.append(root);
    this.menu = root;
    root.focus();
  },
} satisfies ThisType<InteractionState>;
export interface InteractionOpenFilterApi {
  openFilter(
    filter: RowFilterBase,
    column: number,
    x: number,
    y: number,
    title: string,
  ): void;
}
