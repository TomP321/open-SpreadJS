import type { DesignerApi, ContextMenuState } from './designer-api.ts';
import { internals } from './core-internals.ts';
import {
  applyMenuData,
  deleteSheetAt,
  hideSheetOfTab,
  insertSheetAt,
  type ContextItem,
} from './context-menu-items.ts';

const cm = (key: string): string => `\${res.contextMenu.${key}}`;

export function buildTabMenu(
  d: DesignerApi,
  menu: ContextMenuState,
): ContextItem[] {
  const structureLocked = d.workbookStructureProtected;
  const wb = d.getWorkbook();
  // TASK 110 (measured on the trial with clicked tab ≠ active sheet): Insert/Delete/Rename/
  // Move-or-Copy/Protect/Tab Color/Hide/Tag all apply to the CLICKED tab; Insert lands the new
  // sheet before it and activates it; an empty-strip right-click keeps the active sheet as target.
  const targetIndex = (): number =>
    menu.tabIndex !== undefined
      ? menu.tabIndex
      : wb.getSheetIndex(wb.getActiveSheet().name());
  const target = () =>
    wb.sheets[Math.max(0, targetIndex())] ?? wb.getActiveSheet();
  const renameInline = (): void => {
    // Official tab-menu Rename opens the SAME inline editor as a tab double-click: an
    // `input.gc-sheetTabEditor` over the tab. Trigger the core editor by double-clicking the
    // target tab's slot on the strip.
    const view = internals(target())._view?.();
    // The core renderer exposes these optional tab-strip fields outside the shared SheetView type.
    const tabView = view as
      | (typeof view & {
          tabHits?: { x: number; width: number; index: number }[];
          tabs?: HTMLElement;
        })
      | undefined;
    const tabs = tabView?.tabs;
    const hit = tabView?.tabHits?.find(
      (tabHit) => tabHit.index === targetIndex(),
    );
    if (!tabs || !hit) return;
    const rect = tabs.getBoundingClientRect();
    const x = rect.left + hit.x + hit.width / 2,
      y = rect.top + 14;
    const fire = (t: string, detail: number): void => {
      const init = {
        bubbles: true,
        cancelable: true,
        clientX: x,
        clientY: y,
        view: window,
        button: 0,
        buttons: 1,
        pointerId: 1,
        which: 1,
        detail,
      };
      if (t !== 'dblclick')
        tabs.dispatchEvent(new PointerEvent('pointer' + t, init));
      tabs.dispatchEvent(new MouseEvent(t, init));
    };
    fire('mousedown', 1);
    fire('mouseup', 1);
    fire('click', 1);
    fire('dblclick', 2);
  };
  return applyMenuData(d, [
    /* TASK 157 item 2 (`.probe/t157/k69-tabs-full.mjs`, `k70-tabs-history.mjs`, 19.2.5 trial):
     * the tab menu's structure ops (Insert/Delete/Hide/Unhide/Move or Copy) CLEAR the workbook
     * undo stack — a previously recorded `renameSheet` is gone right after them (headless
     * `visible()/addSheet()/removeSheet()` calls keep the stack, k71: it is the Designer action
     * that resets it). */
    {
      id: 'insertSheet',
      label: cm('insert'),
      menuName: 'gc.spread.contextMenu.insertSheet',
      disabled: structureLocked,
      action: () => insertSheetAt(wb, targetIndex()),
    },
    {
      id: 'deleteSheet',
      label: cm('delete'),
      menuName: 'gc.spread.contextMenu.deleteSheet',
      icon: 'ribbon-button-delete-sheet',
      disabled: structureLocked,
      action: () => deleteSheetAt(wb, targetIndex()),
    },
    {
      id: 'rename',
      label: cm('rename'),
      menuName: 'startEditSheetName',
      icon: 'context-rename-sheet',
      disabled: structureLocked,
      action: () => {
        renameInline();
      },
    },
    {
      id: 'moveCopy',
      label: cm('moveOrCopy'),
      menuName: 'sheetTabMoveOrCopy',
      disabled: structureLocked,
      action: () => d.showMoveOrCopySheet(target()),
    },
    {
      id: 'tabPosition',
      label: cm('sheetTabPosition'),
      menuName: 'gc.spread.contextMenu.changeSheetTabPosition',
      action: () => undefined,
    },
    {
      id: 'protect',
      label: target().options.isProtected
        ? cm('unprotectSheet')
        : cm('protectSheet'),
      menuName: target().options.isProtected
        ? 'unprotectSheet'
        : 'protectSheet',
      icon: 'ribbon-button-protect-sheet',
      action: () =>
        target().options.isProtected
          ? d.showUnprotectSheet(target())
          : d.showProtectSheet(target()),
    },
    {
      id: 'tabColor',
      label: cm('tabColor'),
      menuName: 'showTabColor',
      action: () => undefined,
    },
    {
      id: 'hideSheet',
      label: cm('hide'),
      menuName: 'gc.spread.contextMenu.hideSheet',
      disabled: structureLocked,
      action: () => {
        hideSheetOfTab(wb, target());
        d.invalidate();
      },
    },
    /* TASK 153 (parity gate icon-menus.spec): the trial disables Unhide when the workbook has no hidden sheet.
     * TASK 157 (`.probe/t157/k2u-tabcolor.mjs`): the trial's item is ENABLED whenever a sheet is hidden and
     * opens its "Unhide one or more sheets" dialog. `visible()` answers 1/0, so the truthiness test (not
     * `=== false`) is what the trial's state maps to. */
    {
      id: 'unhideSheet',
      label: cm('unhide'),
      menuName: 'contextMenuUnhideSheet',
      disabled: structureLocked || !wb.sheets.some((s) => !s.visible()),
      action: () => d.showUnhideSheet(),
    },
    {
      id: 'tagSheet',
      label: cm('tag'),
      menuName: 'sheetTag',
      action: () => {
        const clicked = target();
        d.showDialog('sheetTagDialog', { tag: clicked.tag() ?? '' }, (data) => {
          clicked.tag(String(data.tag ?? ''));
        });
      },
    },
  ]);
}
