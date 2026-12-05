/*
 * TASK 157 item 1 — LineBorder colour, measured on the 19.2.5 trial
 * (`.probe/t157/k1l-tojson.mjs`, `k1k-import.mjs`, `k1i-lineborder2.mjs`):
 * a border is always a `LineBorder` whose colour reads back `black` when nothing was
 * given, and the workbook JSON drops that default colour (so a `{style:1}` gallery border
 * round-trips unchanged while `getStyle().borderBottom.color` still says `black`).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook, LineBorder, Style } = GC.Spread.Sheets;

const sheetOf = (json: object) => {
  const book = new Workbook();
  book.fromJSON(json);
  return book.getActiveSheet();
};

/** A1's cell record in the sheet's own JSON (`data.dataTable[0][0]`). */
const cellJson = (
  sheet: ReturnType<typeof sheetOf>,
): Record<string, unknown> => {
  const data = sheet.toJSON().data as unknown as {
    dataTable: Record<string, Record<string, unknown>>;
  };
  return data.dataTable['0']['0'] as Record<string, unknown>;
};

describe('TASK 157: LineBorder colour', () => {
  it('the constructor leaves no empty colour behind', () => {
    expect(new LineBorder().color).toBe('black');
    expect(new LineBorder().style).toBe(0);
    expect(new LineBorder(undefined, 1).color).toBe('black');
    // Trial: `new LineBorder('', 1)` also reports 'black' (the empty value is not kept).
    expect(new LineBorder('', 1).color).toBe('black');
    expect(new LineBorder('red', 2).color).toBe('red');
  });

  it('toJSON writes the colour only when it is not the default', () => {
    expect(new LineBorder('black', 1).toJSON()).toEqual({ style: 1 });
    expect(new LineBorder(undefined, 0).toJSON()).toEqual({ style: 0 });
    // '#000000'/'#000' are NOT the default spelling: the trial writes them out verbatim.
    expect(new LineBorder('#000000', 1).toJSON()).toEqual({
      color: '#000000',
      style: 1,
    });
    expect(new LineBorder('#000', 1).toJSON()).toEqual({
      color: '#000',
      style: 1,
    });
    expect(new LineBorder('Accent 1', 1).toJSON()).toEqual({
      color: 'Accent 1',
      style: 1,
    });
    expect(new LineBorder('red', 1).toJSON()).toEqual({
      color: 'red',
      style: 1,
    });
  });

  it('a Style-assigned border reads back with colour black and serializes without it', () => {
    const book = new Workbook();
    const sheet = book.getActiveSheet();
    const style = new Style();
    style.borderBottom = new LineBorder(undefined, 1);
    sheet.setStyle(0, 0, style);
    const live = sheet.getStyle(0, 0)?.borderBottom as InstanceType<
      typeof LineBorder
    >;
    expect(live.color).toBe('black');
    expect(live.style).toBe(1);
    expect(
      (
        sheet.getActualStyle(0, 0).borderBottom as
          InstanceType<typeof LineBorder> | undefined
      )?.color,
    ).toBe('black');
    expect(
      (cellJson(sheet).style as Record<string, unknown>).borderBottom,
    ).toEqual({ style: 1 });
  });

  it('importing {"style":1} reports colour black and re-serializes without the colour', () => {
    const sheet = sheetOf({
      namedStyles: [],
      sheets: {
        Sheet1: {
          name: 'Sheet1',
          data: {
            dataTable: { 0: { 0: { style: { borderBottom: { style: 1 } } } } },
          },
        },
      },
    });
    const border = sheet.getStyle(0, 0)?.borderBottom as InstanceType<
      typeof LineBorder
    >;
    expect(border.color).toBe('black');
    expect(border.style).toBe(1);
    expect(
      (cellJson(sheet).style as Record<string, unknown>).borderBottom,
    ).toEqual({ style: 1 });
  });

  it('an explicit black colour is dropped on export like the trial does', () => {
    const sheet = sheetOf({
      namedStyles: [],
      sheets: {
        Sheet1: {
          name: 'Sheet1',
          data: {
            dataTable: {
              0: {
                0: { style: { borderBottom: { style: 1, color: 'black' } } },
              },
            },
          },
        },
      },
    });
    expect(cellJson(sheet).style).toEqual({ borderBottom: { style: 1 } });
  });

  it('an explicit non-default colour round-trips', () => {
    const sheet = sheetOf({
      namedStyles: [],
      sheets: {
        Sheet1: {
          name: 'Sheet1',
          data: {
            dataTable: {
              0: {
                0: { style: { borderBottom: { style: 3, color: '#ff0000' } } },
              },
            },
          },
        },
      },
    });
    const border = sheet.getStyle(0, 0)?.borderBottom as InstanceType<
      typeof LineBorder
    >;
    expect(border.color).toBe('#ff0000');
    expect(border.style).toBe(3);
    expect(
      (cellJson(sheet).style as Record<string, unknown>).borderBottom,
    ).toEqual({ color: '#ff0000', style: 3 });
  });
});
