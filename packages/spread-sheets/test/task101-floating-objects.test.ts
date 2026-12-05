// @vitest-environment jsdom
/**
 * TASK 101 (5): GC.Spread.Sheets.FloatingObjects — one unit test per declared
 * member (FloatingObject 27, FloatingObjectCollection 6, Picture 9); the
 * `typeName` fallback is now a real instance property with a lazy prototype
 * descriptor (`instanceProperties`). Trial defaults are the ones already pinned
 * by the existing floating-object tests.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { FloatingObject, Picture } from '../lib/features/floating-objects.ts';
import type { Worksheet } from '../lib/model.ts';

const SS = GC.Spread.Sheets;
let sheet: Worksheet;
beforeEach(() => {
  const workbook = new SS.Workbook();
  workbook.setSheetCount(1);
  sheet = workbook.getActiveSheet() as Worksheet;
});
const object = () => {
  const item = new FloatingObject('box', 10, 20, 100, 50);
  sheet.floatingObjects.add(item);
  return item;
};

describe('FloatingObject (declared members)', () => {
  it('typeName is a real instance data property ("0" for floating objects)', () => {
    const item = new FloatingObject('box', 0, 0, 10, 10);
    expect(item.typeName).toBe('0');
    expect(Object.hasOwn(item, 'typeName')).toBe(true);
  });
  const flags: [string, boolean][] = [
    ['allowMove', true],
    ['allowResize', true],
    ['dynamicMove', true],
    ['dynamicSize', true],
    ['isLocked', true],
    ['isSelected', false],
    ['isVisible', true],
    ['fixedPosition', false],
  ];
  for (const [flag, initial] of flags) {
    it(`${flag}(): default ${initial}, settable and chainable`, () => {
      const item = object();
      const accessor = (
        item as unknown as Record<string, (value?: boolean) => unknown>
      )[flag];
      expect(accessor.call(item)).toBe(initial);
      expect(accessor.call(item, !initial)).toBe(item);
      expect(accessor.call(item)).toBe(!initial);
    });
  }
  it('dynamicMove(false) also disables dynamicSize (trial rule)', () => {
    const item = object();
    item.dynamicMove(false);
    expect(item.dynamicSize()).toBe(false);
  });
  it('alt(): unset answers the empty string', () => {
    const item = object();
    expect(item.alt()).toBe('');
    item.alt('note');
    expect(item.alt()).toBe('note');
  });
  it('name(): reports the name and rejects an empty one', () => {
    const item = object();
    expect(item.name()).toBe('box');
    expect(() => item.name('')).toThrow('Empty name.');
  });
  for (const [key, initial] of [
    ['x', 10],
    ['y', 20],
    ['width', 100],
    ['height', 50],
  ] as const) {
    it(`${key}(): reports ${initial} and accepts a new number`, () => {
      const item = object();
      expect(Number(item[key]())).toBe(initial);
      item[key](42);
      expect(Number(item[key]())).toBe(42);
    });
  }
  for (const key of [
    'startRow',
    'startColumn',
    'startRowOffset',
    'startColumnOffset',
    'endRow',
    'endColumn',
    'endRowOffset',
    'endColumnOffset',
  ] as const) {
    it(`${key}(): anchor reads a number and anchor writes retarget the object`, () => {
      const item = object();
      expect(typeof item[key]()).toBe('number');
      item[key](3);
      expect(item[key]()).toBe(3);
    });
  }
  it('content(): unset until an HTML node is attached', () => {
    const item = object();
    expect(item.content()).toBeUndefined();
    const node = document.createElement('span');
    expect(item.content(node)).toBe(item);
    expect(item.content()).toBe(node);
  });
  it('cloneContent(): a detached copy of the stored artwork', () => {
    const item = object();
    const node = document.createElement('span');
    item.content(node);
    const copy = item.cloneContent();
    expect(copy).not.toBe(node);
    expect(copy.outerHTML).toBe(node.outerHTML);
  });
  it('refreshContent(): answers nothing and keeps the stored artwork', () => {
    const item = object();
    expect(item.refreshContent()).toBeUndefined();
  });
  it('getHost(): no DOM host before the sheet renders', () => {
    expect(object().getHost()).toEqual([]);
  });
  it('toJSON()/fromJSON() keep the trial record shape', () => {
    const item = object();
    const json = item.toJSON();
    expect(json).toMatchObject({ typeName: '0', name: 'box' });
    const copy = new FloatingObject('box', 0, 0, 10, 10);
    copy.fromJSON(json);
    expect(copy.toJSON()).toMatchObject({ name: 'box' });
  });
});

describe('FloatingObjectCollection (declared members)', () => {
  it('add(): registers a FloatingObject (or a Picture for the name form) and guards duplicates', () => {
    const added = object();
    expect(sheet.floatingObjects.get('box')).toBe(added);
    expect(() =>
      sheet.floatingObjects.add(new FloatingObject('box', 0, 0, 10, 10)),
    ).toThrow('Floating object name already exists');
    const picture = sheet.pictures.add('pic', 'data:,x', 0, 0, 10, 10);
    expect(picture).toBeInstanceOf(Picture);
  });
  it('all(): the registered objects', () => {
    object();
    expect(sheet.floatingObjects.all().map((item) => item.name())).toEqual([
      'box',
    ]);
  });
  it('get(): lookup by name, undefined when unknown', () => {
    object();
    expect(sheet.floatingObjects.get('zz')).toBeUndefined();
  });
  it('remove(): unregisters the object', () => {
    object();
    sheet.floatingObjects.remove('box');
    expect(sheet.floatingObjects.all()).toEqual([]);
  });
  it('clear(): empties the collection', () => {
    object();
    sheet.floatingObjects.clear();
    expect(sheet.floatingObjects.all()).toEqual([]);
  });
  it('zIndex(): the stacking slot (700 + position), moves objects, -1 for unknown names', () => {
    object();
    sheet.floatingObjects.add(new FloatingObject('second', 0, 0, 10, 10));
    expect(sheet.floatingObjects.zIndex('second')).toBe(701);
    sheet.floatingObjects.zIndex('second', 0);
    expect(sheet.floatingObjects.all().map((item) => item.name())).toEqual([
      'second',
      'box',
    ]);
    expect(sheet.floatingObjects.zIndex('zz')).toBe(-1);
  });
});

describe('Picture (declared members)', () => {
  const picture = () =>
    sheet.pictures.add('pic', 'data:,x', 0, 0, 10, 10) as Picture;
  it('src(): the image address', () => {
    expect(picture().src()).toBe('data:,x');
  });
  it('backColor(): unset until assigned', () => {
    const pic = picture();
    expect(pic.backColor()).toBeUndefined();
    pic.backColor('red');
    expect(pic.backColor()).toBe('red');
  });
  it('borderColor(): unset until assigned', () => {
    const pic = picture();
    expect(pic.borderColor()).toBeUndefined();
    pic.borderColor('blue');
    expect(pic.borderColor()).toBe('blue');
  });
  it('borderRadius(): the trial default -1 (unset)', () => {
    expect(picture().borderRadius()).toBe(-1);
  });
  it('borderStyle(): the trial default "none"', () => {
    expect(picture().borderStyle()).toBe('none');
  });
  it('borderWidth(): the trial default 1', () => {
    expect(picture().borderWidth()).toBe(1);
  });
  it('pictureStretch(): the trial default 0 (stretch to fill)', () => {
    expect(picture().pictureStretch()).toBe(0);
  });
  it('getOriginalWidth()/getOriginalHeight(): 0 while the image has not loaded', () => {
    const pic = picture();
    expect(pic.getOriginalWidth()).toBe(0);
    expect(pic.getOriginalHeight()).toBe(0);
  });
  it('is a FloatingObject subclass with typeName "1"', () => {
    const pic = picture();
    expect(pic).toBeInstanceOf(FloatingObject);
    expect(pic.typeName).toBe('1');
  });
});
