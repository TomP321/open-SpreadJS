/**
 * TASK 134 family 5 — conditional formatting & data validation parity.
 *
 * Every expectation below is the value the official 19.2.5 trial answers for the same public
 * call, measured by the paired dev battery `apps/designer-compare/src/t134-batt5.ts` /
 * `t134-batt5b.ts` (`?side=official` vs `?side=ours`, JSON-diffed); the battery key is cited
 * per test.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const S = GC.Spread.Sheets;
const CF = S.ConditionalFormatting;
const DV = S.DataValidation;

const style = (props: Partial<InstanceType<typeof S.Style>>) =>
  Object.assign(new S.Style(), props);
/** The rule getters the official d.ts declares on ConditionRuleBase (our class exposes them on the subclasses). */
type RuleView = {
  value1(): unknown;
  value2(): unknown;
  operator(): unknown;
  text(): unknown;
  type(): unknown;
  rank(): unknown;
  formula(): unknown;
};
const v = (rule: unknown) => rule as RuleView;
const range = (row: number, col: number, rowCount = 1, colCount = 1) =>
  new S.Range(row, col, rowCount, colCount);

function sheet() {
  const wb = new S.Workbook();
  const sh = wb.getActiveSheet();
  sh.setRowCount(60);
  sh.setColumnCount(10);
  return sh;
}

