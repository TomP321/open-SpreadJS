/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 140 regression: the ribbon color-scale presets must not serialize unset scale
// values. TASK 135 battery keys colorScaleGw/colorScaleBwr/... (12 commands): the official
// rule JSON carries types + colours only for a preset; F134's battery-5b re-implementation
// wrote `minValue`/`maxValue` unconditionally, which serialized presets as 0-values.
// The explicit-value side (task134-cf-dv `scale3num.json` / `bar1.json` / `barAuto.json`)
// stays pinned there — an ASSIGNED value (even 0) serializes.
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const S = GC.Spread.Sheets;
const CF = S.ConditionalFormatting;
const range = (row: number, col: number, rowCount = 1, colCount = 1) =>
  new S.Range(row, col, rowCount, colCount);

function sheet() {
  const wb = new S.Workbook();
  const sh = wb.getActiveSheet();
  sh.setRowCount(30);
  sh.setColumnCount(6);
  return sh;
}

describe('TASK 140 color-scale preset JSON (t135 colorScale* regression)', () => {
  it('the 2-colour preset carries no minValue/maxValue (colorScaleGw)', () => {
    const sh = sheet();
    const rule = sh.conditionalFormats.add2ScaleRule(
      1,
      undefined as never,
      'white',
      2,
      undefined as never,
      'green',
      [range(0, 0, 5, 3)],
    );
    const j = rule.toJSON() as Record<string, unknown>;
    expect(j.minType).toBe(1);
    expect(j.maxType).toBe(2);
    expect('minValue' in j).toBe(false);
    expect('maxValue' in j).toBe(false);
  });

  it('the 3-colour preset carries no scale values (colorScaleBwr)', () => {
    const sh = sheet();
    const rule = sh.conditionalFormats.add3ScaleRule(
      1,
      undefined as never,
      'red',
      4,
      undefined as never,
      'white',
      2,
      undefined as never,
      'blue',
      [range(0, 0, 5, 3)],
    );
    const j = rule.toJSON() as Record<string, unknown>;
    expect(j.minType).toBe(1);
    expect(j.midType).toBe(4);
    expect(j.maxType).toBe(2);
    expect('minValue' in j).toBe(false);
    expect('midValue' in j).toBe(false);
    expect('maxValue' in j).toBe(false);
  });

  it('an assigned 0 value still serializes; a sheet fromJSON round trip keeps it (batt5b barAuto semantics)', () => {
    const sh = sheet();
    const rule = sh.conditionalFormats.add2ScaleRule(
      CF.ScaleValueType.number,
      0,
      'red',
      CF.ScaleValueType.number,
      8,
      'green',
      [range(2, 1, 4, 2)],
    );
    const j = rule.toJSON() as Record<string, unknown>;
    expect(j.minValue).toBe(0);
    expect(j.maxValue).toBe(8);
    const wb = sh.getParent() as unknown as {
      toJSON(): unknown;
      fromJSON(json: unknown): void;
      getActiveSheet(): typeof sh;
    };
    wb.fromJSON(wb.toJSON());
    const j2 = (
      wb.getActiveSheet().conditionalFormats.getRules(2, 1)[0] as any
    ).toJSON() as Record<string, unknown>;
    expect(j2.minValue).toBe(0);
    expect(j2.maxValue).toBe(8);
  });

  it('a value set through the accessor serializes too', () => {
    const sh = sheet();
    const rule = sh.conditionalFormats.add2ScaleRule(
      1,
      undefined as never,
      'white',
      2,
      undefined as never,
      'green',
      [range(0, 0, 3, 1)],
    ) as any;
    rule.minValue(5);
    const j = rule.toJSON() as Record<string, unknown>;
    expect(j.minValue).toBe(5);
    expect('maxValue' in j).toBe(false);
  });
});
