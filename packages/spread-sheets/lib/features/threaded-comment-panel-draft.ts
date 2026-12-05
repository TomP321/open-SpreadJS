import type { PanelState } from './threaded-comment-panel-state.ts';
import { CHIP_CLASS } from './threaded-comment-panel-dom.ts';
import {
  ContentType,
  type IContentBlock,
  type ThreadedComment,
} from '../threaded-comments.ts';
import { UserManager } from '../user-manager.ts';

/** Read the editor DOM (text nodes + mention chips) back into content blocks. */
function editorBlocks(editor: HTMLElement): IContentBlock[] {
  const blocks: IContentBlock[] = [];
  let pending = '';
  const flush = () => {
    if (pending) {
      blocks.push({ type: ContentType.text, value: pending });
      pending = '';
    }
  };
  for (const node of Array.from(editor.childNodes)) {
    if (node.nodeType === 3) pending += node.textContent ?? '';
    else if (
      node instanceof HTMLElement &&
      node.classList.contains(CHIP_CLASS)
    ) {
      flush();
      const userId = node.dataset.userId ?? '';
      if (userId) blocks.push({ type: ContentType.mention, userId });
    } else if (node instanceof HTMLElement && node.tagName === 'BR')
      pending += '\n';
  }
  flush();
  return blocks;
}

export function openDraftCard(this: PanelState): void {
  if (!this.wb) return;
  const sheet = this.wb.getActiveSheet();
  const row = sheet.getActiveRowIndex();
  const col = sheet.getActiveColumnIndex();
  const existing = this.listElement?.querySelector<HTMLElement>(
    `[data-row="${row}"][data-col="${col}"]`,
  );
  if (existing) {
    existing.querySelector<HTMLElement>('.sheetsmith-tc-editor')?.focus();
    return;
  }
  if (this.draft) this.draft.element.remove();
  const element = this.buildCard({ row, col, thread: undefined, draft: true });
  this.draft = { row, col, element };
  this.listElement?.appendChild(element);
  element.querySelector<HTMLElement>('.sheetsmith-tc-editor')?.focus();
  this.updateNavigate();
}

export function postComment(
  this: PanelState,
  editor: HTMLElement,
  thread: ThreadedComment | undefined,
  draft: { row: number; col: number } | undefined,
): void {
  const blocks = editorBlocks(editor);
  const hasText = blocks.some(
    (block) =>
      block.type !== ContentType.text || String(block.value ?? '').trim(),
  );
  if (!hasText) {
    editor.textContent = '';
    this.hideButtons(editor);
    return;
  }
  const authorId = UserManager.current() ?? UserManager.guestId() ?? '';
  const reply = { message: blocks, createdAt: new Date(), authorId };
  if (thread) thread.add(reply);
  else if (draft) this.manager()?.add(draft.row, draft.col, [reply]);
  this.draft = undefined;
  this.render();
}

export function hideEditorButtons(this: PanelState, editor: HTMLElement): void {
  const buttons = editor.parentElement?.querySelector<HTMLElement>(
    '.sheetsmith-tc-editor-buttons',
  );
  buttons?.classList.remove('visible');
}
