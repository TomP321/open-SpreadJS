import type { PanelState } from './threaded-comment-panel-state.ts';
import type { CardSpec } from './threaded-comment-panel-state.ts';
import { ctext, icon, CHIP_CLASS } from './threaded-comment-panel-dom.ts';

export function appendEditor(
  this: PanelState,
  item: HTMLElement,
  container: HTMLElement,
  spec: CardSpec,
): void {
  const { row, col, thread, draft } = spec;
  // Reply editor (the trial shows it on resolved cards too; probe3 posted a
  // reply into a resolved thread and the thread stayed resolved).
  const editorWrap = document.createElement('div');
  editorWrap.className = 'sheetsmith-tc-editor-wrap';
  const editor = document.createElement('div');
  editor.className = 'sheetsmith-tc-editor';
  editor.setAttribute('contenteditable', 'true');
  editor.setAttribute(
    'data-placeholder',
    ctext('mentionReply', '@mention or reply'),
  );
  const buttons = document.createElement('div');
  buttons.className = 'sheetsmith-tc-editor-buttons';
  const postButton = document.createElement('button');
  postButton.type = 'button';
  postButton.className = 'sheetsmith-tc-editor-post';
  postButton.title = ctext('postComment', 'Post Comment');
  postButton.setAttribute('aria-label', ctext('postComment', 'Post Comment'));
  postButton.append(icon('post', 16));
  const cancelButton = document.createElement('button');
  cancelButton.type = 'button';
  cancelButton.className = 'sheetsmith-tc-editor-cancel';
  cancelButton.title = ctext('cancel', 'Cancel');
  cancelButton.setAttribute('aria-label', ctext('cancel', 'Cancel'));
  cancelButton.append(icon('close', 16));
  buttons.append(postButton, cancelButton);
  const mentionList = document.createElement('div');
  mentionList.className = 'sheetsmith-tc-mention-list';
  mentionList.setAttribute('role', 'listbox');
  mentionList.style.display = 'none';
  editorWrap.append(editor, buttons, mentionList);
  container.appendChild(editorWrap);

  const showButtons = (): void => buttons.classList.add('visible');
  const hideButtons = (clear?: boolean): void => {
    buttons.classList.remove('visible');
    if (clear) editor.textContent = '';
    mentionList.style.display = 'none';
  };
  editor.addEventListener('focus', showButtons);
  editor.addEventListener('input', () => {
    if (editor.textContent?.trim() || editor.querySelector(`.${CHIP_CLASS}`))
      showButtons();
    this.updateMentions(editor, mentionList, () => hideButtons(true));
  });
  editor.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.post(editor, thread, draft ? { row, col } : undefined);
    }
    if (event.key === 'Escape') hideButtons(true);
  });
  editor.addEventListener('blur', () => {
    // Trial keeps a typed draft; an empty editor just collapses the buttons.
    if (!editor.textContent?.trim() && !editor.querySelector(`.${CHIP_CLASS}`))
      hideButtons();
  });
  postButton.addEventListener('click', () =>
    this.post(editor, thread, draft ? { row, col } : undefined),
  );
  cancelButton.addEventListener('click', () => {
    if (draft) {
      this.draft = undefined;
      item.remove();
      this.updateNavigate();
      return;
    }
    hideButtons(true);
  });
}
