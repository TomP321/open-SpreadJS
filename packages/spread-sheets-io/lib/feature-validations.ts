import {
  address,
  arr,
  bool,
  colNumber,
  normalFormula,
  obj,
  range,
  rangeAddress,
  type RecordValue,
} from './common.ts';
import { child, children, tag, textOf, type XmlNode } from './xml.ts';
import {
  comparison,
  formulaValue,
  readFormulaValue,
  conditionValue,
  escapeFormula,
} from './feature-formulas.ts';
const validationTypes = [
  'none',
  'whole',
  'decimal',
  'list',
  'date',
  'time',
  'textLength',
  'custom',
];
export function writeValidations(values: unknown): string {
  const nodes = arr(values).map((v) => {
    const d = obj(v),
      c = obj(d.condition),
      type = Number(d.type ?? 0),
      op = Number(d.comparisonOperator ?? (c.item1 ? 6 : (c.compareType ?? 0)));
    let f1 = c.item1 ? conditionValue(obj(c.item1)) : conditionValue(c);
    const f2 = c.item2 ? conditionValue(obj(c.item2)) : undefined;
    if (type === 3 && c.formula !== undefined) f1 = '=' + c.formula;
    if ((type === 4 || type === 5) && !c.item1) {
      /* dates use their own comparison enum */
    }
    const firstFormula = () =>
      type === 3 && typeof f1 === 'string' && !f1.startsWith('=')
        ? '"' + f1.replace(/"/g, '""') + '"'
        : formulaValue(f1);
    return {
      xml: tag(
        'dataValidation',
        {
          type: validationTypes[type],
          operator:
            type !== 3 && type !== 7 && type !== 0 ? comparison[op] : undefined,
          sqref: String(d.ranges ?? 'A1').replace(/,\s*/g, ' '),
          allowBlank: d.ignoreBlank !== false,
          showDropDown: d.inCellDropdown === false ? 1 : undefined,
          showErrorMessage: d.showErrorMessage !== false,
          showInputMessage: d.showInputMessage !== false,
          errorStyle: ['stop', 'warning', 'information'][
            Number(d.errorStyle ?? 0)
          ],
          errorTitle: d.errorTitle,
          error: d.errorMessage,
          promptTitle: d.inputTitle,
          prompt: d.inputMessage,
        },
        (f1 === undefined
          ? ''
          : tag('formula1', {}, escapeFormula(firstFormula()))) +
          (f2 === undefined
            ? ''
            : tag('formula2', {}, escapeFormula(formulaValue(f2)))),
      ),
      attrs: String(d.ranges ?? 'A1'),
    };
  });
  // TASK 115: il componente di riferimento scrive UN `<dataValidation>` per validatore con sqref unificato
  // (`J1:J5`), mentre il core serializza un record per cella. Raggruppa le validazioni identiche e
  // unisci gli intervalli in estensioni massime, in modo che i byte coincidano con l'esportazione di riferimento.
  const groups = new Map<string, { attrs: string[]; xml: string }>();
  for (const n of nodes) {
    const key = n.xml.replace(/sqref="[^"]*"\s*/, '');
    const g = groups.get(key);
    if (g) g.attrs.push(n.attrs);
    else groups.set(key, { attrs: [n.attrs], xml: n.xml });
  }
  const merged = [...groups.values()].map((g) => {
    const rects = g.attrs
      .flatMap((a) => a.split(/[, ]+/).filter(Boolean))
      .map((a) => {
        const m = /^\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)\$?(\d+))?$/.exec(a)!;
        const c1 = colNumber(m[1]),
          r1 = +m[2] - 1;
        if (!m[3]) return { row: r1, col: c1, rowCount: 1, colCount: 1 };
        return {
          row: r1,
          col: c1,
          rowCount: +m[4] - r1,
          colCount: colNumber(m[3]) - c1 + 1,
        };
      });
    const spans = [...rects];
    for (let i = 0; i < spans.length; i++)
      for (let j = i + 1; j < spans.length; j++) {
        const a = spans[i],
          b = spans[j];
        if (
          a.col === b.col &&
          a.colCount === b.colCount &&
          (a.row + a.rowCount === b.row || b.row + b.rowCount === a.row)
        ) {
          spans[i] = {
            row: Math.min(a.row, b.row),
            col: a.col,
            rowCount: a.rowCount + b.rowCount,
            colCount: a.colCount,
          };
          spans.splice(j, 1);
          i--;
          break;
        }
        if (
          a.row === b.row &&
          a.rowCount === b.rowCount &&
          (a.col + a.colCount === b.col || b.col + b.colCount === a.col)
        ) {
          spans[i] = {
            row: a.row,
            col: Math.min(a.col, b.col),
            rowCount: a.rowCount,
            colCount: a.colCount + b.colCount,
          };
          spans.splice(j, 1);
          i--;
          break;
        }
      }
    const sqref = spans
      .map((r) =>
        r.rowCount === 1 && r.colCount === 1
          ? address(r.row, r.col)
          : `${address(r.row, r.col)}:${address(r.row + r.rowCount - 1, r.col + r.colCount - 1)}`,
      )
      .join(' ');
    return g.xml.replace(/sqref="[^"]*"/, `sqref="${sqref}"`);
  });
  return merged.length
    ? tag('dataValidations', { count: merged.length }, merged.join(''))
    : '';
}
export function readValidations(node: XmlNode | undefined): RecordValue[] {
  return children(node, 'dataValidation').map((n) => {
    const a = n.attrs,
      type = Math.max(0, validationTypes.indexOf(a.type ?? 'none')),
      op = Math.max(0, comparison.indexOf(a.operator ?? 'between')),
      f1 = textOf(child(n, 'formula1')),
      f2 = textOf(child(n, 'formula2'));
    const rects = (a.sqref ?? 'A1').split(/\s+/).map(range);
    let c: RecordValue;
    if (type === 3)
      c = f1.startsWith('"')
        ? { conType: 12, expected: readFormulaValue(f1) }
        : { conType: 4, formula: normalFormula(f1) };
    else if (type === 7)
      c = { conType: 4, formula: normalFormula(f1), customValueType: 4 };
    else {
      let ct = 1;
      switch (type) {
        case 4:
          ct = 5;
          break;
        case 5:
          ct = 13;
          break;
        case 6:
          ct = 7;
          break;
      }
      const expected = (f: string) => {
        const v = readFormulaValue(f);
        return (type === 4 || type === 5) && typeof v === 'number'
          ? `/OADate(${v})/`
          : v;
      };
      const part = (f: string, cmp: number): RecordValue => ({
        conType: ct,
        compareType: cmp,
        expected: expected(f),
        ...(type === 1 ? { integerValue: true } : {}),
      });
      const dateOp: Record<number, number> = {
        0: 0,
        1: 1,
        2: 4,
        3: 5,
        4: 2,
        5: 3,
      };
      if (op === 6 || op === 7) {
        let firstComparison = op === 6 ? 3 : 4,
          secondComparison = op === 6 ? 5 : 2;
        if (type === 4) {
          firstComparison = 5;
          secondComparison = 3;
        }
        c = {
          conType: 0,
          compareType: op === 6 ? 1 : 0,
          item1: part(f1, firstComparison),
          item2: part(f2, secondComparison),
        };
      } else c = part(f1, type === 4 || type === 5 ? dateOp[op] : op);
    }
    c.ignoreBlank = bool(a.allowBlank);
    c.ranges = rects;
    const d: RecordValue = {
      type,
      condition: c,
      ranges: rects.map(rangeAddress).join(', '),
      highlightStyle: '{"type":0,"color":"red"}',
    };
    if (type !== 3 && type !== 7 && type !== 0 && op !== 6)
      d.comparisonOperator = op;
    if (!bool(a.allowBlank)) d.ignoreBlank = false;
    if (bool(a.showDropDown)) d.inCellDropdown = false;
    if (!bool(a.showErrorMessage)) d.showErrorMessage = false;
    if (!bool(a.showInputMessage)) d.showInputMessage = false;
    for (const [xml, key] of [
      ['errorTitle', 'errorTitle'],
      ['error', 'errorMessage'],
      ['promptTitle', 'inputTitle'],
      ['prompt', 'inputMessage'],
    ])
      if (a[xml]) d[key] = a[xml];
    if (a.errorStyle && a.errorStyle !== 'stop')
      d.errorStyle = ['stop', 'warning', 'information'].indexOf(a.errorStyle);
    return d;
  });
}
