import type { ThreadedComment } from './threaded-comments.ts';
import { UserManager } from './user-manager.ts';
import type { CommentUiState } from './comment-ui-state.ts';
import { el } from './comment-ui-dom.ts';
import { typedTextToBlocks } from './comment-ui-text.ts';
import type { IconName } from './comment-ui-icons.ts';
import { iconSvg } from './comment-ui-icons.ts';

export const commentPostMethods = {
  post(
    row: number,
    col: number,
    input: HTMLElement,
    thread?: ThreadedComment,
  ): void {
    const sheet = this.sheet;
    if (!sheet) return;
    const fullText = (input.textContent ?? '').replace(/\u00a0/g, ' ');
    const editingIndex =
      input.dataset.editing !== undefined
        ? Number(input.dataset.editing)
        : undefined;
    if (!fullText.trim()) return;
    const message = typedTextToBlocks(fullText);
    let target = thread ?? sheet.threadedComments.get(row, col);
    if (!target) target = sheet.threadedComments.add(row, col) ?? undefined;
    if (target) {
      if (editingIndex !== undefined && target.get(editingIndex))
        target.set(editingIndex, {
          message,
          createdAt: new Date(),
          authorId:
            target.get(editingIndex)?.authorId ?? UserManager.current() ?? '',
        });
      else
        target.add({
          message,
          createdAt: new Date(),
          authorId: UserManager.current() ?? '',
        });
      if (target.resolved()) target.resolved(false);
    }
    this.pendingNewThread = false;
    this.showCard(row, col, false);
    void row;
    void col;
  },

  svgButton(
    name: IconName,
    title: string,
    onClick: (event: MouseEvent) => void,
  ): HTMLElement {
    const button = el('button', 'os-thread-icon', {
      border: 'none',
      background: 'transparent',
      cursor: 'pointer',
      color: '#5b5b5b',
      width: '18px',
      height: '18px',
      padding: '0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flex: '0 0 auto',
    });
    button.title = title;
    button.append(iconSvg(name, 16, '#5b5b5b'));
    button.addEventListener('pointerdown', (event) => event.stopPropagation());
    button.addEventListener('click', onClick);
    return button;
  },

  hasCardFocus(): boolean {
    if (!this.card) return false;
    const active =
      this.view.root.getRootNode() instanceof Document
        ? document.activeElement
        : null;
    return !!(active && this.card.contains(active));
  },

  closeCard(): void {
    this.card?.remove();
    this.card = undefined;
    this.cardCell = undefined;
    this.pendingNewThread = false;
  },

  positionCard(): void {
    if (!this.card || !this.cardCell) return;
    const pos = this.cellPos(this.cardCell.row, this.cardCell.col);
    if (!pos) return;
    let left = pos.x + pos.w + 4;
    let top = pos.y - 6;
    const cardHeight = this.card.offsetHeight || 110;
    if (left + 265 > this.view.viewportX + this.view.viewWidth)
      left = Math.max(this.view.viewportX, pos.x - 265);
    if (top + cardHeight > this.view.viewportY + this.view.viewHeight)
      top = Math.max(
        this.view.viewportY,
        this.view.viewportY + this.view.viewHeight - cardHeight - 4,
      );
    this.card.style.left = `${left}px`;
    this.card.style.top = `${top}px`;
  },
} satisfies ThisType<CommentUiState>;
