import {
  ctext,
  icon,
  displayName,
  CHIP_CLASS,
  trialTimestamp,
} from './threaded-comment-panel-dom.ts';
import {
  ContentType,
  userColor,
  type ThreadedComment,
} from '../threaded-comments.ts';

export function appendReplies(
  container: HTMLElement,
  thread: ThreadedComment | undefined,
  resolved: boolean,
  toggleMenu: (trigger: HTMLElement) => void,
): void {
  const repliesBox = document.createElement('div');
  repliesBox.className = 'sheetsmith-tc-replies';
  for (const reply of thread?.all() ?? []) {
    const author = reply.authorId ?? '';
    const name = displayName(author);
    const rowEl = document.createElement('div');
    rowEl.className = 'sheetsmith-tc-reply';
    rowEl.setAttribute('role', 'article');
    rowEl.setAttribute(
      'aria-label',
      ctext('replyItem', 'Threaded comment reply'),
    );
    const avatar = document.createElement('span');
    avatar.className = 'sheetsmith-tc-avatar';
    avatar.textContent = (name[0] ?? 'G').toUpperCase();
    avatar.style.background = userColor(author);
    const message = document.createElement('div');
    message.className = 'sheetsmith-tc-message';
    const top = document.createElement('div');
    top.className = 'sheetsmith-tc-message-head';
    const authorEl = document.createElement('span');
    authorEl.className = 'sheetsmith-tc-author';
    authorEl.textContent = name;
    authorEl.title = name;
    top.append(authorEl);
    if (!resolved) {
      // Active threads give every reply its own "More options" button; it
      // opens the card options menu (trial probe2: one shared card menu).
      const replySettings = document.createElement('div');
      replySettings.className =
        'sheetsmith-tc-settings sheetsmith-tc-reply-settings';
      replySettings.setAttribute('role', 'button');
      replySettings.setAttribute(
        'aria-label',
        ctext('moreOptions', 'More options'),
      );
      replySettings.title = ctext('moreOptions', 'More options');
      replySettings.setAttribute('aria-haspopup', 'true');
      replySettings.setAttribute('aria-expanded', 'false');
      replySettings.append(icon('dots', 16));
      replySettings.addEventListener('click', (event) => {
        event.stopPropagation();
        toggleMenu(replySettings);
      });
      top.append(replySettings);
    }
    message.appendChild(top);
    const text = document.createElement('div');
    text.className = 'sheetsmith-tc-text';
    for (const block of reply.message ?? []) {
      if (block.type === ContentType.mention) {
        const chip = document.createElement('span');
        chip.className = CHIP_CLASS;
        chip.dataset.userId = block.userId;
        chip.textContent = `@${displayName(block.userId)}`;
        text.appendChild(chip);
      } else if (block.type === ContentType.link) {
        const link = document.createElement('span');
        link.className = 'sheetsmith-tc-link';
        link.textContent = block.text || block.href || '';
        text.appendChild(link);
      } else {
        const span = document.createElement('span');
        span.textContent = block.value ?? '';
        text.appendChild(span);
      }
    }
    message.appendChild(text);
    const stamp = document.createElement('span');
    stamp.className = 'sheetsmith-tc-time';
    stamp.textContent = trialTimestamp(reply.createdAt);
    message.appendChild(stamp);
    rowEl.append(avatar, message);
    repliesBox.appendChild(rowEl);
  }
  container.appendChild(repliesBox);
}
