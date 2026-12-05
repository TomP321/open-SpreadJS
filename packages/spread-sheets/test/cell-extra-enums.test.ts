import { expect, it, vi } from 'vitest';
import { GC } from '../lib/main.ts';
import { drawDecoration } from '../lib/features/cell-extra-decoration.ts';
import {
  drawWatermark,
  layoutButtons,
  visibleButtons,
} from '../lib/features/cell-extras.ts';

const {
  ButtonImageType,
  ButtonPosition,
  ButtonVisibility,
  CaptionAlignment,
  CalendarPage,
  CalendarStartDay,
  CornerPosition,
  DropdownListValue,
  DropDownType,
  IconPosition,
  ImeMode,
  LabelAlignment,
  LabelVisibility,
  LayoutDirection,
  LayoutDisplayAs,
  Style,
} = GC.Spread.Sheets;

it('uses public button enums to resolve visibility, placement and glyph options', () => {
  const style = new Style({
    cellButtons: [
      {
        position: ButtonPosition.left,
        imageType: ButtonImageType.plus,
        visibility: ButtonVisibility.always,
        width: 20,
      },
      {
        position: ButtonPosition.right,
        imageType: ButtonImageType.custom,
        visibility: ButtonVisibility.onSelected,
        captionAlign: CaptionAlignment.left,
        width: 30,
      },
      {
        visibility: ButtonVisibility.onEditing,
        imageType: ButtonImageType.clear,
      },
    ],
  });
  expect(
    visibleButtons(style, { active: false, editing: false }).map(
      (button) => button.index,
    ),
  ).toEqual([0]);
  const selected = visibleButtons(style, { active: true, editing: false });
  expect(
    selected.map((button) => [button.captionAlign, button.imageType]),
  ).toEqual([
    [1, 9],
    [0, 1],
  ]);
  const layout = layoutButtons(
    selected,
    { x: 0, y: 0, width: 100, height: 20 },
    '14px Calibri',
    1,
  );
  expect(layout.map((button) => [button.side, button.x])).toEqual([
    ['left', 0],
    ['right', 70],
  ]);
  expect(
    visibleButtons(style, { active: true, editing: true }).map(
      (button) => button.imageType,
    ),
  ).toEqual([9, 1, 2]);
});

it('combines corner flags and places a watermark with the public label enums', () => {
  const noop = () => undefined;
  const moveTo = vi.fn();
  const fillText = vi.fn();
  // Only the canvas operations used by the two painters are needed for this recording context.
  const context = {
    save: noop,
    restore: noop,
    beginPath: noop,
    rect: noop,
    clip: noop,
    closePath: noop,
    lineTo: noop,
    fill: noop,
    stroke: noop,
    moveTo,
    fillText,
  } as unknown as CanvasRenderingContext2D;
  const rect = { x: 0, y: 0, width: 100, height: 40 };
  drawDecoration(
    context,
    {
      decoration: {
        cornerFold: {
          size: 6,
          position: CornerPosition.leftTop | CornerPosition.rightBottom,
        },
      },
    },
    rect,
    1,
    noop,
  );
  expect(moveTo.mock.calls).toEqual([
    [0, 0],
    [100, 40],
  ]);
  const style = new Style({
    watermark: 'Label',
    labelOptions: {
      alignment: LabelAlignment.bottomLeft,
      visibility: LabelVisibility.visible,
      margin: '2',
    },
  });
  drawWatermark(context, style, rect, 1, true, '14px Calibri');
  expect(fillText).toHaveBeenCalledWith('Label', 2, 24);
});

it('preserves dropdown and editor metadata even without a picker implementation', () => {
  const style = new Style({
    dropDowns: [
      {
        type: DropDownType.dateTimePicker,
        option: {
          calendarPage: CalendarPage.month,
          startDay: CalendarStartDay.monday,
        },
      },
      {
        type: DropDownType.list,
        option: {
          items: [{ text: 'Open', value: 'open' }],
          valueType: DropdownListValue.array,
          layout: {
            direction: LayoutDirection.vertical,
            displayAs: LayoutDisplayAs.tree,
          },
        },
      },
    ],
    imeMode: ImeMode.active,
    decoration: {
      icons: [{ src: 'marker.png', position: IconPosition.outsideLeft }],
    },
  });
  const restored = new Style();
  restored.fromJSON(style.toJSON() ?? {});
  expect(restored.toJSON()).toEqual({
    dropDowns: [
      { type: 1, option: { calendarPage: 2, startDay: 1 } },
      {
        type: 4,
        option: {
          items: [{ text: 'Open', value: 'open' }],
          valueType: 1,
          layout: { direction: 1, displayAs: 2 },
        },
      },
    ],
    imeMode: 2,
    decoration: { icons: [{ src: 'marker.png', position: 4 }] },
  });
});
