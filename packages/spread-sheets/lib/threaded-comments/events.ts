import { Events } from '../events.ts';
import type { JsonRecord } from '../serialization.ts';
import { ContentType, type IContentBlock } from './types.ts';
import type { ThreadedComment } from './thread.ts';
import type { ThreadedCommentManager } from './manager.ts';
import { managerState } from './state.ts';

export function changingArgs(
  manager: ThreadedCommentManager,
  thread: ThreadedComment,
  propertyName: string,
  replyIndex: number,
  newValue: unknown,
  oldValue: unknown,
): JsonRecord {
  const state = managerState(manager);
  return {
    sheet: state.sheet,
    sheetName: state.sheet?.name() ?? '',
    threadedComment: thread,
    propertyName,
    row: thread.row(),
    col: thread.col(),
    replyIndex,
    newValue,
    oldValue,
    cancel: false,
  };
}

export function cellArgs(
  manager: ThreadedCommentManager,
  row: number,
  col: number,
  thread: ThreadedComment | undefined,
  propertyName: string,
): JsonRecord {
  const state = managerState(manager);
  return {
    sheet: state.sheet,
    sheetName: state.sheet?.name() ?? '',
    threadedComment: thread,
    propertyName,
    row,
    col,
  };
}

export function notifyMentions(
  manager: ThreadedCommentManager,
  blocks: IContentBlock[],
  thread: ThreadedComment,
): void {
  const state = managerState(manager);
  const mentions = (blocks ?? [])
    .filter((block) => block.type === ContentType.mention)
    .map((block) => block.userId);
  if (!mentions.length) return;
  const sheet = state.sheet;
  if (!sheet) return;
  const args = {
    sheet,
    sheetName: sheet.name(),
    threadedComment: thread,
    row: thread.row(),
    col: thread.col(),
    userList: mentions,
  };
  sheet._emit(Events.UserMentioning, args);
  for (const userId of mentions) {
    sheet._emit(Events.UserMentioned, {
      sheet,
      sheetName: sheet.name(),
      threadedComment: thread,
      row: thread.row(),
      col: thread.col(),
      userId,
    });
  }
}
