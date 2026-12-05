import type { ThreadedComment } from './threaded-comments.ts';
import { blocksToText } from './threaded-comments.ts';
import type { CommentUiState } from './comment-ui-state.ts';
import { ctext, el, ABSOLUTE } from './comment-ui-dom.ts';
import type { IconName } from './comment-ui-icons.ts';
import { iconSvg } from './comment-ui-icons.ts';

export const commentMenuMethods = {
  showThreadMenu(event: MouseEvent, thread: ThreadedComment): void {
    const sheet = this.sheet;
    if (!sheet) return;
    const menu = el('div', 'os-thread-menu', {
      ...ABSOLUTE,
      background: '#fff',
      border: '1px solid #d1d1d1',
      borderRadius: '2px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
      padding: '2px 0',
      zIndex: '20',
      minWidth: '118px',
      whiteSpace: 'nowrap',
    });
    const item = (label: string, icon: IconName, fn: () => void) => {
      const button = el('button', 'os-thread-menu-item', {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        width: '100%',
        textAlign: 'left',
        border: 'none',
        background: 'transparent',
        padding: '5px 12px',
        font: 'inherit',
        color: '#333',
        cursor: 'pointer',
      });
      button.append(iconSvg(icon, 14, '#5b5b5b'));
      const labelEl = el('span', '');
      labelEl.textContent = label;
      button.append(labelEl);
      button.addEventListener('click', () => {
        menu.remove();
        fn();
      });
      button.addEventListener(
        'pointerenter',
        () => (button.style.background = '#f0f0f0'),
      );
      button.addEventListener(
        'pointerleave',
        () => (button.style.background = 'transparent'),
      );
      menu.append(button);
    };
    item(ctext('deleteThread', 'Delete Thread'), 'trash', () =>
      this.deleteThread(),
    );
    if (thread.resolved())
      item(ctext('reopenThread', 'Reopen Thread'), 'check', () => {
        thread.resolved(false);
        this.reopenCard();
      });
    else
      item(ctext('resolveThread', 'Resolve Thread'), 'check', () => {
        thread.resolved(true);
        this.closeCard();
      });
    this.ensureLayer().append(menu);
    const rect = this.view.root.getBoundingClientRect();
    // The menu opens from an HTML control; currentTarget has the generic EventTarget type.
    const anchor = (
      event.currentTarget as HTMLElement | undefined
    )?.getBoundingClientRect();
    const cardRight = this.card
      ? this.card.getBoundingClientRect().right
      : event.clientX + 20;
    const menuWidth = menu.offsetWidth || 118;
    const menuHeight = menu.offsetHeight || 60;
    let left = cardRight - menuWidth - rect.left - 2;
    if (left < 2) left = 2;
    let top = (anchor ? anchor.bottom : event.clientY) - rect.top + 2;
    if (top + menuHeight > this.view.viewportY + this.view.viewHeight)
      top = (anchor ? anchor.top : event.clientY) - rect.top - menuHeight - 2;
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
    const dismiss = (ev: PointerEvent) => {
      // A document pointer event targets a DOM node.
      if (!menu.contains(ev.target as Node)) {
        menu.remove();
        document.removeEventListener('pointerdown', dismiss, true);
      }
    };
    setTimeout(
      () => document.addEventListener('pointerdown', dismiss, true),
      0,
    );
  },

  editReply(thread: ThreadedComment): void {
    const sheet = this.sheet;
    if (!sheet) return;
    const replies = thread.all();
    const lastIndex = replies.length - 1;
    const input = this.card?.querySelector<HTMLElement>('[contenteditable]');
    if (!input) return;
    input.textContent = blocksToText(replies[lastIndex]?.message ?? []);
    input.dataset.editing = String(lastIndex);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  },
} satisfies ThisType<CommentUiState>;
