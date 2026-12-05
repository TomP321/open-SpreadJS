/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 134 battery 5 — conditional formats & data validation: add/get/match/remove,
// rule JSON shape, getters, validators (create*/set/get/isValid), highlight option.
export async function run(): Promise<any> {
  const S = (window as any).GC.Spread.Sheets;
  const CF = S.ConditionalFormatting;
  const DV = S.DataValidation;
  const area = S.SheetArea;
  const out: any = {};
  const T = (k: string, fn: any) => {
    try {
      out[k] = fn();
    } catch (e: any) {
      out[k] = { err: String(e && e.message).slice(0, 80) };
    }
  };
  const sty = (p: any) => {
    const s = new S.Style();
    Object.assign(s, p);
    return s;
  };
  const R = (r: number, c: number, rc: number, cc: number) =>
    new S.Range(r, c, rc, cc);
  const wb = new S.Workbook();
  const sh: any = wb.getActiveSheet();
  sh.setRowCount(60);
  sh.setColumnCount(10);

  const getters = (rule: any) => {
    const o: any = {};
    for (const k of [
      'ruleType',
      'value1',
      'value2',
      'operator',
      'text',
      'type',
      'rank',
      'stopIfTrue',
      'isExpression',
      'formula',
    ]) {
      if (typeof rule[k] !== 'function') {
        o[k] = 'no-fn';
        continue;
      }
      try {
        const v = rule[k]();
        o[k] =
          v === undefined
            ? 'undef'
            : v === null
              ? 'null'
              : v && v.toJSON
                ? JSON.stringify(v.toJSON()).slice(0, 50)
                : typeof v === 'object'
                  ? JSON.stringify(v).slice(0, 50)
                  : v;
      } catch (e: any) {
        o[k] = 'E:' + String(e.message).slice(0, 25);
      }
    }
    return o;
  };
  const dumpRule = (name: string, rule: any) => {
    out[name] = { json: JSON.stringify(rule.toJSON()), get: getters(rule) };
  };

  // --- rule add/get/match ---
  T('cf0', () => sh.conditionalFormats.count());
  dumpRule(
    'cellStr',
    sh.conditionalFormats.addCellValueRule(
      CF.ComparisonOperators.greaterThan,
      '5',
      '',
      sty({ backColor: '#f00' }),
      [R(0, 0, 2, 2)],
    ),
  );
  sh.setValue(0, 0, 7);
  sh.setValue(1, 1, 'abc');
  sh.setValue(0, 1, 3);
  T('match1', () => {
    const s = sh.getActualStyle(0, 0, area.viewport);
    return s ? s.backColor || 'unset' : 'null';
  });
  T('match2', () => {
    const s = sh.getActualStyle(0, 1, area.viewport);
    return s ? s.backColor || 'unset' : 'null';
  });
  T('containsRule', () =>
    sh.conditionalFormats.containsRule(sh.conditionalFormats.getRule(0), 0, 0),
  );
  dumpRule(
    'text1',
    sh.conditionalFormats.addSpecificTextRule(
      CF.TextComparisonOperators.contains,
      'ab',
      sty({ foreColor: '#00f' }),
      [R(1, 1, 1, 1)],
    ),
  );
  T('matchText', () => {
    const s = sh.getActualStyle(1, 1, area.viewport);
    return s ? [s.backColor || 'unset', s.foreColor || 'unset'] : 'null';
  });
  dumpRule(
    'formula1',
    sh.conditionalFormats.addFormulaRule('$B$1>2', sty({ backColor: '#0f0' }), [
      R(0, 1, 1, 1),
    ]),
  );
  T('matchFormula', () => {
    const s = sh.getActualStyle(0, 1, area.viewport);
    return s ? s.backColor || 'unset' : 'null';
  });
  T('count3', () => sh.conditionalFormats.count());
  T('getRulesAt', () => sh.conditionalFormats.getRules(0, 1).length);
  T('removeOne', () => {
    sh.conditionalFormats.removeRule(sh.conditionalFormats.getRule(0));
    return sh.conditionalFormats.count();
  });
  T('removeByRange', () => {
    sh.conditionalFormats.removeRuleByRange(0, 0, 30, 3);
    return sh.conditionalFormats.count();
  });
  sh.conditionalFormats.clearRule();
  dumpRule(
    'top10',
    sh.conditionalFormats.addTop10Rule(
      CF.Top10ConditionType.top,
      5,
      sty({ backColor: '#f00' }),
      [R(10, 0, 2, 2)],
    ),
  );
  dumpRule(
    'dup',
    sh.conditionalFormats.addDuplicateRule(sty({ backColor: '#f00' }), [
      R(12, 0, 2, 2),
    ]),
  );
  dumpRule(
    'uniq',
    sh.conditionalFormats.addUniqueRule(sty({ backColor: '#f00' }), [
      R(12, 0, 2, 2),
    ]),
  );
  dumpRule(
    'avg',
    sh.conditionalFormats.addAverageRule(
      CF.AverageConditionType.above,
      sty({ backColor: '#f00' }),
      [R(12, 0, 2, 2)],
    ),
  );
  dumpRule(
    'date1',
    sh.conditionalFormats.addDateOccurringRule(
      CF.DateOccurringType.today,
      sty({ backColor: '#f00' }),
      [R(15, 0, 2, 2)],
    ),
  );
  dumpRule(
    'scale2',
    sh.conditionalFormats.add2ScaleRule(
      CF.ScaleValueType.number,
      0,
      '#ff0000',
      CF.ScaleValueType.number,
      10,
      '#00ff00',
      [R(18, 0, 1, 1)],
    ),
  );
  dumpRule(
    'scale3',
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
      [R(19, 0, 1, 1)],
    ),
  );
  dumpRule(
    'bar1',
    sh.conditionalFormats.addDataBarRule(
      CF.ScaleValueType.number,
      0,
      CF.ScaleValueType.number,
      10,
      '#638ec6',
      [R(20, 0, 1, 1)],
    ),
  );
  dumpRule(
    'icon1',
    sh.conditionalFormats.addIconSetRule(
      CF.IconSetType.threeTrafficLightsUnrimmed,
      [R(21, 0, 1, 1)],
    ),
  );
  T('matchDup', () => {
    sh.setValue(12, 0, 3);
    sh.setValue(13, 0, 3);
    const s = sh.getActualStyle(12, 0, area.viewport);
    return s ? s.backColor || 'unset' : 'null';
  });
  T('matchTop10', () => {
    for (let r = 10; r < 12; r++)
      for (let c = 0; c < 2; c++) sh.setValue(r, c, r * 2 + c);
    const s = sh.getActualStyle(11, 1, area.viewport);
    return s ? s.backColor || 'unset' : 'null';
  });
  T('matchAvg', () => {
    const s2 = sh.getActualStyle(13, 0, area.viewport);
    return s2 ? s2.backColor || 'unset' : 'null';
  });
  T('cfJSON', () =>
    JSON.stringify(sh.toJSON().conditionalFormats).slice(0, 900),
  );
  T('stopIfTrue', () => {
    const r = sh.conditionalFormats.getRule(0);
    r.stopIfTrue(true);
    return [r.stopIfTrue(), JSON.stringify(r.toJSON()).slice(0, 120)];
  });
  T('rowShiftCF', () => {
    const before = sh.conditionalFormats.getRule(0).ranges()[0];
    sh.addRows(0, 1);
    const after = sh.conditionalFormats.getRule(0).ranges()[0];
    return {
      before: [before.row, before.rowCount],
      after: [after.row, after.rowCount],
    };
  });
  T('deleteRowCF', () => {
    sh.deleteRows(0, 1);
    const after = sh.conditionalFormats.getRule(0).ranges()[0];
    return [after.row, after.rowCount];
  });
  sh.conditionalFormats.clearRule();

  // --- data validation ---
  T('dvTypes', () =>
    Object.keys(DV)
      .filter((k: string) => k.startsWith('create'))
      .join(','),
  );
  T('numValidator', () => {
    const v = DV.createNumberValidator(
      CF.ComparisonOperators.between,
      1,
      10,
      true,
    );
    sh.setDataValidator(30, 0, 1, 2, v);
    const got = sh.getDataValidator(30, 1);
    const cell = sh.getCell(30, 0).validator();
    return {
      json: JSON.stringify(v.toJSON ? v.toJSON() : v).slice(0, 240),
      sameGot: got === v,
      cellSame: cell === v,
      isValid11: sh.isValid(30, 0, 11),
      isValid5: sh.isValid(30, 0, 5),
      isValidText: sh.isValid(30, 0, 'x'),
    };
  });
  T('dvJSON', () => JSON.stringify(sh.toJSON().validations).slice(0, 300));
  T('dvOverwrite', () => {
    const v2 = DV.createListValidator('a,b,c');
    sh.setDataValidator(30, 0, v2);
    const got = sh.getDataValidator(30, 0);
    const old1 = sh.getDataValidator(30, 1);
    return {
      gotIsV2: got === v2,
      col1: old1 ? 'kept' : 'gone',
      isValidA: sh.isValid(30, 0, 'a'),
      isValidZ: sh.isValid(30, 0, 'z'),
    };
  });
  T('dvRemove', () => {
    sh.setDataValidator(30, 0, null);
    return {
      v0:
        sh.getDataValidator(30, 0) === null
          ? 'null'
          : sh.getDataValidator(30, 0) === undefined
            ? 'undef'
            : 'kept',
      isValid5: sh.isValid(30, 0, 5),
    };
  });
  T('dvTextLen', () => {
    const v = DV.createTextLengthValidator(
      CF.TextLengthComparisonOperators
        ? CF.TextLengthComparisonOperators.lessThan
        : CF.ComparisonOperators.lessThan,
      '5',
    );
    sh.setDataValidator(32, 0, 1, 1, v);
    return {
      json: JSON.stringify(v.toJSON()).slice(0, 200),
      ok4: sh.isValid(32, 0, 'abcd'),
      bad6: sh.isValid(32, 0, 'abcdef'),
    };
  });
  T('dvDate', () => {
    const v = DV.createDateValidator(
      CF.ComparisonOperators.greaterThan,
      '2024-01-01',
    );
    sh.setDataValidator(33, 0, 1, 1, v);
    const d1 = new Date(2024, 5, 1),
      d0 = new Date(2023, 5, 1);
    return {
      json: JSON.stringify(v.toJSON()).slice(0, 220),
      ok: sh.isValid(33, 0, d1),
      bad: sh.isValid(33, 0, d0),
    };
  });
  T('dvFormula', () => {
    const v = DV.createFormulaValidator('A34>2');
    sh.setDataValidator(34, 0, 1, 1, v);
    return {
      json: JSON.stringify(v.toJSON()).slice(0, 200),
      ok: sh.isValid(34, 0, 5),
    };
  });
  T('dvFormulaList', () => {
    const v = DV.createFormulaListValidator('$A$40:$A$42');
    sh.setDataValidator(35, 0, 1, 1, v);
    return {
      json: JSON.stringify(v.toJSON()).slice(0, 220),
      ok: sh.isValid(35, 0, 'b'),
    };
  });
  T('dvSetValueInvalid', () => {
    const v = DV.createNumberValidator(
      CF.ComparisonOperators.between,
      1,
      10,
      true,
    );
    sh.setDataValidator(36, 0, 1, 1, v);
    sh.setValue(36, 0, 99);
    return { v: sh.getValue(36, 0), valid: sh.isValid(36, 0) };
  });
  T('dvCellOnly', () => {
    const v = DV.createNumberValidator(
      CF.ComparisonOperators.between,
      1,
      10,
      true,
    );
    sh.getCell(37, 0).validator(v);
    return {
      cell: !!sh.getCell(37, 0).validator(),
      sheetWide: sh.getDataValidator(37, 0) ? 'kept' : 'null',
      isValid: sh.isValid(37, 0, 99),
    };
  });
  T('highlightOption', () => {
    const before = wb.options.highlightInvalidData;
    wb.options.highlightInvalidData = true;
    const mid = wb.options.highlightInvalidData;
    wb.options.highlightInvalidData = before;
    return {
      before,
      mid,
      jsonDefault: (() => {
        const j = sh.toJSON();
        return j.options && j.options.highlightInvalidData === undefined
          ? 'absent'
          : String(j.options.highlightInvalidData);
      })(),
    };
  });
  wb.destroy();
  return out;
}
