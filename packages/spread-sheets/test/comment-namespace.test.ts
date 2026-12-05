import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Comments, ThreadedComments, MentionContextType, Workbook } =
  GC.Spread.Sheets;

it('uses the public comment state codes to store distinct interaction states', () => {
  const note = new Comments.Comment('review');
  expect(note.commentState()).toBe(Comments.CommentState.normal);
  note.commentState(Comments.CommentState.active);
  expect(note.toJSON().commentState).toBe(1);
  note.commentState(Comments.CommentState.edit);
  expect(note.toJSON().commentState).toBe(2);
  note.commentState(Comments.CommentState.normal);
  expect(note.toJSON().commentState).toBe(3);
});

it('exposes the mention context identifier without adding it to the mention event payload', () => {
  expect(MentionContextType.threadedComment).toBe('threadedComment');
  const sheet = new Workbook().getActiveSheet();
  const mentionedUsers: unknown[] = [];
  sheet.bind(GC.Spread.Sheets.Events.UserMentioned, (_event, info) => {
    mentionedUsers.push(info.userId);
    expect(info).not.toHaveProperty('contextType');
  });
  sheet.threadedComments.add(0, 0)?.add({
    message: [
      { type: ThreadedComments.ContentType.mention, userId: 'reviewer' },
    ],
  });
  expect(mentionedUsers).toEqual(['reviewer']);
});

it('converts the first reply using the author map and preserves link display text', () => {
  const thread = new ThreadedComments.ThreadedComment();
  const createdAt = new Date('2026-01-01T00:00:00Z');
  thread.add({
    authorId: 'a1',
    createdAt,
    message: [
      { type: ThreadedComments.ContentType.text, value: 'See ' },
      {
        type: ThreadedComments.ContentType.link,
        href: 'https://example.com',
        text: 'report',
      },
    ],
  });
  thread.add('second reply');
  thread.resolved(true);
  const converted = ThreadedComments.toSJSThreadedComment(thread, {
    idToUUIDMap: { a1: 'mapped' },
  });
  expect(converted).toMatchObject({
    author: 'mapped',
    text: 'See report',
    resolved: true,
  });
  expect(ThreadedComments.toSJSThreadedComment(thread).author).toBe('a1');
});
