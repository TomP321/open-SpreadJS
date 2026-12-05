import type { Designer } from '../designer.ts';
import type { CommentUiFacade } from '../designer-api.ts';
import { activeSheet } from '../commands/actions.ts';
import { internals, legacyCommentsOf } from '../core-internals.ts';

export function designerCommentUi(designer: Designer): CommentUiFacade {
  const view = internals(activeSheet(designer))._view?.();
  const ui = view?.interaction?.commentUi;
  const noop = (): undefined => undefined;
  return (
    ui ?? {
      openThread: noop,
      insertComment: noop,
      editComment: noop,
      deleteThread: noop,
      toggleComments: noop,
      stepThread: noop,
      commit: noop,
    }
  );
}

export function designerNavigateComment(
  designer: Designer,
  direction: number,
): void {
  const sheet = activeSheet(designer);
  const comments = legacyCommentsOf(sheet);
  comments.sort(
    (a, b) => a.rowIndex() - b.rowIndex() || a.colIndex() - b.colIndex(),
  );
  if (!comments.length) return;
  designer._commentIndex =
    (designer._commentIndex + direction + comments.length) % comments.length;
  const comment = comments[designer._commentIndex];
  sheet.setSelection(comment.rowIndex(), comment.colIndex(), 1, 1);
  designer.invalidate();
}
