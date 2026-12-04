import { DESIGNER_MENU_ENTRIES, type DesignerMenuItemData } from './context-menu-registry/entries.ts';
export { DESIGNER_MENU_ENTRIES } from './context-menu-registry/entries.ts';
export type { DesignerMenuItemData } from './context-menu-registry/entries.ts';

/** Default (registry) English text per item name — top level and sub menus, for the "was it customized?" test. */
const registryTexts = new Map<string, string>();
for (const e of DESIGNER_MENU_ENTRIES) {
  for (const item of [e, ...(e.subMenu ?? [])]) {
    if (item.name && typeof item.text === 'string' && !registryTexts.has(item.name)) registryTexts.set(item.name, item.text);
  }
}
/** Registry text of a menu item name (undefined when the name is not part of the registry). */
export function designerMenuDefaultText(name: string): string | undefined {
  return registryTexts.get(name);
}

/**
 * Register the Designer's menu entries on a workbook, the way the reference Designer does:
 * a pristine (or core-default) `menuData` is replaced with the Designer's own 127-entry list;
 * once the Designer has installed its list the call only re-adds entries that were never added,
 * so app customizations (`text`, `disable`) and removals of OTHER entries survive re-inits.
 */
export function installDesignerMenuData(menu: { menuData: DesignerMenuItemData[] }): void {
  if (!menu || !Array.isArray(menu.menuData)) return;
  // Sentinel: a name the core's own defaults never carry (some designer entries legitimately
  // share a name with a core entry, e.g. the gc.spread.contextMenu.* ones).
  const installed = menu.menuData.some((i) => i.name === 'contextMenuCut');
  if (!installed) {
    menu.menuData.length = 0;
    for (const entry of DESIGNER_MENU_ENTRIES) menu.menuData.push(JSON.parse(JSON.stringify(entry)));
    return;
  }
  const names = new Set(menu.menuData.map((i) => i.name).filter(Boolean));
  for (const entry of DESIGNER_MENU_ENTRIES) {
    if (entry.name && !names.has(entry.name)) menu.menuData.push(JSON.parse(JSON.stringify(entry)));
  }
}
