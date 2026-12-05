import defaultData from './context-menu-data.json';
import { instanceProperties } from '../not-implemented.ts';
import { clone } from '../primitives.ts';
import { menuIcon } from './menu-icons.ts';
import { ltext } from '../localization.ts';

export interface MenuItemData {
  name?: string; text?: string; command?: string | ((...args: unknown[]) => unknown); disable?: boolean;
  iconClass?: string; group?: string; subMenu?: MenuItemData[]; type?: string; workArea?: string;
  visible?: boolean; menuContent?: string; status?: unknown; placeholder?: string; commandOptions?: unknown;
  itemClass?: string; title?: string; needKeepFocus?: boolean; metaData?: object;
}
/** Built-in (English) menu texts, keyed by menu item name. */
const builtInMenuData: MenuItemData[] = defaultData;
const menuDefaults = new Map<string, string>(
  builtInMenuData.flatMap((item): [string, string][] =>
    item.name && item.text
      ? [[item.name, item.text], ...(item.subMenu ?? []).flatMap((sub): [string, string][] => sub.name && sub.text ? [[sub.name, sub.text]] : [])]
      : []),
);
/**
 * Culture-localised caption for a menu item. The item's built-in English text
 * doubles as the fallback; an item whose text was customised through
 * `contextMenu.menuData` keeps that text, exactly like the reference keeps the
 * author's override instead of its language pack.
 */
export function menuText(item: MenuItemData): string {
  const text = item.text ?? '';
  if (!item.name) return text;
  const localized = ltext(`contextMenu.${item.name}`, text);
  if (menuDefaults.get(item.name) !== undefined && text !== menuDefaults.get(item.name)) return text;
  return localized;
}
/** Creates the DOM for context-menu entries and provides hooks for command arguments. */
export class MenuView {
  private height?: number;
  private scrolling?: boolean;
  /** Stores a height in CSS pixels; the current menu renderer does not enforce it. */
  maxHeight(value?: number): number | void { if (value === undefined) return this.height; this.height = value; }
  /** Stores the scrolling preference; the current menu renderer does not apply it. */
  scrollable(value?: boolean): boolean | void { if (value === undefined) return this.scrolling; this.scrolling = value; }
  /** Returns the entry’s commandOptions; override to derive arguments from the host or event. */
  getCommandOptions(item: MenuItemData, _host: object, _event: object): unknown { return item.commandOptions; }
  /** Builds an unattached menu entry with localized text, disabled state and submenu affordance. */
  createMenuItemElement(item: MenuItemData): HTMLElement {
    const element = document.createElement('div');
    element.className = `gc-ui-contextmenu-menuitem ${item.itemClass ?? ''}`;
    if (item.type === 'separator') {
      element.className = 'gc-ui-contextmenu-nonselective-menuitem';
      const separator = document.createElement('div'); separator.className = 'gc-ui-contextmenu-separator'; separator.setAttribute('role', 'separator'); element.append(separator); return element;
    }
    const content = document.createElement('div');
    content.className = 'gc-ui-contextmenu-menuitem-content';
    content.setAttribute('role', 'menuitem'); content.tabIndex = item.disable ? -1 : 0;
    content.setAttribute('aria-disabled', String(!!item.disable));
    if (item.disable) element.classList.add('gc-ui-contextmenu-disabled');
    const icon = document.createElement('span'); icon.className = `gc-ui-contextmenu-icon ${item.iconClass ?? ''}`;
    if (item.iconClass) icon.append(menuIcon(item.iconClass, item.group ? 24 : 16));
    const text = document.createElement('span'); text.className = 'gc-ui-contextmenu-text'; text.textContent = menuText(item);
    content.append(icon, text); element.append(content);
    if (item.title) content.title = item.title;
    if (item.subMenu) { content.setAttribute('aria-haspopup', 'true'); content.setAttribute('aria-expanded', 'false'); const arrow = document.createElement('span'); arrow.className = 'opensheets-menu-arrow'; content.append(arrow); }
    if (item.type === 'groupHeader') { content.classList.add('gc-ui-contextmenu-group-header'); content.removeAttribute('role'); content.tabIndex = -1; }
    return element;
  }
}
/** Per-workbook menu configuration; customize workbook.contextMenu.menuData or its MenuView before opening the menu. */
export class ContextMenu {
  /** Editable menu definitions, independently cloned for each instance. */
  menuData: MenuItemData[] = clone(builtInMenuData);
  menuView = new MenuView();
  /** Hook called after context filtering; return true to suppress the built-in menu. The default returns false. */
  onOpenMenu(_menuData: MenuItemData[], _itemsDataForShown: MenuItemData[], _hitInfo: object, _spread: object): boolean { return false; }
}
/** Drop redundant separators after context filtering, as the reference does. */
// TASK 102: declared data properties; the instances store the arrays themselves.
instanceProperties(ContextMenu, 'menuData', 'menuView');

export { compactMenu, renderMenu } from './context-menu-render.ts';
