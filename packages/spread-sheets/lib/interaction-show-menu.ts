import type { InteractionState } from './interaction-state.ts';
export const interactionShowMenuMethods = {
  showMenu(x: number, y: number, items: [string, () => void][]): void {
    this.closeMenu();
    const menu = document.createElement('div');
    menu.className = 'gc-contextmenu gc-ui-contextmenu-container';
    menu.setAttribute('role', 'menu');
    Object.assign(menu.style, {
      left: `${Math.min(x, this.view.width - 180) + this.view.viewportX}px`,
      top: `${Math.min(y, this.view.height - 40 - items.length * 26) + this.view.viewportY}px`,
    });
    for (const [label, action] of items) {
      const item = document.createElement('button');
      item.textContent = label;
      item.className =
        'gc-contextmenu-menuitem gc-ui-contextmenu-menuitem gc-ui-contextmenu-menuitem-content gc-ui-contextmenu-text';
      item.setAttribute('role', 'menuitem');
      item.addEventListener('click', () => {
        this.closeMenu();
        action();
        this.view.schedule();
      });
      menu.append(item);
    }
    this.view.root.append(menu);
    this.menu = menu;
  },
} satisfies ThisType<InteractionState>;