describe('TASK 134 cell-value rule JSON and getters', () => {
  it('writes the trial key order and the expression form of a text value (batt5 `cellStr.json`)', () => {
    const sh = sheet();
    const rule = sh.conditionalFormats.addCellValueRule(
      CF.ComparisonOperators.greaterThan,
      '5',
      '',
      style({ backColor: '#f00' }),
      [range(0, 0, 2, 2)],
    );
    expect(JSON.stringify(rule.toJSON())).toBe(
      '{"ruleType":1,"style":{"backColor":"#f00"},"operator":2,"formula":"\\"5\\"","ranges":[{"row":0,"col":0,"rowCount":2,"colCount":2}],"value1":"=\\"5\\""}',
    );
  });

  it('keeps numeric values as numbers and writes no `formula` (batt5b `gtNum.json`)', () => {
    const sh = sheet();
    const rule = sh.conditionalFormats.addCellValueRule(
      CF.ComparisonOperators.greaterThan,
      5,
      '',
      style({ backColor: '#f00' }),
      [range(3, 0)],
    );
    expect(JSON.stringify(rule.toJSON())).toBe(
      '{"ruleType":1,"style":{"backColor":"#f00"},"operator":2,"ranges":[{"row":3,"col":0,"rowCount":1,"colCount":1}],"value1":5}',
    );
  });

  it('keeps every explicit operator and omits it only when none was given (supervisor trial probe)', () => {
    // Trial: equalsTo/notEqualsTo keep `operator` 0/1 in toJSON and operator(); an undefined operator is omitted and reads null.
    const eq = sheet().conditionalFormats.addCellValueRule(
      CF.ComparisonOperators.equalsTo,
      7,
      '',
      style({ backColor: '#f00' }),
      [range(4, 0)],
    );
    const neq = sheet().conditionalFormats.addCellValueRule(
      CF.ComparisonOperators.notEqualsTo,
      'abc',
      '',
      style({ backColor: '#f00' }),
      [range(5, 0)],
    );
    const none = sheet().conditionalFormats.addCellValueRule(
      undefined as unknown as number,
      7,
      '',
      style({ backColor: '#f00' }),
      [range(4, 0)],
    );
    expect(JSON.stringify(eq.toJSON())).toBe(
      '{"ruleType":1,"style":{"backColor":"#f00"},"operator":0,"ranges":[{"row":4,"col":0,"rowCount":1,"colCount":1}],"value1":7}',
    );
    expect(JSON.stringify(neq.toJSON())).toBe(
      '{"ruleType":1,"style":{"backColor":"#f00"},"operator":1,"formula":"\\"abc\\"","ranges":[{"row":5,"col":0,"rowCount":1,"colCount":1}],"value1":"=\\"abc\\""}',
    );
    expect(JSON.stringify(none.toJSON())).toBe(
      '{"ruleType":1,"style":{"backColor":"#f00"},"ranges":[{"row":4,"col":0,"rowCount":1,"colCount":1}],"value1":7}',
    );
    const op = (r: unknown) => (r as { operator(): unknown }).operator();
    expect(op(eq)).toBe(0);
    expect(op(neq)).toBe(1);
    expect(op(none)).toBeNull();
    expect(v(eq).value2()).toBe('=""'); // an empty bound stays its own text
  });

  it('writes `value2` only for between/notBetween (batt5b `betweenNum.json`, probe `numEq`)', () => {
    const sh = sheet();
    const between = sh.conditionalFormats.addCellValueRule(
      CF.ComparisonOperators.between,
      1,
      10,
      style({ backColor: '#f00' }),
      [range(2, 0)],
    );
    expect(JSON.stringify(between.toJSON())).toBe(
      '{"ruleType":1,"style":{"backColor":"#f00"},"operator":6,"ranges":[{"row":2,"col":0,"rowCount":1,"colCount":1}],"value1":1,"value2":10}',
    );
  });

  it('reports the expression form from the getters and null for unused slots (batt5 `cellStr.get`, `dup.get`)', () => {
    const sh = sheet();
    const text = sh.conditionalFormats.addCellValueRule(
      CF.ComparisonOperators.greaterThan,
      '5',
      '',
      style({ backColor: '#f00' }),
      [range(0, 0)],
    );
    expect(v(text).value1()).toBe('="5"');
    expect(v(text).value2()).toBe('="5"'); // battery: an unset value2 mirrors value1
    expect(v(text).operator()).toBe(2);
    expect(v(text).text()).toBeNull();
    expect(v(text).type()).toBeNull();
    expect(v(text).rank()).toBeNull();
    expect(v(text).formula()).toBe('"5"');
    const dup = sh.conditionalFormats.addDuplicateRule(
      style({ backColor: '#f00' }),
      [range(12, 0, 2, 2)],
    );
    expect(v(dup).value1()).toBeUndefined();
    expect(v(dup).value2()).toBeUndefined();
    expect(v(dup).operator()).toBeNull();
    expect(v(dup).type()).toBeNull();
    expect(v(dup).rank()).toBeNull();
    expect(v(dup).formula()).toBeUndefined();
  });

  it('formula rules answer value1/value2 as `=<formula>` (batt5 `formula1.get`; key order re-measured by the supervisor)', () => {
    const sh = sheet();
    const rule = sh.conditionalFormats.addFormulaRule(
      '$B$1>2',
      style({ backColor: '#0f0' }),
      [range(0, 1)],
    );
    expect((rule as unknown as { value1(): unknown }).value1()).toBe('=$B$1>2');
    expect((rule as unknown as { value2(): unknown }).value2()).toBe('=$B$1>2');
    expect((rule as unknown as { operator(): unknown }).operator()).toBeNull();
    expect(JSON.stringify(rule.toJSON())).toBe(
      '{"ruleType":3,"style":{"backColor":"#0f0"},"formula":"$B$1>2","ranges":[{"row":0,"col":1,"rowCount":1,"colCount":1}],"value1":"=$B$1>2"}',
    );
  });

  it('top10 rules write type/rank before ranges and isPercent after them (batt5b `top10pct.json`)', () => {
    const sh = sheet();
    const rule = sh.conditionalFormats.addTop10Rule(
      CF.Top10ConditionType.top,
      15,
      style({ backColor: '#f00' }),
      [range(6, 0)],
      true,
    );
    expect(JSON.stringify(rule.toJSON())).toBe(
      '{"ruleType":5,"style":{"backColor":"#f00"},"type":0,"rank":15,"ranges":[{"row":6,"col":0,"rowCount":1,"colCount":1}],"isPercent":true}',
    );
    const plain = sh.conditionalFormats.addTop10Rule(
      CF.Top10ConditionType.bottom,
      5,
      style({ backColor: '#f00' }),
      [range(7, 0)],
    );
    expect(JSON.stringify(plain.toJSON())).toBe(
      '{"ruleType":5,"style":{"backColor":"#f00"},"type":1,"rank":5,"ranges":[{"row":7,"col":0,"rowCount":1,"colCount":1}]}',
    );
  });

  it('duplicate/unique/average/date rules write only style and type (batt5 `dup.json`/`avg.json`/`date1.json`)', () => {
    const sh = sheet();
    expect(
      JSON.stringify(
        sh.conditionalFormats
          .addDuplicateRule(style({ backColor: '#f00' }), [range(12, 0, 2, 2)])
          .toJSON(),
      ),
    ).toBe(
      '{"ruleType":7,"style":{"backColor":"#f00"},"ranges":[{"row":12,"col":0,"rowCount":2,"colCount":2}]}',
    );
    expect(
      JSON.stringify(
        sh.conditionalFormats
          .addUniqueRule(style({ backColor: '#f00' }), [range(12, 0, 2, 2)])
          .toJSON(),
      ),
    ).toBe(
      '{"ruleType":6,"style":{"backColor":"#f00"},"ranges":[{"row":12,"col":0,"rowCount":2,"colCount":2}]}',
    );
    expect(
      JSON.stringify(
        sh.conditionalFormats
          .addAverageRule(
            CF.AverageConditionType.above,
            style({ backColor: '#f00' }),
            [range(12, 0, 2, 2)],
          )
          .toJSON(),
      ),
    ).toBe(
      '{"ruleType":8,"style":{"backColor":"#f00"},"type":0,"ranges":[{"row":12,"col":0,"rowCount":2,"colCount":2}]}',
    );
    expect(
      JSON.stringify(
        sh.conditionalFormats
          .addDateOccurringRule(
            CF.DateOccurringType.today,
            style({ backColor: '#f00' }),
            [range(15, 0, 2, 2)],
          )
          .toJSON(),
      ),
    ).toBe(
      '{"ruleType":4,"style":{"backColor":"#f00"},"type":0,"ranges":[{"row":15,"col":0,"rowCount":2,"colCount":2}]}',
    );
  });

  it('text rules keep operator+text before ranges (batt5 `text1.json`)', () => {
    const sh = sheet();
    const rule = sh.conditionalFormats.addSpecificTextRule(
      CF.TextComparisonOperators.contains,
      'ab',
      style({ foreColor: '#00f' }),
      [range(1, 1)],
    );
    expect(JSON.stringify(rule.toJSON())).toBe(
      '{"ruleType":2,"style":{"foreColor":"#00f"},"operator":0,"text":"ab","ranges":[{"row":1,"col":1,"rowCount":1,"colCount":1}]}',
    );
  });
});

