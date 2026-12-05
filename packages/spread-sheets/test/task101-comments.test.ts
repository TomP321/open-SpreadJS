// @vitest-environment jsdom
/**
 * TASK 101 (6): GC.Spread.Sheets.Comments — one unit test per declared member
 * (Comment 28, CommentManager 5, plus a class test for the memberless Padding
 * entry). Defaults are the trial values pinned by the existing comment tests.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { Comment, Padding } from '../lib/comments.ts';

const Comments = GC.Spread.Sheets.Comments;
const workbook = new GC.Spread.Sheets.Workbook();
const sheet = workbook.getActiveSheet();
const comment = () => {
  sheet.comments.clear();
  return sheet.comments.add(0, 0, 'note') as Comment;
};

describe('Comment (declared members)', () => {
  const defaults: [string, unknown][] = [
    ['autoSize', false],
    ['backColor', '#FFFFE1'],
    ['foreColor', 'black'],
    ['borderColor', '#000000'],
    ['borderStyle', 'solid'],
    ['borderWidth', 1],
    ['fontFamily', 'Arial'],
    ['fontSize', '9pt'],
    ['fontStyle', 'normal'],
    ['fontWeight', 'normal'],
    ['textDecoration', 0],
    ['horizontalAlign', 0],
    ['opacity', 1],
    ['showShadow', false],
    ['locked', true],
    ['lockText', true],
    ['width', 160],
    ['height', 100],
    ['dynamicMove', false],
    ['dynamicSize', false],
    ['indicatorColor', 'red'],
    ['indicatorSize', 6],
    ['displayMode', 2],
    ['commentState', 3],
    ['zIndex', 898],
  ];
  for (const [member, value] of defaults) {
    it(`${member}(): trial default ${JSON.stringify(value)}, settable and chainable`, () => {
      const item = comment();
      const accessor = (
        item as unknown as Record<string, (v?: unknown) => unknown>
      )[member];
      expect(accessor.call(item), member).toBe(value);
      const next = typeof value === 'number' ? value + 1 : 'set-value';
      expect(accessor.call(item, next), member).toBe(item);
      expect(accessor.call(item), member).toBe(next);
    });
  }
  it('text(): reads the note text and writes it', () => {
    const item = comment();
    expect(item.text()).toBe('note');
    expect(item.text('changed')).toBe(item);
    expect(item.text()).toBe('changed');
  });
  it('location(): the trial default box offset { x: 9, y: -18 } and a writable position', () => {
    const item = comment();
    expect(item.location()).toEqual({ x: 9, y: -18 });
    item.location({ x: 12, y: -20 });
    expect(item.location()).toEqual({ x: 12, y: -20 });
  });
  it('padding(): undefined until a Padding is assigned', () => {
    const item = comment();
    expect(item.padding()).toBeUndefined();
    const pad = new Padding(1, 2, 3, 4);
    expect(item.padding(pad)).toBe(item);
    expect(item.padding()).toBe(pad);
  });
});

describe('CommentManager (declared members)', () => {
  it('add(): stores a comment for the cell and returns it', () => {
    sheet.comments.clear();
    const item = sheet.comments.add(1, 2, 'hello');
    expect(item).toBeInstanceOf(Comment);
    expect(item.text()).toBe('hello');
    expect(sheet.comments.get(1, 2)).toBe(item);
  });
  it('get(): the comment of a cell, null without one', () => {
    sheet.comments.clear();
    expect(sheet.comments.get(9, 9)).toBeNull();
  });
  it('all(): every stored comment', () => {
    sheet.comments.clear();
    sheet.comments.add(0, 0, 'a');
    sheet.comments.add(1, 1, 'b');
    expect(
      sheet.comments
        .all()
        .map((item: Comment) => item.text())
        .sort(),
    ).toEqual(['a', 'b']);
  });
  it('remove(): drops the comment of a cell', () => {
    sheet.comments.clear();
    sheet.comments.add(0, 0, 'a');
    sheet.comments.remove(0, 0);
    expect(sheet.comments.get(0, 0)).toBeNull();
  });
  it('clear(): removes every comment', () => {
    sheet.comments.clear();
    sheet.comments.add(0, 0, 'a');
    sheet.comments.clear();
    expect(sheet.comments.all()).toEqual([]);
  });
});

describe('Padding (class entry burned down)', () => {
  it('constructs a four-side record with clone() and the CSS shorthand', () => {
    const pad = new Padding(1, 2, 3, 4);
    expect([pad.top, pad.right, pad.bottom, pad.left]).toEqual([1, 2, 3, 4]);
    expect(pad.clone()).not.toBe(pad);
    expect(pad.clone()).toBeInstanceOf(Padding);
    expect(String(pad)).toBe('1px 2px 3px 4px');
  });
  it('the namespace publishes Comment, CommentManager and Padding', () => {
    expect(Comments.Comment).toBe(Comment);
    expect(Comments.Padding).toBe(Padding);
    expect(typeof Comments.CommentManager).toBe('function');
  });
});
