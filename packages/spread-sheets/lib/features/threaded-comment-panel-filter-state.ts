import type { PanelState } from './threaded-comment-panel-state.ts';
import {
  ContentType,
  ThreadedCommentFilterType,
  type ThreadedComment,
} from '../threaded-comments.ts';
import { UserManager } from '../user-manager.ts';

export function filteredThreads(this: PanelState): ThreadedComment[] {
  const threads = this.manager()?.all() ?? [];
  const me = UserManager.current();
  return threads.filter((thread) => {
    if (
      (this.filter & ThreadedCommentFilterType.ActiveOnly) !== 0 &&
      thread.resolved()
    )
      return false;
    if (
      (this.filter & ThreadedCommentFilterType.ResolvedOnly) !== 0 &&
      !thread.resolved()
    )
      return false;
    if ((this.filter & ThreadedCommentFilterType.MentionsMe) !== 0) {
      if (!me) return false;
      const mentioned = thread
        .all()
        .some((reply) =>
          (reply.message ?? []).some(
            (block) =>
              block.type === ContentType.mention && block.userId === me,
          ),
        );
      if (!mentioned) return false;
    }
    return true;
  });
}

export function updateFilterUi(this: PanelState): void {
  const kinds: [ThreadedCommentFilterType, HTMLElement | undefined][] = [];
  if (this.dropdown) {
    const rows = [
      ...this.dropdown.querySelectorAll<HTMLElement>(
        '.sheetsmith-tc-filter-option',
      ),
    ].slice(1);
    kinds.push(
      [ThreadedCommentFilterType.MentionsMe, rows[0]],
      [ThreadedCommentFilterType.ActiveOnly, rows[1]],
      [ThreadedCommentFilterType.ResolvedOnly, rows[2]],
    );
  }
  let active = 0;
  for (const [kind, row] of kinds) {
    const on = (this.filter & kind) !== 0;
    if (row) {
      row.setAttribute('aria-checked', String(on));
      const box = row.querySelector('.sheetsmith-tc-filter-checkbox');
      if (box) box.classList.toggle('checked', on);
    }
    if (on) active++;
  }
  if (this.badgeElement) {
    this.badgeElement.textContent = active > 0 ? String(active) : '';
    this.badgeElement.style.display = active > 0 ? '' : 'none';
  }
}
