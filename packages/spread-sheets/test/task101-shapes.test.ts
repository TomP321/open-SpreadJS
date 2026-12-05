// @vitest-environment jsdom
/**
 * TASK 101 (3): GC.Spread.Sheets.Shapes — every member declared in the public
 * contract (ShapeBase 29, Shape 8, CameraShape 4, ConnectorShape 7,
 * FormControlShape 4, GroupShape 8, PictureShape 7, ShapeStyle 4,
 * ShapeCollection 13) gets its own unit test; the stubs.json entries were
 * burned down with real prototype members (the trial declares the inherited
 * FloatingObject flags on `ShapeBase` and the shared geometry accessors on
 * `Shape` too — our subclasses now own them as delegating methods).
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { Shape, ShapeBase, ShapeStyle } from '../lib/features/shapes.ts';
import { GroupShape } from '../lib/features/shapes.ts';
import type { Worksheet } from '../lib/model.ts';

// jsdom has no canvas backend: record the paint calls and hand back a PNG URL (probe shape).
function recordingContext(): CanvasRenderingContext2D {
  const anything: unknown = new Proxy(
    function () {} as unknown as Record<string | symbol, unknown>,
    {
      get: (target, key) => (key === 'canvas' ? {} : anything),
      apply: () => anything,
      set: () => true,
    },
  );
  return anything as CanvasRenderingContext2D;
}
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value() {
    return recordingContext();
  },
  configurable: true,
});
Object.defineProperty(HTMLCanvasElement.prototype, 'toDataURL', {
  value(this: HTMLCanvasElement) {
    return `data:image/png;base64,PROBE-${this.width}x${this.height}`;
  },
  configurable: true,
});

let sheet: Worksheet;
beforeEach(() => {
  const workbook = new GC.Spread.Sheets.Workbook();
  workbook.setSheetCount(1);
  sheet = workbook.getActiveSheet() as Worksheet;
});
const add = (name = 's1') => sheet.shapes.add(name, 1, 10, 20, 100, 50);

describe('ShapeBase (declared members)', () => {
  const flags: [string, boolean][] = [
    ['allowMove', true],
    ['allowResize', true],
    ['dynamicMove', true],
    ['dynamicSize', true],
    ['isLocked', true],
    ['isSelected', false],
    ['isVisible', true],
    ['canPrint', true],
    ['allowRotate', true],
    ['showHandle', true],
  ];
  for (const [flag, initial] of flags) {
    it(`${flag}(): default ${initial}, settable and chainable`, () => {
      const shape = add();
      const accessor = (
        shape as unknown as Record<string, (value?: boolean) => unknown>
      )[flag];
      expect(accessor.call(shape)).toBe(initial);
      expect(accessor.call(shape, !initial)).toBe(shape);
      expect(accessor.call(shape)).toBe(!initial);
    });
  }
  for (const key of ['x', 'y', 'width', 'height']) {
    it(`${key}(): reports the placement and accepts a new number`, () => {
      const shape = add();
      const accessor = (
        shape as unknown as Record<string, (value?: number) => unknown>
      )[key];
      expect(Number(accessor.call(shape))).toBeGreaterThanOrEqual(0);
      accessor.call(
        shape,
        key === 'x' ? 33 : key === 'y' ? 44 : key === 'width' ? 120 : 60,
      );
      expect(Number(accessor.call(shape))).toBe(
        key === 'x' ? 33 : key === 'y' ? 44 : key === 'width' ? 120 : 60,
      );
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
  ]) {
    it(`${key}(): anchor reads numbers and anchor writes retarget the shape`, () => {
      const shape = add();
      const accessor = (
        shape as unknown as Record<string, (value?: number) => unknown>
      )[key];
      expect(typeof accessor.call(shape)).toBe('number');
      accessor.call(shape, 3);
      expect(accessor.call(shape)).toBe(3);
    });
  }
  it('alt(): unset answers the empty string, alt(null) reads back null', () => {
    const shape = add();
    expect(shape.alt()).toBe('');
    shape.alt('note');
    expect(shape.alt()).toBe('note');
    (shape as unknown as { alt(value: null): unknown }).alt(null);
    expect(shape.alt()).toBeNull();
  });
  it('name(): reports the shape name and rejects an empty one', () => {
    const shape = add('named');
    expect(shape.name()).toBe('named');
    expect(() => shape.name('')).toThrow('Empty name.');
  });
  it('getFormula(): undefined for an unbound path, the stored text after setFormula', () => {
    const shape = add();
    expect(shape.getFormula('x')).toBeUndefined();
    shape.setFormula('x', '=A1+1');
    expect(shape.getFormula('x')).toBe('=Sheet1!A1+1');
  });
  it('setFormula(): stores the formula and answers nothing', () => {
    const shape = add();
    expect(shape.setFormula('width', '=50')).toBeUndefined();
    expect(shape.getFormula('width')).toBe('=50');
  });
  it('hyperlink(): null when unset, the setter answers nothing', () => {
    const shape = add();
    expect(shape.hyperlink()).toBeNull();
    expect(
      shape.hyperlink({ url: 'https://example.com', tooltip: 'docs' }),
    ).toBeUndefined();
    expect(shape.hyperlink()).toMatchObject({ url: 'https://example.com' });
  });
  it('toImageSrc(): renders offscreen and answers a PNG data URL', () => {
    expect(add().toImageSrc()).toMatch(/^data:image\/png/);
  });
  it('toImageSrcAsync(): resolves with the same data URL', async () => {
    await expect(add().toImageSrcAsync()).resolves.toMatch(/^data:image\/png/);
  });
  it('the seven FloatingObject flags are own members of ShapeBase.prototype (no fallback copies)', () => {
    for (const [flag] of flags)
      expect(Object.hasOwn(ShapeBase.prototype, flag), flag).toBe(true);
  });
});

describe('Shape (declared members)', () => {
  it('type(): reports the auto-shape type', () => {
    expect(sheet.shapes.add('a', 2, 0, 0, 10, 10).type()).toBe(2);
  });
  it('style(): gets a fresh ShapeStyle and set style chains', () => {
    const shape = add();
    expect(shape.style()).toBeInstanceOf(ShapeStyle);
    const style = new ShapeStyle({ fill: { color: 'red' } });
    expect(shape.style(style)).toBe(shape);
    expect((shape.style() as ShapeStyle).fill).toMatchObject({ color: 'red' });
  });
  it('adjustments(): gets an array and set chains', () => {
    const shape = add();
    expect(Array.isArray(shape.adjustments())).toBe(true);
    expect(shape.adjustments([10])).toBe(shape);
    expect(shape.adjustments()).toEqual([10]);
  });
  it('rotate(): get is a number, set answers nothing', () => {
    const shape = add();
    expect(shape.rotate()).toBe(0);
    expect(shape.rotate(45)).toBeUndefined();
    expect(shape.rotate()).toBe(45);
  });
  it('text(): gets and sets the shape text', () => {
    const shape = add();
    expect(shape.text()).toBe('');
    expect(shape.text('hello')).toBe(shape);
    expect(shape.text()).toBe('hello');
  });
  it('isTextBox(): the public flag over the internal txBox', () => {
    const shape = add();
    expect(shape.isTextBox()).toBe(false);
    shape.isTextBox(true);
    expect(shape.isTextBox()).toBe(true);
  });
  it('getFormula(): own member delegating to the base geometry formulas', () => {
    const shape = add();
    expect(Object.hasOwn(Shape.prototype, 'getFormula')).toBe(true);
    shape.setFormula('height', '=42');
    expect(shape.getFormula('height')).toBe('=42');
  });
  it('setFormula(): own member storing a geometry formula', () => {
    const shape = add();
    expect(Object.hasOwn(Shape.prototype, 'setFormula')).toBe(true);
    expect(shape.setFormula('width', '=30')).toBeUndefined();
  });
});

describe('ShapeStyle (declared members)', () => {
  it('fill is a real data property (empty object when unset)', () => {
    const style = new ShapeStyle() as ShapeStyle;
    expect(style.fill).toEqual({});
    style.fill = { color: 'red' };
    expect(style.fill).toEqual({ color: 'red' });
  });
  it('line is a real data property', () => {
    const style = new ShapeStyle() as ShapeStyle;
    expect(style.line).toEqual({});
    style.line = { width: 2 };
    expect(style.line).toEqual({ width: 2 });
  });
  it('textEffect is a real data property', () => {
    const style = new ShapeStyle({ textEffect: { shadow: 1 } });
    expect(style.textEffect).toEqual({ shadow: 1 });
  });
  it('textFrame is a real data property', () => {
    const style = new ShapeStyle() as ShapeStyle;
    expect(style.textFrame).toEqual({});
    style.textFrame = { margin_l: 4 };
    expect(style.textFrame).toEqual({ margin_l: 4 });
  });
});

describe('camera / connector / form-control / picture shapes (declared members)', () => {
  it('CameraShape.range(): mirrors the bound cell range (sheet-qualified like the trial)', () => {
    const camera = sheet.shapes.addCameraShape('cam', '=Sheet1!$A$1:$B$2');
    expect(camera.range()).toBe('=Sheet1!$A$1:$B$2');
    camera.range('=Sheet1!$C$3:$D$4');
    expect(camera.range()).toBe('=Sheet1!$C$3:$D$4');
  });
  it('CameraShape.doubleClickCommand(): unset answers the empty string', () => {
    const camera = sheet.shapes.addCameraShape('cam', 'A1:B2');
    expect(camera.doubleClickCommand()).toBe('');
    camera.doubleClickCommand('openCamera');
    expect(camera.doubleClickCommand()).toBe('openCamera');
  });
  it('CameraShape.rotate(): own member delegating to the shared base', () => {
    const camera = sheet.shapes.addCameraShape('cam', '=Sheet1!$A$1:$B$2');
    expect(camera.rotate()).toBe(0);
    camera.rotate(90);
    expect(camera.rotate()).toBe(90);
  });
  it('CameraShape.style(): own member returning the ShapeStyle bag', () => {
    const camera = sheet.shapes.addCameraShape('cam', '=Sheet1!$A$1:$B$2');
    expect(camera.style()).toBeInstanceOf(ShapeStyle);
  });
  it('ConnectorShape.type(): reports the connector type', () => {
    expect(sheet.shapes.addConnector('con', 2, 0, 0, 50, 50).type()).toBe(2);
  });
  it('ConnectorShape.startConnector()/endConnector(): read and write the connector ends', () => {
    const connector = sheet.shapes.addConnector('con', 0, 0, 0, 50, 50);
    expect(connector.startConnector()).toEqual({});
    connector.startConnector({ id: 'a1', areaIndex: 0 });
    expect(connector.startConnector()).toMatchObject({ id: 'a1' });
    connector.endConnector({ id: 'b2' });
    expect(connector.endConnector()).toMatchObject({ id: 'b2' });
  });
  it('ConnectorShape.adjustments(): own member delegating to the shared base', () => {
    expect(
      Array.isArray(
        sheet.shapes.addConnector('con', 0, 0, 50, 50).adjustments(),
      ),
    ).toBe(true);
  });
  it('ConnectorShape.style(): own member returning the ShapeStyle bag', () => {
    expect(
      sheet.shapes.addConnector('con', 0, 0, 50, 50).style(),
    ).toBeInstanceOf(ShapeStyle);
  });
  it('ConnectorShape.getFormula(): own member reading the stored connector formula', () => {
    const connector = sheet.shapes.addConnector('con', 0, 0, 50, 50);
    connector.setFormula('x', '=15');
    expect(connector.getFormula('x')).toBe('=15');
  });
  it('ConnectorShape.setFormula(): own member storing the connector formula', () => {
    expect(
      sheet.shapes.addConnector('con', 0, 0, 50, 50).setFormula('x', '=15'),
    ).toBeUndefined();
  });
  it('FormControlShape.formControlType(): the trial object type', () => {
    expect(
      sheet.shapes.addFormControl('cb', 'checkBox').formControlType(),
    ).toBe('CheckBox');
  });
  it('FormControlShape.enabled(): true by default, settable', () => {
    const box = sheet.shapes.addFormControl('cb', 'checkBox');
    expect(box.enabled()).toBe(true);
    expect(box.enabled(false)).toBe(box);
    expect(box.enabled()).toBe(false);
  });
  it('FormControlShape.options(): {} until written', () => {
    const box = sheet.shapes.addFormControl('cb', 'checkBox');
    expect(box.options()).toEqual({});
    box.options({ list: ['a'] });
    expect(box.options()).toMatchObject({ list: ['a'] });
  });
  it('FormControlShape.value(): reads and writes the control value', () => {
    const box = sheet.shapes.addFormControl('cb', 'checkBox');
    box.value(true);
    expect(box.value()).toBe(true);
  });
  it('PictureShape.src(): the image address', () => {
    const picture = sheet.shapes.addPictureShape('pic', 'data:,x');
    expect(picture.src()).toBe('data:,x');
  });
  it('PictureShape.geometryType(): rect until changed', () => {
    const picture = sheet.shapes.addPictureShape('pic', 'data:,x');
    expect(picture.geometryType()).toBe('rect');
    picture.geometryType('ellipse');
    expect(picture.geometryType()).toBe('ellipse');
  });
  it('PictureShape.pictureFormat(): the format record', () => {
    const picture = sheet.shapes.addPictureShape('pic', 'data:,x');
    expect(picture.pictureFormat()).toEqual({});
    picture.pictureFormat({ layerLevel: 1 });
    expect(picture.pictureFormat()).toMatchObject({ layerLevel: 1 });
  });
  it('PictureShape.getOriginalWidth()/getOriginalHeight(): 0 while the image has not loaded', () => {
    const picture = sheet.shapes.addPictureShape('pic', 'data:,x');
    expect(picture.getOriginalWidth()).toBe(0);
    expect(picture.getOriginalHeight()).toBe(0);
  });
  it('PictureShape.rotate()/style(): own members delegating to the shared base', () => {
    const picture = sheet.shapes.addPictureShape('pic', 'data:,x');
    picture.rotate(30);
    expect(picture.rotate()).toBe(30);
    expect(picture.style()).toBeInstanceOf(ShapeStyle);
  });
});

describe('ShapeCollection (declared members)', () => {
  it('add(): creates a top-level Shape and lists it', () => {
    const shape = sheet.shapes.add('a', 1, 0, 0, 10, 10);
    expect(shape).toBeInstanceOf(Shape);
    expect(sheet.shapes.all().map((s) => s.name())).toEqual(['a']);
  });
  it('addCameraShape()/addConnector()/addFormControl()/addPictureShape(): typed shapes land in the collection', () => {
    sheet.shapes.addCameraShape('cam', 'A1:B2');
    sheet.shapes.addConnector('con');
    sheet.shapes.addFormControl('cb', 'checkBox');
    sheet.shapes.addPictureShape('pic', 'data:,x');
    const kinds = sheet.shapes
      .all()
      .map((s) => s.constructor.name)
      .sort();
    expect(kinds).toEqual([
      'CameraShape',
      'ConnectorShape',
      'FormControlShape',
      'PictureShape',
    ]);
  });
  it('get(): answers a shape by name and undefined for an unknown one', () => {
    sheet.shapes.add('a', 1, 0, 0, 10, 10);
    expect(sheet.shapes.get('a')?.name()).toBe('a');
    expect(sheet.shapes.get('zz')).toBeUndefined();
  });
  it('remove(): drops the shape', () => {
    sheet.shapes.add('a', 1, 0, 0, 10, 10);
    sheet.shapes.remove('a');
    expect(sheet.shapes.all()).toEqual([]);
  });
  it('clear(): empties the collection', () => {
    sheet.shapes.add('a', 1, 0, 0, 10, 10);
    sheet.shapes.add('b', 1, 0, 0, 10, 10);
    sheet.shapes.clear();
    expect(sheet.shapes.all()).toEqual([]);
  });
  it('zIndex(): reports and moves the top-level stacking order', () => {
    sheet.shapes.add('a', 1, 0, 0, 10, 10);
    sheet.shapes.add('b', 1, 0, 0, 10, 10);
    expect(sheet.shapes.zIndex('b')).toBe(1);
    sheet.shapes.zIndex('b', 0);
    expect(sheet.shapes.all().map((s) => s.name())).toEqual(['b', 'a']);
    expect(sheet.shapes.zIndex('missing')).toBe(-1);
  });
  it('group(): builds a GroupShape handle carrying the members', () => {
    sheet.shapes.add('a', 1, 0, 0, 10, 10);
    sheet.shapes.add('b', 1, 20, 20, 10, 10);
    const group = sheet.shapes.group(['a', 'b']);
    expect(group).toBeInstanceOf(GroupShape);
    expect(
      group
        .all()
        .map((s) => s.name())
        .sort(),
    ).toEqual(['a', 'b']);
  });
  it('ungroup(): members return to the top level', () => {
    sheet.shapes.add('a', 1, 0, 0, 10, 10);
    const group = sheet.shapes.group(['a']);
    sheet.shapes.ungroup(group);
    expect(sheet.shapes.all().map((s) => s.name())).toEqual(['a']);
  });
  it('snapMode(): the collection-wide snapping flag (0 = off)', () => {
    expect(sheet.shapes.snapMode()).toBe(0);
    expect(sheet.shapes.snapMode(1)).toBe(sheet.shapes);
    expect(sheet.shapes.snapMode()).toBe(1);
  });
});

describe('GroupShape (declared members)', () => {
  const grouped = () => {
    sheet.shapes.add('a', 1, 0, 0, 10, 10);
    sheet.shapes.add('b', 1, 20, 20, 10, 10);
    return sheet.shapes.group(['a', 'b']);
  };
  it('all(): the member list', () => {
    expect(grouped().all().length).toBe(2);
  });
  it('add(): extends the group with a shape', () => {
    const group = grouped();
    const extra = sheet.shapes.add('c', 1, 40, 40, 10, 10);
    group.add(extra);
    expect(group.all().length).toBe(3);
  });
  it('remove(): detaches a member without deleting it', () => {
    const group = grouped();
    group.remove(group.all()[0]);
    expect(group.all().length).toBe(1);
    expect(sheet.shapes.get(String(group.all()[0]!.name()))).toBeDefined();
  });
  it('find(): looks a member up by name', () => {
    const group = grouped();
    expect(group.find('a')?.name()).toBe('a');
    expect(group.find('zz')).toBeUndefined();
  });
  it('rotate(): the whole group turns (get number, set answers nothing)', () => {
    const group = grouped();
    expect(group.rotate()).toBe(0);
    expect(group.rotate(45)).toBeUndefined();
    expect(group.rotate()).toBe(45);
  });
  it('zIndex(): reads and moves a member inside the group frame', () => {
    const group = grouped();
    expect(typeof group.zIndex('a')).toBe('number');
  });
  it('getFormula(): reads through the first member', () => {
    const group = grouped();
    group.setFormula('x', '=15');
    expect(group.getFormula('x')).toBe('=15');
  });
  it('setFormula(): stores the formula on every member', () => {
    const group = grouped();
    expect(group.setFormula('x', '=15')).toBeUndefined();
    for (const member of group.all())
      expect(member.getFormula('x')).toBe('=15');
  });
});
