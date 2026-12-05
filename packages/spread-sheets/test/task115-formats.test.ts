/**
 * TASK 115 — .xlsx fidelity fixtures from Italian Windows users.
 * Every expectation below is a black-box measurement of the official trial (19.2.5) taken
 * on 2026-11-25 through its public API in `apps/designer-compare` (`?side=official`);
 * probe transcripts live in `.probe/t115` (dumps `dump-official-*.json`, `probe-fmt*.xlsx`).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import {
  dateToSerial,
  GeneralFormatter,
  serialToDate,
} from '../lib/formatter.ts';

const { Workbook, Style, Range } = GC.Spread.Sheets;
const VIEW = GC.Spread.Sheets.SheetArea.viewport;

describe('TASK 115: Italian number-format codes (trial number engine parity)', () => {
  // The trial parses `,` inside the DECIMAL part by dropping it and keeping every
  // placeholder slot; the shown decimal length is min(slots, significantDigits + requiredZeros).
  const cases: Array<[string, number, string]> = [
    ['€ #.##0,00', 1234, '€ 1234.000'],
    ['€ #.##0,00', 1234.5, '€ 1234.5000'],
    ['€ #.##0,00', 1234.56, '€ 1234.56000'],
    ['€ #.##0,00', 1234.567, '€ 1234.56700'],
    ['€ #.##0,00', 1234.5678, '€ 1234.56780'],
    ['€ #.##0,00', 0.5, '€ .5000'],
    ['€ #.##0,00', 1234567.891, '€ 1234567.89100'],
    ['# .##0,00', 1234.567, '1234 .56700'],
    ['0.00,00', 1234.5678, '1234.5678'],
    ['0.0,0', 1234.567, '1234.57'],
    ['0.#,##', 1234, '1234.'],
    ['0.#,##', 1234.5678, '1234.568'],
    // Comma WITHOUT a dot merges the placeholders into the integer template (trial:
    // `0,00`/1234.5 -> "1,235", `##0,00`/0.5 -> "001").
    ['0,00', 1234.5, '1,235'],
    ['##0,00', 0.5, '001'],
    ['##0,00', 1234, '1,234'],
    ['##0,00', 1234567.891, '1,234,568'],
    // Non-canonical grouping groups still group normally (`#,###0.00`/1234.5 -> "1,234.50").
    ['#,###0.00', 1234.5, '1,234.50'],
    // A comma with no preceding placeholder is a literal (`€,##0.00_)`/7.1 -> "€,7.10 ").
    ['€,##0.00_)', 7.1, '€,7.10 '],
    // Literal between placeholders splits the pattern (`# "txt.",##0`/1234.5 -> "1 txt.,235").
    ['# "txt.",##0', 1234.5, '1 txt.,235'],
    // Trailing commas are the K/M scale modifier, untouched.
    ['#,##0,', 1234567, '1,235'],
    // A locale tag without a language does not change separators on the trial (en run).
    ['[$-410]#,##0.00', 1234.5, '1,234.50'],
    // The `[$it-IT]` language tag renders as the `it` prefix on both engines.
    ['[$it-IT]#.##0,00', 1234.5, 'it1234.5000'],
    // Space thousands separators and accounting padding already matched; keep as locks.
    ['# ##0.00', 1234.5, '1 234.50'],
    ['#,##0.00_);[Red](#,##0.00)', -4321.5, '(4,321.50)'],
  ];
  for (const [format, value, expected] of cases)
    it(`${format} formats ${value} like the trial`, () => {
      expect(new GeneralFormatter(format).format(value)).toBe(expected);
    });
});

describe('TASK 115: date serial epoch of the trial', () => {
  it('maps serials uniformly from 1899-12-30 (no 1900 leap-year fiction)', () => {
    // Trial probes (probe-date-off.xlsx re-import): 0.604166 -> 30/12/1899 14:30 local;
    // 1 -> 31/12/1899; 61 -> 01/03/1900. Export of a Date (probe-date2-off.xlsx):
    // Date(1899,11,30) -> 0; Date(1900,0,1) -> 2; Date(1900,1,28) -> 60.
    expect(serialToDate(0.6041666666666666)).toEqual(
      new Date(1899, 11, 30, 14, 30),
    );
    expect(serialToDate(1)).toEqual(new Date(1899, 11, 31));
    expect(serialToDate(61)).toEqual(new Date(1900, 2, 1));
    expect(dateToSerial(new Date(1899, 11, 30))).toBe(0);
    expect(dateToSerial(new Date(1900, 0, 1))).toBe(2);
    expect(dateToSerial(new Date(1900, 1, 28))).toBe(60);
    expect(dateToSerial(new Date(2024, 2, 5, 14, 30))).toBeCloseTo(
      45356.604166666664,
      9,
    );
  });
});

describe('TASK 115: format-section colours resolve in the actual style', () => {
  it('applies the negative-section [Red] colour like the trial (built-in 40)', () => {
    const wb = new Workbook(undefined, { sheetCount: 1, allowUndo: false });
    const sh = wb.getSheet(0);
    sh.setValue(0, 0, -4321.5);
    sh.setFormatter(0, 0, '#,##0.00_);[Red](#,##0.00)', VIEW);
    expect(sh.getActualStyle(0, 0).foreColor).toBe('Red');
    expect(sh.getText(0, 0)).toBe('(4,321.50)');
    sh.setValue(1, 0, 1234.5);
    sh.setStyle(
      1,
      0,
      Object.assign(new Style(), { formatter: '#,##0.00_);[Red](#,##0.00)' }),
      VIEW,
    );
    // positive value: no section colour -> the sheet default stays
    expect(String(sh.getActualStyle(1, 0).foreColor ?? '')).not.toBe('Red');
    // an explicit cell foreColor beats the format colour (Excel semantics)
    sh.setValue(2, 0, -1);
    const withColor = new Style();
    withColor.foreColor = '#00ff00';
    withColor.formatter = '#,##0.00_);[Red](#,##0.00)';
    sh.setStyle(2, 0, withColor, VIEW);
    expect(sh.getActualStyle(2, 0).foreColor).toBe('#00ff00');
    wb.destroy();
  });
});

describe('TASK 115: icon set rules accept the trial call shapes', () => {
  it('stores string icon-set names verbatim and tolerates the legacy 3-argument form', () => {
    const wb = new Workbook(undefined, { sheetCount: 1, allowUndo: false });
    const sh = wb.getSheet(0);
    const cf = sh.conditionalFormats;
    // the trial keeps a string icon-set name (probe: iconSetType() === '3TrafficLights1')
    type IconRule = ReturnType<typeof cf.addIconSetRule> & {
      iconSetType(): string | number;
    };
    const rule = cf.addIconSetRule('3TrafficLights1', [
      new Range(0, 0, 5, 1),
    ]) as IconRule;
    expect(rule.iconSetType()).toBe('3TrafficLights1');
    expect(rule.ruleType()).toBe(13);
    cf.removeRule(rule);
    // the older (iconSetType, filterConditionType, ranges) sample call must not throw
    const legacy = cf.addIconSetRule('4TrafficLights', '3', [
      new Range(1, 1, 5, 1),
    ]) as IconRule;
    expect(legacy.iconSetType()).toBe('4TrafficLights');
    expect(legacy.ranges().length).toBe(1);
    cf.removeRule(legacy);
    // numeric enum keeps working
    const numeric = cf.addIconSetRule(
      GC.Spread.Sheets.ConditionalFormatting.IconSetType.threeArrowsColored,
      [new Range(2, 2, 5, 1)],
    ) as IconRule;
    expect(numeric.iconSetType()).toBe(0);
    wb.destroy();
  });
});

describe('TASK 115: color-scale anchors interpolate sorted by value (trial probe)', () => {
  it('renders num/min/percent anchors ordered by their computed values', () => {
    const wb = new Workbook(undefined, { sheetCount: 1, allowUndo: false });
    const sh = wb.getSheet(0);
    for (let r = 0; r < 5; r++) sh.setValue(r, 0, r + 1);
    // min = number 1 (red), mid = highestValue/8 (-> data max 5, yellow), max = number 25 (green)
    sh.conditionalFormats.add3ScaleRule(
      0,
      1,
      '#ff0000',
      2,
      8,
      '#ffff00',
      0,
      25,
      '#00ff00',
      [new Range(0, 0, 5, 1)],
    );
    const colors = [0, 1, 2, 3, 4].map(
      (r) => sh.getActualStyle(r, 0).backColor,
    );
    // anchors sort to [1:red, 5:yellow, 25:green]: v=2 -> t=(2-1)/(5-1)=0.25 -> (255,63,0)
    // (trial probe 2026-11-26: p2 = 'rgba(255,63,0,1)' — channels FLOOR: 255*0.25 = 63.75 -> 63)
    expect(colors[0]).toBe('#ff0000');
    expect(colors[4]).toBe('rgba(255,255,0,1)');
    expect(colors[1]).toBe('rgba(255,63,0,1)');
    wb.destroy();
  });
});

describe('TASK 115: dynamic functions inside legacy array formulas', () => {
  it('evaluates =UNIQUE() in a CSE array formula, keeps #NAME? in scalar context', () => {
    // Trial: a t="array" formula materialises UNIQUE over its range (probe off-frm/ours-frm),
    // while a plain `=UNIQUE()` cell answers #NAME? when allowDynamicArray is off (probe live).
    const wb = new Workbook(undefined, { sheetCount: 1, allowUndo: false });
    const sh = wb.getSheet(0);
    for (let r = 0; r < 5; r++) sh.setValue(r, 0, r + 1);
    sh.setValue(5, 0, 1);
    sh.setArrayFormula(0, 2, 6, 1, '=UNIQUE(A1:A6)', VIEW);
    wb.calculate(GC.Spread.Sheets.CalculationType.all);
    expect(sh.getValue(1, 2)).toBe(2);
    expect(sh.getValue(2, 2)).toBe(3);
    sh.setFormula(0, 4, '=UNIQUE(A1:A6)');
    wb.calculate(GC.Spread.Sheets.CalculationType.all);
    expect(String(sh.getValue(0, 4))).toContain('#NAME?');
    wb.destroy();
  });
});

describe('TASK 115: XLSX-imported charts rebuild the trial chart space', () => {
  it('turns a minimal __rebuild shape into a full chart with series, type and geometry', async () => {
    // The IO reader emits this shape after parsing an xlsx chart part (see
    // packages/spread-sheets-io/src/drawings.ts); the core must restore a chart that
    // behaves like `charts.add(...)` produced it on the trial.
    const shape = {
      name: 'Colonne',
      shapeType: 8,
      alt: '',
      shapeData: {
        anchorType: 0,
        startPoint: { row: 12, col: 0, rowOffset: 10, colOffset: 20 },
        endPoint: { row: 22, col: 5, rowOffset: 10, colOffset: 10 },
        editAs: 0,
        graphicFrame: {
          shapeType: 8,
          nvGraphicFramePr: {
            cNvPr: { id: 3, name: 'Colonne', hidden: false, title: '' },
          },
          xfrm: {
            flipH: false,
            flipV: false,
            rot: 0,
            off: { x: 20, y: 250 },
            ext: { cx: 300, cy: 200 },
          },
          graphic: {
            graphicData: {
              chart: {
                useAnimation: false,
                chartSpace: {
                  __rebuild: true,
                  chart: {
                    plotArea: {
                      chartGroups: [
                        {
                          chartType: 6,
                          barDir: 1,
                          grouping: 1,
                          gapWidth: 150,
                          overlap: -27,
                          ser: [
                            {
                              idx: 0,
                              order: 0,
                              tx: { strRef: { f: 'Oggetti!$B$1' } },
                              cat: { strRef: { f: 'Oggetti!$A$2:$A$5' } },
                              val: { numRef: { f: 'Oggetti!$B$2:$B$5' } },
                            },
                          ],
                        },
                      ],
                    },
                    legend: { legendPos: 4 },
                  },
                },
              },
            },
          },
        },
      },
    };
    const wb = new Workbook(undefined, { sheetCount: 1, allowUndo: false });
    wb.fromJSON({
      sheets: {
        Oggetti: { name: 'Oggetti', data: {}, shapes: [shape] },
      } as never,
    });
    const sh = wb.getSheet(0);
    const charts = sh.charts.all();
    expect(charts.length).toBe(1);
    const chart = charts[0];
    expect(chart.name()).toBe('Colonne');
    expect(chart.chartType()).toBe(
      GC.Spread.Sheets.Charts.ChartType.columnClustered,
    );
    expect([chart.x(), chart.y(), chart.width(), chart.height()]).toEqual([
      20, 250, 300, 200,
    ]);
    const space = (
      chart.toJSON() as never as {
        shapeData: {
          graphicFrame: {
            graphic: {
              graphicData: { chart: { chartSpace: Record<string, never> } };
            };
          };
        };
      }
    ).shapeData.graphicFrame.graphic.graphicData.chart.chartSpace;
    expect(space.__rebuild).toBeUndefined();
    const group = (
      space.chart as never as {
        plotArea: { chartGroups: Record<string, never>[] };
      }
    ).plotArea.chartGroups[0];
    expect(group.chartType).toBe(6);
    expect(
      (
        (group.ser as never as Record<string, never>[])[0].val as never as {
          numRef: { f: string };
        }
      ).numRef.f,
    ).toBe('Oggetti!$B$2:$B$5');
    wb.destroy();
  });
});

describe('TASK 115: sheet lookup APIs match the trial argument handling', () => {
  it('getSheetIndex answers null (never a throw) for non-name arguments', () => {
    // Trial probe (live Designer): getSheetIndex(Worksheet), getSheetIndex(0),
    // getSheetIndex('nope') all answer null; getSheetFromName is case-sensitive.
    const wb = new Workbook(undefined, { sheetCount: 2, allowUndo: false });
    expect(wb.getSheetIndex(wb.getSheet(0) as unknown as string)).toBeNull();
    expect(wb.getSheetIndex(0 as unknown as string)).toBeNull();
    expect(wb.getSheetIndex(undefined as unknown as string)).toBeNull();
    expect(wb.getSheetFromName('NoSuchSheet')).toBeUndefined();
    wb.setActiveSheetIndex(0);
    wb.getSheet(0).name('Data');
    expect(wb.getSheetIndex('Data')).toBe(0);
    expect(wb.getSheetIndex('data')).toBeNull();
    wb.destroy();
  });
});

describe('TASK 115: imported conditional-format rule getters match the trial (excf/off-cf1 probes)', () => {
  const sheetWith = (rules: unknown[]) => {
    const wb = new Workbook();
    const sh = wb.getSheet(0);
    (
      sh as never as { conditionalFormats: { fromJSON(json: unknown): void } }
    ).conditionalFormats.fromJSON({ rules });
    return { wb, cf: sh.conditionalFormats };
  };

  it('restores iconSetType and thresholds; scale slots stay null with midValue 50 / maxType autoMax', () => {
    const { wb, cf } = sheetWith([
      {
        ruleType: 13,
        priority: 2,
        ranges: [{ row: 10, col: 7, rowCount: 5, colCount: 1 }],
        iconSetType: 5,
        iconCriteria: [
          { isGreaterThanOrEqualTo: true, iconValueType: 4, iconValue: 33 },
          { isGreaterThanOrEqualTo: true, iconValueType: 4, iconValue: 67 },
        ],
      },
    ]);
    const rule = cf.getRules()[0] as never as Record<string, () => unknown>;
    // trial (dump-official-excf): iconSetType 5, min*/mid*Type/mid*Color null, midValue 50, maxType 7
    expect(rule.iconSetType()).toBe(5);
    expect(
      (rule.iconCriteria() as Array<{ iconValue: unknown }>)[0].iconValue,
    ).toBe(33);
    expect(rule.midValue()).toBe(50);
    expect(rule.maxType()).toBe(7);
    expect(rule.minType()).toBeNull();
    expect(rule.midType()).toBeNull();
    expect(rule.maxValue()).toBeNull();
    wb.destroy();
  });

  it('reports null for the dataBar scale slots the rule never uses (off-cf1)', () => {
    const { wb, cf } = sheetWith([
      {
        ruleType: 12,
        priority: 1,
        ranges: [{ row: 5, col: 7, rowCount: 5, colCount: 1 }],
        minType: 0,
        minValue: '=1',
        maxType: 3,
        maxValue: '=27',
        color: '#638ec6',
      },
    ]);
    const rule = cf.getRules()[0] as never as Record<string, () => unknown>;
    expect(rule.midType()).toBeNull();
    expect(rule.midValue()).toBeNull();
    expect(rule.midColor()).toBeNull();
    expect(rule.minColor()).toBeNull();
    expect(rule.maxColor()).toBeNull();
    expect(rule.minValue()).toBe('=1');
    wb.destroy();
  });

  it('carries formula, treatNullValueAsZero and ranges in a cellValue condition; text() is null (excf)', () => {
    const { wb, cf } = sheetWith([
      {
        ruleType: 1,
        priority: 1,
        operator: 2,
        value1: '=3',
        formula: '3',
        ranges: [{ row: 0, col: 8, rowCount: 5, colCount: 1 }],
      },
    ]);
    const rule = cf.getRules()[0] as never as Record<string, () => unknown>;
    const cond = JSON.parse(JSON.stringify(rule.condition()));
    // trial (dump-official-excf cellIs): expected '=3', formula '3', ranges…, treatNullValueAsZero true
    expect(cond).toMatchObject({
      compareType: 2,
      expected: '=3',
      formula: '3',
      treatNullValueAsZero: true,
    });
    expect(cond.ranges).toEqual([{ row: 0, col: 8, rowCount: 5, colCount: 1 }]);
    expect(rule.text()).toBeNull();
    wb.destroy();
  });
});
