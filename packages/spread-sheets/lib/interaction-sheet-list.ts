import type { MenuItemData } from './features/context-menu.ts';
import { renderMenu } from './features/context-menu.ts';
import { ltext } from './localization.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionSheetListMethods = {
  sheetList(hidden = false): void {
    this.closeMenu();
    const wb = this.view.workbook;
    const items: MenuItemData[] = wb.sheets.flatMap((sheet, index) => {
      const excluded = hidden ? !!sheet.visible() : !sheet.visible();
      if (excluded) return [];
      return [
        {
          name: String(index),
          text: sheet.name(),
          itemClass:
            index === wb.getActiveSheetIndex()
              ? 'sheetsmith-active-sheet'
              : undefined,
        },
      ];
    });
    const menu = renderMenu(wb.contextMenu, items, (item) => {
      const index = Number(item.name);
      if (hidden) wb.getSheet(index).visible(true);
      wb.setActiveSheetIndex(index);
      wb.startSheetIndex(index);
      this.closeMenu();
    });
    menu.classList.add('sheetsmith-sheet-list');
    const wrapper = document.createElement('div');
    wrapper.className = 'sheetsmith-sheet-search';
    Object.assign(wrapper.style, {
      position: 'absolute',
      zIndex: '10',
      left: '80px',
      bottom: '17px',
    });
    const label = document.createElement('label');
    label.textContent = hidden
      ? ltext('sheets.unhideSheet', 'Unhide Sheet:')
      : ltext('sheets.activeSheet', 'Active Sheet:');
    const search = document.createElement('input');
    search.setAttribute('aria-label', label.textContent);
    search.addEventListener('input', () => {
      for (const item of menu.children) {
        /* renderMenu creates HTML elements, but children is typed as Element[]. */ const element =
          item as HTMLElement;
        element.hidden = !element.textContent
          ?.toLowerCase()
          .includes(search.value.toLowerCase());
      }
    });
    menu.style.maxHeight = `${this.view.viewHeight - 80}px`;
    menu.style.overflow = 'auto';
    wrapper.append(label, search, menu);
    this.view.root.append(wrapper);
    this.menu = wrapper;
  },
} satisfies ThisType<InteractionState>;
