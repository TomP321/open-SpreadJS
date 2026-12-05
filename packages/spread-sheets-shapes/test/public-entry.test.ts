import { expect, it } from 'vitest';
import * as GC from '@mescius/spread-sheets';
import * as shapesAddon from '@sheetsmith/spread-sheets-shapes';

const { Workbook, Shapes } = GC.Spread.Sheets;

it('creates, edits and removes the README shape through the typed public package entry', () => {
  expect(Object.keys(shapesAddon)).toEqual([]);
  const workbook = new Workbook();
  try {
    const sheet = workbook.getActiveSheet();
    const box = sheet.shapes.add(
      'Box',
      Shapes.AutoShapeType.rectangle,
      50,
      50,
      120,
      80,
    );
    expect(box.name()).toBe('Box');
    expect(box.type()).toBe(Shapes.AutoShapeType.rectangle);
    expect([box.x(), box.y(), box.width(), box.height()]).toEqual([
      50, 50, 120, 80,
    ]);

    box.text('Review');
    box.width(160);
    expect(sheet.shapes.get('Box')).toBe(box);
    expect(sheet.shapes.get('Box')?.text()).toBe('Review');
    expect(box.width()).toBe(160);
    expect(sheet.shapes.all()).toEqual([box]);

    sheet.shapes.remove('Box');
    expect(sheet.shapes.get('Box')).toBeUndefined();
    expect(sheet.shapes.all()).toEqual([]);
  } finally {
    workbook.destroy();
  }
});

it('requires unique names and maintains worksheet stacking order', () => {
  const workbook = new Workbook();
  try {
    const { shapes } = workbook.getActiveSheet();
    const first = shapes.add(
      'First',
      Shapes.AutoShapeType.rectangle,
      10,
      10,
      100,
      50,
    );
    const second = shapes.add(
      'Second',
      Shapes.AutoShapeType.rectangle,
      20,
      20,
      100,
      50,
    );
    expect(() =>
      shapes.add('First', Shapes.AutoShapeType.rectangle, 0, 0, 10, 10),
    ).toThrow('Shape name already exists');
    expect(shapes.all()).toEqual([first, second]);
    shapes.zIndex('First', 1);
    expect(shapes.all()).toEqual([second, first]);
    shapes.clear();
    expect(shapes.all()).toEqual([]);
    expect(shapes.get('Second')).toBeUndefined();
  } finally {
    workbook.destroy();
  }
});
