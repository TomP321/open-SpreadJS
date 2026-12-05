import {
  type ContextMenu,
  type MenuItemData,
  menuText,
} from './context-menu.ts';

export function compactMenu(items: MenuItemData[]): MenuItemData[] {
  return items.filter(
    (item, i) =>
      item.type !== 'separator' ||
      (i > 0 &&
        items.slice(i + 1).some((next) => next.type !== 'separator') &&
        items[i - 1].type !== 'separator'),
  );
}
export function renderMenu(
  menu: ContextMenu,
  items: MenuItemData[],
  execute: (item: MenuItemData, host: HTMLElement, event: Event) => void,
): HTMLElement {
  const root = document.createElement('div');
  root.className = 'gc-contextmenu gc-ui-contextmenu-container';
  root.setAttribute('role', 'menu');
  root.tabIndex = -1;
  let group: HTMLElement | undefined;
  for (const item of items) {
    if (item.visible === false) continue;
    const element = menu.menuView.createMenuItemElement(item);
    if (item.type === 'groupHeader') {
      group = document.createElement('div');
      group.className = 'gc-ui-contextmenu-groupitems-container';
      element.append(group);
    }
    if (item.group && group) {
      element.classList.add('gc-ui-contextmenu-groupitem');
      element.title = menuText(item);
      element.querySelector('.gc-ui-contextmenu-text')?.remove();
      group.append(element);
    } else root.append(element);
    if (item.type === 'separator' || item.type === 'groupHeader') continue;
    const content =
      element.querySelector<HTMLElement>('[role=menuitem]') ?? element;
    if (item.subMenu) {
      const sub = renderMenu(menu, item.subMenu, execute);
      sub.classList.add('sheetsmith-submenu');
      sub.style.display = 'none';
      element.append(sub);
      const open = () => {
        if (item.disable) return;
        sub.style.display = '';
        content.setAttribute('aria-expanded', 'true');
      };
      element.addEventListener('pointerenter', open);
      element.addEventListener('pointerleave', () => {
        sub.style.display = 'none';
        content.setAttribute('aria-expanded', 'false');
      });
      content.addEventListener('click', open);
      content.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          e.stopPropagation();
          open();
          sub
            .querySelector<HTMLElement>('[role=menuitem][aria-disabled=false]')
            ?.focus();
        }
      });
    } else
      content.addEventListener('click', (e) => {
        if (!item.disable) execute(item, element, e);
      });
  }
  root.addEventListener('keydown', (event) => {
    if (
      !['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(event.key)
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    const entries = [
      ...root.querySelectorAll<HTMLElement>(
        '[role=menuitem][aria-disabled=false]',
      ),
    ].filter((el) => el.closest('[role=menu]') === root && el.offsetParent);
    const activeElement = document.activeElement;
    const current = entries.findIndex((entry) => entry === activeElement);
    if (event.key === 'Enter' || event.key === ' ') entries[current]?.click();
    else {
      let nextIndex: number;
      switch (event.key) {
        case 'Home':
          nextIndex = 0;
          break;
        case 'End':
          nextIndex = entries.length - 1;
          break;
        default:
          nextIndex =
            (current + (event.key === 'ArrowUp' ? -1 : 1) + entries.length) %
            entries.length;
      }
      entries[nextIndex]?.focus();
    }
  });
  return root;
}