describe('TASK 134 scale, data-bar and icon rule JSON', () => {
  it('writes ranges then min/max then the mid pair, without `midValue` (batt5b `scale3num.json`, batt5 `scale3.json`)', () => {
    const sh = sheet();
    const rule = sh.conditionalFormats.add3ScaleRule(
      CF.ScaleValueType.number,
      0,
      '#ff0000',
      CF.ScaleValueType.percentile,
      50,
      '#ffff00',
      CF.ScaleValueType.number,
      10,
      '#00ff00',
      [range(10, 0)],
    );
    expect(JSON.stringify(rule.toJSON())).toBe(
      '{"ruleType":11,"ranges":[{"row":10,"col":0,"rowCount":1,"colCount":1}],"minType":0,"minValue":0,"minColor":"#ff0000","maxType":0,"maxValue":10,"maxColor":"#00ff00","midType":4,"midColor":"#ffff00"}',
    );
    expect((rule as unknown as { midValue(): number }).midValue()).toBe(50); // the value is still reachable through the accessor
  });

  it('data bars write ranges, color, then the min/max pairs (batt5 `bar1.json`, batt5b `barAuto.json`)', () => {
    const sh = sheet();
    const rule = sh.conditionalFormats.addDataBarRule(
      CF.ScaleValueType.number,
      0,
      CF.ScaleValueType.number,
      10,
      '#638ec6',
      [range(20, 0)],
    );
    expect(JSON.stringify(rule.toJSON())).toBe(
      '{"ruleType":12,"ranges":[{"row":20,"col":0,"rowCount":1,"colCount":1}],"color":"#638ec6","minType":0,"minValue":0,"maxType":0,"maxValue":10}',
    );
    const auto = sh.conditionalFormats.addDataBarRule(
      CF.ScaleValueType.automin,
      0,
      CF.ScaleValueType.automax,
      0,
      '#638ec6',
      [range(14, 0)],
    );
    expect(JSON.stringify(auto.toJSON())).toBe(
      '{"ruleType":12,"ranges":[{"row":14,"col":0,"rowCount":1,"colCount":1}],"color":"#638ec6","minValue":0,"maxValue":0}',
    );
  });

  it('icon sets default to the trial thresholds and emit `iconSetType` when set (batt5b `icon_*`, batt5 `icon1.json`)', () => {
    const sh = sheet();
    const three = sh.conditionalFormats.addIconSetRule(
      CF.IconSetType.threeArrowsColored,
      [range(16, 0)],
    );
    expect(JSON.stringify(three.toJSON())).toBe(
      '{"ruleType":13,"ranges":[{"row":16,"col":0,"rowCount":1,"colCount":1}],"iconCriteria":[{"isGreaterThanOrEqualTo":true,"iconValueType":4,"iconValue":33},{"isGreaterThanOrEqualTo":true,"iconValueType":4,"iconValue":67}],"icons":[{"iconSetType":0,"iconIndex":0},{"iconSetType":0,"iconIndex":1},{"iconSetType":0,"iconIndex":2}]}',
    );
    const unrimmed = sh.conditionalFormats.addIconSetRule(
      CF.IconSetType.threeTrafficLightsUnrimmed,
      [range(17, 3)],
    );
    const json = unrimmed.toJSON() as Record<string, unknown>;
    expect(json.iconSetType).toBe(5);
    expect(
      (json.iconCriteria as Record<string, unknown>[]).map((c) => c.iconValue),
    ).toEqual([33, 67]);
    const five = sh.conditionalFormats.addIconSetRule(
      CF.IconSetType.fiveRatings,
      [range(17, 12)],
    );
    expect(
      (five.toJSON().iconCriteria as Record<string, unknown>[]).map(
        (c) => c.iconValue,
      ),
    ).toEqual([20, 40, 60, 80]);
    const none = sh.conditionalFormats.addIconSetRule(CF.IconSetType.noIcons, [
      range(16, 15),
    ]);
    expect(JSON.stringify(none.toJSON())).toBe(
      '{"ruleType":13,"ranges":[{"row":16,"col":15,"rowCount":1,"colCount":1}],"iconSetType":20,"iconCriteria":[],"icons":[]}',
    );
  });
});

