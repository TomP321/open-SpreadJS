import { menuIcon } from './menu-icons.ts';
import { resolveColor } from '../colors.ts';

export function filterMenuControls(root: HTMLElement) {
  const row = (
    label: string,
    icon?: string,
    action?: () => void,
    disabled = false,
  ) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sheetsmith-filter-command';
    const caption = document.createElement('span');
    caption.textContent = label;
    button.append(caption);
    button.disabled = disabled;
    button.setAttribute('role', 'menuitem');
    if (icon) {
      const canvas = menuIcon(
        icon,
        /clear|filter|listCheck/i.test(icon) ? 18 : 16,
        disabled,
      );
      if (canvas.width / (window.devicePixelRatio || 1) === 18)
        canvas.classList.add('sheetsmith-filter-icon-18');
      button.prepend(canvas);
    }
    if (action) button.addEventListener('click', action);
    root.append(button);
    return button;
  };
  const submenu = (
    button: HTMLButtonElement,
    items: {
      label: string;
      action: () => void;
      color?: string;
      heading?: string;
    }[],
  ) => {
    button.classList.add('sheetsmith-filter-has-submenu');
    const menu = document.createElement('div');
    menu.className = 'sheetsmith-filter-submenu';
    menu.setAttribute('role', 'menu');
    menu.style.top = `${button.offsetTop}px`;
    let heading = '';
    for (const item of items) {
      if (item.heading && item.heading !== heading) {
        heading = item.heading;
        menu.classList.add('sheetsmith-filter-color-menu');
        const caption = document.createElement('div');
        caption.className = 'sheetsmith-filter-color-caption';
        caption.textContent = heading;
        menu.append(caption);
      }
      const b = document.createElement('div');
      b.className = 'sheetsmith-filter-command';
      b.tabIndex = 0;
      b.setAttribute('role', 'menuitem');
      const caption = document.createElement('span');
      caption.textContent = item.label;
      b.append(caption);
      b.addEventListener('click', item.action);
      if (item.heading) b.classList.add('sheetsmith-filter-color-row');
      if (item.color) {
        const swatch = document.createElement('span');
        swatch.className = 'sheetsmith-filter-swatch';
        swatch.style.background = resolveColor(item.color);
        b.prepend(swatch);
      }
      menu.append(b);
    }
    // The trial renders its filter submenus in the viewport layer. Besides the
    // exact geometry this keeps Chromium's LCD text rendering on the same layer
    // as the reference (fixed layers are not composited with grayscale text).
    const place = () => {
      const r = button.getBoundingClientRect(),
        left = root.getBoundingClientRect().left + root.clientWidth;
      menu.style.left = `${left}px`;
      menu.style.top = `${r.top}px`;
      menu.style.display = 'block';
      const height = menu.offsetHeight;
      if (r.top + height > window.innerHeight - 5)
        menu.style.top = `${Math.max(5, window.innerHeight - height - 5)}px`;
    };
    button.addEventListener('pointerenter', () => {
      root
        .querySelectorAll<HTMLElement>('.sheetsmith-filter-submenu')
        .forEach((e) => (e.style.display = 'none'));
      if (!button.disabled) {
        place();
        menu.style.display = 'block';
      }
    });
    button.addEventListener('click', () => {
      if (!button.disabled) {
        place();
        menu.style.display = 'block';
      }
    });
    button.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' && !button.disabled) {
        e.preventDefault();
        place();
        menu.style.display = 'block';
        menu.querySelector<HTMLElement>('[role=menuitem]')?.focus();
      }
    });
    root.append(menu);
  };
  return { row, submenu };
}
