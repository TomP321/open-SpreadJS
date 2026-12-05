import type { ThreadedComment, IContentBlock } from './threaded-comments.ts';
import { ContentType, userColor } from './threaded-comments.ts';
import { UserManager } from './user-manager.ts';
import type { CommentUiState } from './comment-ui-state.ts';
import { ctext, el } from './comment-ui-dom.ts';
import { formatTime, cellRef } from './comment-ui-text.ts';

export const commentReplyMethods = {
  buildReply(
    authorId: string,
    message: IContentBlock[],
    createdAt: Date,
    thread: ThreadedComment | undefined,
  ): HTMLElement {
    const name = UserManager._knownNameSync(authorId);
    const reply = el('div', 'os-thread-reply', {
      display: 'flex',
      gap: '8px',
      padding: '8px 8px 6px',
      alignItems: 'flex-start',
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
    const body = el('div', 'os-thread-reply-body', {
      flex: '1',
      minWidth: '0',
    });
    const header = el('div', 'os-thread-reply-header', {
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
    });
    const nameEl = el('span', 'os-thread-reply-name', {
      fontWeight: 'bold',
      color: '#333',
    });
    nameEl.textContent = name;
    header.append(nameEl, el('span', '', { flex: '1' }));
    if (thread) {
      const ref = el('span', 'os-thread-reply-ref', {
        color: '#999',
        fontSize: '11px',
      });
      ref.textContent = cellRef(thread.row(), thread.col());
      header.append(ref);
      if (!thread.resolved()) {
        const gear = this.svgButton(
          'gear',
          ctext('commentOptions', 'Comment options'),
          (event) => this.showThreadMenu(event, thread),
        );
        header.append(gear);
      }
    }
    const text = el('div', 'os-thread-reply-text', {
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      marginTop: '2px',
    });
    for (const block of message) {
      if (block.type === ContentType.mention) {
        const pill = el('span', 'os-thread-mention', { color: '#2680c2' });
        pill.textContent = `@${UserManager._knownNameSync(block.userId)}`;
        text.append(pill);
      } else if (block.type === ContentType.link)
        text.append(block.text ?? block.href ?? '');
      else text.append(document.createTextNode(block.value ?? ''));
    }
    if (thread) {
      text.style.cursor = 'default';
      text.addEventListener('dblclick', () => this.editReply(thread));
    }
    const time = el('div', 'os-thread-reply-time', {
      color: '#999',
      fontSize: '11px',
      marginTop: '4px',
    });
    time.textContent = formatTime(createdAt);
    body.append(header, text, time);
    reply.append(avatar, body);
    return reply;
  },
} satisfies ThisType<CommentUiState>;
