/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 134 battery 5b — CF rule JSON variants and getter defaults (between/number values,
// percent top10, scale value types, icon sets, data bar auto min/max).
export async function run(): Promise<any> {
  const S = (window as any).GC.Spread.Sheets;
  const CF = S.ConditionalFormatting;
  const out: any = {};
  const T = (k: string, fn: any) => {
    try {
      out[k] = fn();
    } catch (e: any) {
      out[k] = { err: String(e && e.message).slice(0, 80) };
    }
  };
  const wb = new S.Workbook();
  const sh: any = wb.getActiveSheet();
  sh.setRowCount(40);
  sh.setColumnCount(12);
  const R = (r: number, c: number) => new S.Range(r, c, 1, 1);
  const sty = (p: any) => {
    const s = new S.Style();
    Object.assign(s, p);
    return s;
  };
  const g = (rule: any) => {
    const o: any = { json: JSON.stringify(rule.toJSON()) };
    for (const [name, key] of [
      ['v1', 'value1'],
      ['v2', 'value2'],
      ['f', 'formula'],
      ['op', 'operator'],
      ['txt', 'text'],
      ['tp', 'type'],
      ['rk', 'rank'],
    ] as const) {
      o[name] =
        typeof rule[key] !== 'function'
          ? 'no-fn'
          : (() => {
              const v = (rule as any)[key]();
              return v === undefined
                ? 'undef'
                : v === null
                  ? 'null'
                  : JSON.stringify(v);
            })();
    }
    return o;
  };
  T('betweenNum', () =>
    g(
      sh.conditionalFormats.addCellValueRule(
        CF.ComparisonOperators.between,
        1,
        10,
        sty({ backColor: '#f00' }),
        [R(2, 0)],
      ),
    ),
  );
  T('gtNum', () =>
    g(
      sh.conditionalFormats.addCellValueRule(
        CF.ComparisonOperators.greaterThan,
        5,
        '',
        sty({ backColor: '#f00' }),
        [R(3, 0)],
      ),
    ),
  );
  T('notEqStr', () =>
    g(
      sh.conditionalFormats.addCellValueRule(
        CF.ComparisonOperators.notEqual,
        'abc',
        '',
        sty({ backColor: '#f00' }),
        [R(4, 0)],
      ),
    ),
  );
  T('text1', () =>
    g(
      sh.conditionalFormats.addSpecificTextRule(
        CF.TextComparisonOperators.contains,
        'ab',
        sty({ backColor: '#f00' }),
        [R(5, 0)],
      ),
    ),
  );
  T('top10pct', () =>
    g(
      sh.conditionalFormats.addTop10Rule(
        CF.Top10ConditionType.top,
        15,
        sty({ backColor: '#f00' }),
        [R(6, 0)],
        true,
      ),
    ),
  );
  T('top10plain', () =>
    g(
      sh.conditionalFormats.addTop10Rule(
        CF.Top10ConditionType.bottom,
        5,
        sty({ backColor: '#f00' }),
        [R(7, 0)],
      ),
    ),
  );
  T('avgBelow', () =>
    g(
      sh.conditionalFormats.addAverageRule(
        CF.AverageConditionType.below,
        sty({ backColor: '#f00' }),
        [R(8, 0)],
      ),
    ),
  );
  T('dateTomorrow', () =>
    g(
      sh.conditionalFormats.addDateOccurringRule(
        CF.DateOccurringType.tomorrow,
        sty({ backColor: '#f00' }),
        [R(9, 0)],
      ),
    ),
  );
  T('scale3num', () =>
    g(
      sh.conditionalFormats.add3ScaleRule(
        CF.ScaleValueType.number,
        0,
        '#ff0000',
        CF.ScaleValueType.number,
        50,
        '#ffff00',
        CF.ScaleValueType.number,
        10,
        '#00ff00',
        [R(10, 0)],
      ),
    ),
  );
  T('scale3pctMax', () =>
    g(
      sh.conditionalFormats.add3ScaleRule(
        CF.ScaleValueType.number,
        0,
        '#ff0000',
        CF.ScaleValueType.number,
        50,
        '#ffff00',
        CF.ScaleValueType.percent,
        50,
        '#00ff00',
        [R(11, 0)],
      ),
    ),
  );
  T('scale3percentileMid', () =>
    g(
      sh.conditionalFormats.add3ScaleRule(
        CF.ScaleValueType.number,
        0,
        '#ff0000',
        CF.ScaleValueType.percentile,
        50,
        '#ffff00',
        CF.ScaleValueType.number,
        10,
        '#00ff00',
        [R(12, 0)],
      ),
    ),
  );
  T('scale2pct', () =>
    g(
      sh.conditionalFormats.add2ScaleRule(
        CF.ScaleValueType.percent,
        0,
        '#ff0000',
        CF.ScaleValueType.percent,
        100,
        '#00ff00',
        [R(13, 0)],
      ),
    ),
  );
  T('barAuto', () =>
    g(
      sh.conditionalFormats.addDataBarRule(
        CF.ScaleValueType.automin,
        0,
        CF.ScaleValueType.automax,
        0,
        '#638ec6',
        [R(14, 0)],
      ),
    ),
  );
  T('barNum', () =>
    g(
      sh.conditionalFormats.addDataBarRule(
        CF.ScaleValueType.number,
        0,
        CF.ScaleValueType.number,
        10,
        '#638ec6',
        [R(15, 0)],
      ),
    ),
  );
  for (const [name, value] of Object.entries(CF.IconSetType as any)) {
    if (typeof value !== 'number') continue;
    T('icon_' + name, () =>
      g(
        sh.conditionalFormats.addIconSetRule(value as number, [
          R(16 + (value % 4), Math.floor(value / 4) * 3),
        ]),
      ),
    );
  }
  T('enums', () => ({
    ScaleValueType: CF.ScaleValueType,
    Top10: CF.Top10ConditionType,
    Average: CF.AverageConditionType,
    DateOccurring: CF.DateOccurringType,
  }));
  sh.conditionalFormats.clearRule();
  wb.destroy();
  return out;
}
