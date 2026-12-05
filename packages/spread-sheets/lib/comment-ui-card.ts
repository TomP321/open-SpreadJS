import type { ThreadedComment } from './threaded-comments.ts';
import { userColor } from './threaded-comments.ts';
import { UserManager } from './user-manager.ts';
import type { CommentUiState } from './comment-ui-state.ts';
import { ctext, el, ABSOLUTE } from './comment-ui-dom.ts';
import { cellRef } from './comment-ui-text.ts';
import { iconSvg } from './comment-ui-icons.ts';

export const commentCardMethods = {
  // ---------------------------------------------------------------- card

  showCard(row: number, col: number, focusEditor = true): void {
    const sheet = this.sheet;
    if (!sheet) return;
    // closeCard() clears pendingNewThread; a new, still empty thread card must keep it.
    const pending = this.pendingNewThread;
    this.closeCard();
    this.pendingNewThread = pending;
    this.cardCell = { row, col };
    /* TASK 146 (links-comments/NewThreadedComment): the trial anchors the editor in a
     * `gc-popup-gc-dialog1 ui-widget` container — ours reproduces the same container classes. */
    const card = el('div', 'os-thread-card gc-popup-gc-dialog1 ui-widget', {
      ...ABSOLUTE,
      width: '261px',
      background: '#ffffff',
      borderRadius: '2px',
      boxShadow:
        'rgba(0, 0, 0, 0.2) 0px 1px 16px 0px, rgb(196, 128, 203) 0px 0px 0px 3px',
      fontFamily: 'Segoe UI, Arial, sans-serif',
      fontSize: '12px',
      color: '#333',
      overflow: 'hidden',
      zIndex: '2',
    });
    card.addEventListener('pointerenter', () => {
      this.pointerInUi = true;
    });
    card.addEventListener('pointerleave', () => {
      this.pointerInUi = false;
      if (!this.pendingNewThread && !this.hasCardFocus()) this.closeCard();
    });
    card.addEventListener('pointerdown', (event) => event.stopPropagation());
    card.addEventListener('keydown', (event) => event.stopPropagation());
    const thread = sheet.threadedComments.get(row, col);
    /* TASK 146 (links-comments/NewThreadedComment): the trial shows the author header (avatar,
     * user name, cell reference) on a brand-new empty thread card too, not only after a reply. */
    if (thread && !thread.all().length)
      card.append(this.buildNewThreadHeader(thread));
    if (thread?.resolved()) card.append(this.buildResolvedHeader(thread));
    for (const reply of thread?.all() ?? [])
      card.append(
        this.buildReply(reply.authorId, reply.message, reply.createdAt, thread),
      );
    card.append(this.buildEditor(row, col, thread));
    this.ensureLayer().append(card);
    this.card = card;
    this.positionCard();
    if (focusEditor) {
      const input = card.querySelector<HTMLElement>('[contenteditable]');
      setTimeout(() => input?.focus(), 0);
    }
  },

  /** Author header of a new (reply-less) thread card, laid out like the trial's: avatar circle,
   *  bold user name, cell reference on the right. */
  buildNewThreadHeader(thread: ThreadedComment): HTMLElement {
    const authorId = UserManager.current() ?? UserManager.guestId();
    const name = UserManager._knownNameSync(authorId) || 'Guest';
    const header = el('div', 'os-thread-new-header', {
      display: 'flex',
      gap: '8px',
      padding: '8px 8px 0',
      alignItems: 'center',
    });
    const avatar = el('div', 'os-thread-avatar', {
      width: '24px',
      height: '24px',
      borderRadius: '50%',
      flex: '0 0 auto',
      background: userColor(
        UserManager._isKnown(authorId) ? authorId : UserManager.guestId(),
      ),
      color: '#fff',
      fontWeight: 'bold',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '12px',
      lineHeight: '1',
    });
    avatar.textContent = (name || '?').slice(0, 1).toUpperCase();
    const nameEl = el('span', 'os-thread-new-name', {
      fontWeight: 'bold',
      color: '#333',
    });
    nameEl.textContent = name;
    const ref = el('span', 'os-thread-new-ref', {
      color: '#999',
      fontSize: '11px',
    });
    ref.textContent = cellRef(thread.row(), thread.col());
    header.append(avatar, nameEl, el('span', '', { flex: '1' }), ref);
    return header;
  },

  buildResolvedHeader(thread: ThreadedComment): HTMLElement {
    const row = el('div', 'os-thread-resolved-bar', {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      padding: '8px 8px 0',
      color: '#333333',
      cursor: 'pointer',
    });
    row.append(iconSvg('check', 16, '#242424'));
    const title = el('span', 'os-thread-resolved-title');
    title.textContent = ctext('resolved', 'Resolved');
    row.append(title, el('span', 'os-thread-resolved-spacer', { flex: '1' }));
    row.append(
      this.svgButton('pencil', ctext('editComment', 'Edit comment'), () =>
        this.editReply(thread),
      ),
    );
    row.append(
      this.svgButton('trash', ctext('deleteThreadTip', 'Delete thread'), () =>
        this.deleteThread(),
      ),
    );
    row.addEventListener('click', (event) => {
      // The pointer originates in the card's HTML controls.
      if ((event.target as HTMLElement).closest('button')) return;
      thread.resolved(false);
      this.reopenCard();
    });
    return row;
  },

  reopenCard(): void {
    if (this.cardCell)
      this.showCard(this.cardCell.row, this.cardCell.col, false);
  },
} satisfies ThisType<CommentUiState>;
