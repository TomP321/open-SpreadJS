// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { dashArray } from '../lib/features/charts/paint-decoration-dash.ts';

const { Shapes, Worksheet, FloatingObjects, ImageLayout } = GC.Spread.Sheets;

it('uses connector, control and snap enums for actual collection settings', () => {
  const sheet = new Worksheet('Drawings');
  const straight = sheet.shapes.addConnector(
    'straight',
    Shapes.ConnectorType.straight,
  );
  const elbow = sheet.shapes.addConnector('elbow', Shapes.ConnectorType.elbow);
  const curve = sheet.shapes.addConnector('curve', Shapes.ConnectorType.curve);
  expect([straight.preset(), elbow.preset(), curve.preset()]).toEqual([
    'line',
    'Elbow',
    'Curved',
  ]);
  const list = sheet.shapes.addFormControl(
    'list',
    Shapes.FormControlType.listBox,
  );
  expect(list.formControlType()).toBe('ListBox');
  list.options({ selectionType: Shapes.ListBoxSelectionType.extend });
  expect(list.options()).toEqual({ selectionType: 'extended' });
  expect(sheet.shapes.snapMode()).toBe(Shapes.SnapMode.none);
  expect(sheet.shapes.snapMode(Shapes.SnapMode.grid)).toBe(sheet.shapes);
  expect(sheet.shapes.snapMode()).toBe(1);
  sheet.shapes.snapMode(Shapes.SnapMode.shape);
  expect(sheet.shapes.snapMode()).toBe(2);
});

it('uses dash codes in the chart stroke pattern mapping', () => {
  expect(dashArray(Shapes.PresetLineDashStyle.solid)).toEqual([]);
  expect(dashArray(Shapes.PresetLineDashStyle.dash)).toEqual([4, 3]);
  expect(dashArray(Shapes.PresetLineDashStyle.longDashDotDot)).toEqual([
    7, 2, 1, 2, 1, 2,
  ]);
  expect(dashArray(Shapes.PresetLineDashStyle.sysDot)).toEqual([1, 2]);
});

it('retains layout codes and applies the supported floating picture object-fit mappings', () => {
  const picture = new FloatingObjects.Picture('photo', 'data:,photo');
  const host = document.createElement('div');
  for (const [layout, objectFit] of [
    [ImageLayout.stretch, 'fill'],
    [ImageLayout.center, 'contain'],
    [ImageLayout.zoom, 'fill'],
    [ImageLayout.none, 'none'],
  ] satisfies [number, string][]) {
    picture.pictureStretch(layout);
    picture._paintImage(host);
    expect(picture.pictureStretch()).toBe(layout);
    expect(host.querySelector('img')?.style.objectFit).toBe(objectFit);
  }
});

it('exposes stable shape styling metadata codes even where painting is not implemented', () => {
  const sheet = new Worksheet('Drawings');
  const shape = sheet.shapes.add(
    'box',
    Shapes.AutoShapeType.rectangle,
    0,
    0,
    50,
    30,
  );
  shape.style({
    line: {
      compoundType: Shapes.CompoundType.double,
      capType: Shapes.LineCapStyle.round,
      joinType: Shapes.LineJoinStyle.bevel,
      arrowStyle: Shapes.ArrowheadStyle.diamond,
      arrowWidth: Shapes.ArrowheadWidth.wide,
      arrowLength: Shapes.ArrowheadLength.long,
    },
    fill: {
      fillType: Shapes.ShapeFillType.solid,
      gradientType: Shapes.GradientFillType.radial,
      linearDirection: Shapes.LinearGradientFillDirection.linearDown,
      radialDirection: Shapes.RadialGradientFillDirection.fromBottomRight,
      textureAlignment: Shapes.TextureFillAlignment.center,
      textureMirror: Shapes.TextureFillMirrorType.both,
    },
  });
  // Raw style records retain metadata; this does not assert that the painter uses it.
  expect(shape.toJSON()).toMatchObject({
    line: {
      compoundType: 1,
      capType: 0,
      joinType: 2,
      arrowStyle: 3,
      arrowWidth: 2,
      arrowLength: 2,
    },
    fill: {
      fillType: 1,
      gradientType: 1,
      linearDirection: 90,
      radialDirection: 4,
      textureAlignment: 4,
      textureMirror: 3,
    },
  });
  const style = new Shapes.ShapeStyle({
    textFrame: {
      horizontalAlign: Shapes.HorizontalAlign.center,
      verticalAlign: Shapes.VerticalAlign.bottom,
      textDirection: Shapes.TextDirection.vert270,
    },
  });
  expect(style.toJSON().textFrame).toEqual({
    horizontalAlign: 1,
    verticalAlign: 2,
    textDirection: 2,
  });
});

it('exposes hit-test and resize identifiers without claiming region classification support', () => {
  expect([Shapes.HitTestLineEnd.head, Shapes.HitTestLineEnd.tail]).toEqual([
    'head',
    'tail',
  ]);
  expect([
    Shapes.HitTestType.body,
    Shapes.HitTestType.lineEnd,
    Shapes.HitTestType.resize,
  ]).toEqual(['body', 'lineEnd', 'resize']);
  expect([
    Shapes.ResizeHandleType.topLeft,
    Shapes.ResizeHandleType.bottomRight,
  ]).toEqual(['topLeft', 'bottomRight']);
  expect([
    Shapes.ResizeMode.aspect,
    Shapes.ResizeMode.horizontal,
    Shapes.ResizeMode.vertical,
  ]).toEqual([0, 1, 2]);
});
