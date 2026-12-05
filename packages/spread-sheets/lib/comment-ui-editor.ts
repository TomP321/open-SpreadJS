import type { ThreadedComment } from './threaded-comments.ts';
import type { CommentUiState } from './comment-ui-state.ts';
import { ctext, el } from './comment-ui-dom.ts';
import { iconSvg } from './comment-ui-icons.ts';
import { ensureEditorStyles } from './comment-ui-editor-styles.ts';

export const commentEditorMethods = {
  buildEditor(row: number, col: number, thread?: ThreadedComment): HTMLElement {
    ensureEditorStyles();
    const editor = el('div', 'os-thread-editor', {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
      padding: '6px 8px 8px',
    });
    const input = el('div', 'editor-input', {
      minHeight: '22px',
      maxHeight: '88px',
      overflowY: 'auto',
      outline: 'none',
      position: 'relative',
      border: '1px solid #d0d0d0',
      borderRadius: '2px',
      padding: '4px 6px',
      font: 'inherit',
      color: '#333',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      lineHeight: '16px',
    });
    input.setAttribute('contenteditable', 'true');
    // The placeholder is a CSS ::before visual (ensureEditorStyles): never editable content,
    // never counted by syncPostState()/post(), and it cannot swallow the first keypress.
    /* TASK 107: the trial's composer keeps the "new comment" wording while the thread it created
     * has no replies yet (the thread object exists from the moment New is clicked). */
    input.dataset.placeholder =
      thread && thread.all().length
        ? ctext('mentionReply', '@mention or reply')
        : ctext('mentionComment', '@mention or comment');
    const refreshPlaceholder = (): void => {
      const text = input.textContent ?? '';
      // Browsers leave <br> or empty text nodes after backspacing to nothing; restore a
      // truly empty element so the placeholder reappears and textContent stays clean.
      if (text === '' && input.childNodes.length > 0) input.innerHTML = '';
      if (text === '') input.dataset.osEmpty = '1';
      else delete input.dataset.osEmpty;
    };
    input.addEventListener('keydown', (event) => {
      event.stopPropagation();
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        this.post(row, col, input, thread);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        if (input.textContent?.trim()) {
          input.textContent = '';
          delete input.dataset.editing;
          refreshPlaceholder();
          syncPostState();
        } else this.closeCard();
      }
    });
    const buttons = el('div', 'os-thread-editor-buttons', {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '8px',
    });
    const post = el('button', 'os-thread-post', {
      width: '42px',
      height: '20px',
      border: 'none',
      borderRadius: '2px',
      background: 'rgb(33, 115, 70)',
      color: '#fff',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0',
      flex: '0 0 auto',
    });
    const syncPostState = (): void => {
      const empty = !(input.textContent ?? '').trim();
      post.toggleAttribute('disabled', empty);
      post.style.opacity = empty ? '0.55' : '1';
      post.style.cursor = empty ? 'not-allowed' : 'pointer';
    };
    input.addEventListener('input', () => {
      refreshPlaceholder();
      syncPostState();
    });
    refreshPlaceholder();
    syncPostState();
    const plane = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    plane.setAttribute('width', '16');
    plane.setAttribute('height', '16');
    plane.setAttribute('viewBox', '0 0 16 16');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('fill', 'currentColor');
    path.setAttribute(
      'd',
      'M1.5 1.7 14.5 8 8.6 9.6 6.8 15 4.9 10 1.5 1.7Zm2.1 2.6 3.2 3.7-.1 2.2 3.6-2-6.7-3.9Z',
    );
    plane.append(path);
    post.append(plane);
    post.addEventListener('click', () => this.post(row, col, input, thread));
    const cancel = el('button', 'os-thread-cancel', {
      width: '42px',
      height: '20px',
      border: 'none',
      background: 'transparent',
      color: '#333',
      cursor: 'pointer',
      padding: '0',
      flex: '0 0 auto',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    });
    cancel.title = ctext('cancel', 'Cancel');
    cancel.append(iconSvg('close', 14, '#333333'));
    cancel.addEventListener('click', () => {
      delete input.dataset.editing;
      input.textContent = '';
      refreshPlaceholder();
      syncPostState();
      /* TASK 107: the composer closes on Cancel even though the (still empty) thread the trial
       * created stays in the sheet. */
      if (this.pendingNewThread && (!thread || !thread.all().length))
        this.closeCard();
      this.pendingNewThread = false;
    });
    buttons.append(post, cancel);
    editor.append(input, buttons);
    return editor;
  },
} satisfies ThisType<CommentUiState>;
