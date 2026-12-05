import { expect, it, vi } from 'vitest';
import { GC } from '../lib/main.ts';
import { paintFillObject } from '../lib/fill-objects.ts';
import { hyperlinkTargetName } from '../lib/interaction-edit-utils.ts';

const SS = GC.Spread.Sheets;

it('preserves alignment, text direction and combined decoration flags in worksheet styles', () => {
  const book = new SS.Workbook();
  const sheet = book.getActiveSheet();
  const style = new SS.Style();
  style.hAlign = SS.HorizontalAlign.distributed;
  style.vAlign = SS.VerticalAlign.bottom;
  style.textDirection = SS.TextDirectionType.rightToLeft;
  style.textDecoration =
    SS.TextDecorationType.underline | SS.TextDecorationType.lineThrough;
  sheet.setStyle(0, 0, style);

  const restored = new SS.Workbook();
  restored.fromJSON(book.toJSON());
  expect(restored.getActiveSheet().getStyle(0, 0)).toMatchObject({
    hAlign: 5,
    vAlign: 2,
    textDirection: 2,
    textDecoration: 3,
  });
});

it('uses PatternType in an object fill to paint the selected ink instead of only the base color', () => {
  const fillRect = vi.fn();
  const context = { fillStyle: '', fillRect };
  // The pattern painter only uses these two CanvasRenderingContext2D members.
  paintFillObject(
    context as unknown as CanvasRenderingContext2D,
    {
      type: SS.PatternType.darkHorizontal,
      patternColor: 'red',
      backgroundColor: 'white',
    },
    0,
    0,
    2,
    4,
    (color) => color,
  );
  expect(fillRect.mock.calls).toEqual([
    [0, 0, 2, 4],
    [0, 1, 1, 1],
    [1, 1, 1, 1],
    [0, 2, 1, 1],
    [1, 2, 1, 1],
  ]);
  expect(context.fillStyle).toBe('red');
});

it('stores hyperlink targets from both public namespaces and maps them to browser target names', () => {
  const sheet = new SS.Worksheet('Links');
  const targets = [
    SS.HyperlinkTargetType.blank,
    SS.Hyperlink.HyperlinkTargetType.self,
    SS.HyperlinkTargetType.parent,
    SS.Hyperlink.HyperlinkTargetType.top,
  ];
  const names = ['_blank', '_self', '_parent', '_top'];
  targets.forEach((target, row) => {
    sheet.setHyperlink(row, 0, { url: 'https://example.com', target });
    expect(sheet.getHyperlink(row, 0)).toMatchObject({
      target,
      url: 'https://example.com',
    });
    expect(hyperlinkTargetName(target)).toBe(names[row]);
  });
});

it('exposes stable codes for list, number fitting, baseline and visual state options without claiming rendering support', () => {
  expect([
    SS.ListType.disc,
    SS.ListType.decimal,
    SS.ListType.lowerGreek,
  ]).toEqual([0, 3, 8]);
  expect([SS.NumbersFitMode.mask, SS.NumbersFitMode.overflow]).toEqual([0, 1]);
  expect([
    SS.VertAlign.normal,
    SS.VertAlign.superscript,
    SS.VertAlign.subscript,
  ]).toEqual([0, 1, 2]);
  expect([
    SS.VisualState.normal,
    SS.VisualState.highlight,
    SS.VisualState.selected,
    SS.VisualState.active,
    SS.VisualState.hover,
  ]).toEqual([0, 1, 2, 3, 4]);
});
