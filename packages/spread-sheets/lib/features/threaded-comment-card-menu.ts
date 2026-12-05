import type { PanelState } from './threaded-comment-panel-state.ts';
import { ctext, icon } from './threaded-comment-panel-dom.ts';
import type { ThreadedComment } from '../threaded-comments.ts';

export function createCardMenu(
  this: PanelState,
  settings: HTMLElement,
  row: number,
  col: number,
  thread: ThreadedComment | undefined,
): HTMLElement {
  // Card options menu (trial order: Delete Thread, Resolve Thread; the same
  // menu serves active and resolved cards — probe3 resolvedMenuItems).
  const menu = document.createElement('div');
  menu.className = 'sheetsmith-tc-menu-items sheetsmith-tc-menu';
  menu.setAttribute('role', 'menu');
  menu.setAttribute(
    'aria-label',
    ctext('optionsMenu', 'Threaded comment options menu'),
  );
  const menuItem = (
    labelKey: string,
    fallback: string,
    glyph: 'close' | 'check',
    action: () => void,
  ): HTMLElement => {
    const rowItem = document.createElement('div');
    rowItem.className = 'sheetsmith-tc-menu-item';
    rowItem.setAttribute('role', 'menuitem');
    rowItem.setAttribute('aria-label', ctext(labelKey, fallback));
    rowItem.append(
      icon(glyph, 16),
      Object.assign(document.createElement('span'), {
        textContent: ctext(labelKey, fallback),
      }),
    );
    rowItem.addEventListener('click', (event) => {
      event.stopPropagation();
      menu.classList.remove('open');
      settings.setAttribute('aria-expanded', 'false');
      action();
    });
    return rowItem;
  };
  menu.append(
    menuItem('deleteThread', 'Delete Thread', 'close', () => {
      this.manager()?.remove(row, col);
      this.render();
    }),
    menuItem('resolveThread', 'Resolve Thread', 'check', () => {
      thread?.resolved(!thread.resolved());
      this.render();
    }),
  );
  return menu;
}

export function toggleCardMenu(
  container: HTMLElement,
  trigger: HTMLElement,
  target: HTMLElement,
): void {
  const open = !target.classList.contains('open');
  target.classList.toggle('open', open);
  trigger.setAttribute('aria-expanded', String(open));
  for (const other of Array.from(
    container.querySelectorAll<HTMLElement>('.sheetsmith-tc-settings'),
  ))
    if (other !== trigger) other.setAttribute('aria-expanded', 'false');
}
