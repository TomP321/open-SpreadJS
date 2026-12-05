import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Worksheet } from '../core-internals.ts';
import type { ContextItem, ContextMenuState, ContextAction } from './types.ts';
import { cm } from './labels.ts';

export function appendCommentItems(
  d: Designer,
  sheet: Worksheet,
  menu: ContextMenuState,
  items: ContextItem[],
  anchor: () => void,
  run: ContextAction,
): void {
  const comment = sheet.comments.get(menu.row, menu.col);
  const thread = sheet.threadedComments.get(menu.row, menu.col);
  const commentCmd = (
    cmd: string,
    historyCmd: string,
    extra: Record<string, unknown> = {},
  ): void => {
    d.getWorkbook()
      .commandManager()
      .execute({
        cmd,
        sheetName: sheet.name(),
        row: menu.row,
        col: menu.col,
        viaDesigner: true,
        _historyCmd: historyCmd,
        ...extra,
      });
    d.invalidate();
  };
  if (thread) {
    items.push(
      {
        id: 'replyThreadedComment',
        label: cm('replyToThreadedComment'),
        menuName: 'gc.spread.editThreadedComment',
        action: run(() => d.commentUi().openThread()),
      },
      /* TASK 157 item 5 (`.probe/t157/k63-threaded.mjs`, 19.2.5 trial): the menu's Delete Threaded
       * Comment removes the thread, CLOSES the open card and records `removeThreadedComment`. */
      {
        id: 'deleteThreadedComment',
        label: cm('deleteThreadedComment'),
        menuName: 'gc.spread.contextMenu.deleteThreadedComment',
        action: () => {
          commentCmd('removeThreadedComment', 'removeThreadedComment');
          d.commentUi().deleteThread();
        },
      },
    );
  } else if (comment) {
    items.push(
      {
        id: 'editComment',
        label: cm('editComment'),
        menuName: 'gc.spread.editComment',
        action: run(() => d.commentUi().editComment()),
      },
      /* TASK 157 item 5 (`.probe/t157/k44-comment-link.mjs` C_afterDelete): the trial records the
       * menu delete as `gc.spread.contextMenu.deleteComment` and one Ctrl+Z brings the note back. */
      {
        id: 'deleteComment',
        label: cm('deleteComment'),
        menuName: 'gc.spread.contextMenu.deleteComment',
        action: () =>
          commentCmd('deleteComment', 'gc.spread.contextMenu.deleteComment'),
      },
      {
        id: 'toggleComment',
        label: cm('showHideComments'),
        menuName: 'gc.spread.contextMenu.toggleComment',
        action: () => d.commentUi().toggleComments(),
      },
      {
        id: 'formatComment',
        label: cm('formatComment'),
        menuName: 'formatComment',
        action: () => d.showFormatComment(),
      },
    );
  } else {
    items.push(
      /* TASK 157 item 5 (`.probe/t157/k63-threaded.mjs` A_afterNew): the trial records the menu's
       * New Threaded Comment as `gc.spread.contextMenu.insertThreadedComment`. */
      {
        id: 'newThreadedComment',
        label: cm('newThreadedComment'),
        menuName: 'gc.spread.insertThreadedComment',
        icon: 'context-new-threaded-comment',
        action: () => {
          anchor();
          commentCmd(
            'addThreadedComment',
            'gc.spread.contextMenu.insertThreadedComment',
          );
          d.commentUi().openThread();
        },
      },
      /* TASK 157 item 5 (`.probe/t157/k53-ribbon-comments.mjs`): the trial's Insert Comment records
       * `gc.spread.contextMenu.insertComment`; the text commit later adds `changeComment`. */
      {
        id: 'insertComment',
        label: cm('insertComment'),
        menuName: 'gc.spread.insertComment',
        icon: 'context-insert-comment',
        action: () => {
          anchor();
          commentCmd('insertComment', 'gc.spread.contextMenu.insertComment');
          d.commentUi().insertComment(); // opens the editor on the comment the command created
        },
      },
    );
  }
}