describe('TASK 134 data validation JSON', () => {
  it('writes type, condition, highlightStyle, ranges (batt5 `numValidator.json`)', () => {
    const validator = DV.createNumberValidator(
      CF.ComparisonOperators.between,
      1,
      10,
      true,
    );
    expect(JSON.stringify(validator.toJSON())).toBe(
      '{"type":1,"condition":{"conType":0,"compareType":1,"item1":{"conType":1,"compareType":3,"expected":1,"integerValue":true},"item2":{"conType":1,"compareType":5,"expected":10,"integerValue":true},"ignoreBlank":true},"highlightStyle":"{\\"type\\":0,\\"color\\":\\"red\\"}","ranges":""}',
    );
  });

  it('writes `comparisonOperator` only for the single-value criteria (batt5 `dvTextLen`/`dvFormula`)', () => {
    const text = DV.createTextLengthValidator(
      CF.ComparisonOperators.lessThan,
      '5',
    );
    expect(Object.keys(text.toJSON())).toEqual([
      'comparisonOperator',
      'type',
      'condition',
      'highlightStyle',
      'ranges',
    ]);
    const custom = DV.createFormulaValidator('A34>2');
    expect(Object.keys(custom.toJSON())).toEqual([
      'type',
      'condition',
      'highlightStyle',
      'ranges',
    ]);
    expect(JSON.stringify(custom.toJSON().condition)).toBe(
      '{"conType":4,"ignoreBlank":true,"formula":"A34>2","customValueType":4}',
    );
  });

  it('omits `integerValue` when the factory was called without it (probe `numC`)', () => {
    const validator = DV.createNumberValidator(
      CF.ComparisonOperators.greaterThan,
      5.5,
    );
    expect(JSON.stringify(validator.toJSON().condition)).toBe(
      '{"conType":1,"compareType":2,"ignoreBlank":true,"expected":5.5}',
    );
  });

  it('stores the ranges array in the sheet JSON (batt5 `dvJSON`)', () => {
    const sh = sheet();
    sh.setDataValidator(
      30,
      0,
      1,
      2,
      DV.createNumberValidator(CF.ComparisonOperators.between, 1, 10, true),
    );
    const stored = (sh.toJSON().validations as Record<string, unknown>[])[0];
    expect(Object.keys(stored)).toEqual([
      'type',
      'condition',
      'highlightStyle',
      'ranges',
    ]);
    expect((stored.condition as Record<string, unknown>).ranges).toEqual([
      { row: 30, col: 0, rowCount: 1, colCount: 2 },
    ]);
    expect(stored.ranges).toBe('A31:B31');
  });

  it('answers undefined for a removed validator (batt5 `dvRemove.v0`)', () => {
    const sh = sheet();
    sh.setDataValidator(
      35,
      0,
      1,
      1,
      DV.createNumberValidator(CF.ComparisonOperators.between, 1, 10, true),
    );
    sh.setDataValidator(35, 0, null);
    expect(sh.getDataValidator(35, 0)).toBeUndefined();
    expect(sh.isValid(35, 0, 5)).toBe(true);
  });

  it('validates dates against an ISO-text bound (batt5 `dvDate.ok`)', () => {
    const sh = sheet();
    sh.setDataValidator(
      33,
      0,
      1,
      1,
      DV.createDateValidator(CF.ComparisonOperators.greaterThan, '2024-01-01'),
    );
    expect(sh.isValid(33, 0, new Date(2024, 5, 1))).toBe(true);
    expect(sh.isValid(33, 0, new Date(2023, 5, 1))).toBe(false);
  });

  it('stores a date between as afterEqualsTo/beforeEqualsTo (probe `dateBetween`)', () => {
    const sh = sheet();
    sh.setDataValidator(
      34,
      0,
      1,
      1,
      DV.createDateValidator(
        CF.ComparisonOperators.between,
        '2024-01-01',
        '2024-12-31',
      ),
    );
    const condition = (sh.toJSON().validations as Record<string, unknown>[])[0]
      .condition as Record<string, Record<string, unknown>>;
    expect(condition.item1.compareType).toBe(5);
    expect(condition.item2.compareType).toBe(3);
    expect(sh.isValid(34, 0, new Date(2024, 0, 1))).toBe(true);
    expect(sh.isValid(34, 0, new Date(2024, 11, 31))).toBe(true);
    expect(sh.isValid(34, 0, new Date(2023, 11, 31))).toBe(false);
  });

  it('lists the validator factories in the trial order (batt5 `dvTypes`)', () => {
    const names = Object.keys(DV).filter((key) => key.startsWith('create'));
    expect(names).toEqual([
      'createNumberValidator',
      'createDateValidator',
      'createTimeValidator',
      'createTextLengthValidator',
      'createFormulaValidator',
      'createFormulaListValidator',
      'createListValidator',
    ]);
  });
});
