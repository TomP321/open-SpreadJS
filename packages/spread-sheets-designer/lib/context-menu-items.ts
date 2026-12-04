/**
 * Data source for the Designer's context menus. Reproduces the reference
 * product's entries, order, submenu flags and disabled state per work area
 * (entries collected black-box in .probe/t6/OFFICIAL-MENUS.md).
 */
export type { ContextSubItem } from './context-menu-items/types.ts';
export type { ContextItem } from './context-menu-items/types.ts';
export type { ContextMenuState } from './context-menu-items/types.ts';
export { applyMenuData } from './context-menu-items/menu-data.ts';
export { tableAt } from './context-menu-items/table-menu.ts';
export { insertSheetAt } from './context-menu-items/sheet-tab.ts';
export { deleteSheetAt } from './context-menu-items/sheet-tab.ts';
export { hideSheetOfTab } from './context-menu-items/sheet-tab.ts';
export { buildContextItems } from './context-menu-items/build.ts';
