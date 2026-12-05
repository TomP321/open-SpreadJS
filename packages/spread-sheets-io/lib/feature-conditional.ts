import {
  address,
  arr,
  bool,
  normalFormula,
  obj,
  range,
  rangeAddress,
  type RecordValue,
  type Rect,
} from './common.ts';
import { child, children, tag, textOf, type XmlNode } from './xml.ts';
import {
  colorXml,
  readColor,
  type ReadStyles,
  type StyleWriter,
} from './styles.ts';
import { comparison, formulaValue, escapeFormula } from './feature-formulas.ts';
const iconValueTypes: Record<number, string> = {
  1: 'num',
  4: 'percent',
  5: 'percentile',
  7: 'formula',
};
const iconValueCodes: Record<string, number> = {
  num: 1,
  percent: 4,
  percentile: 5,
  formula: 7,
};
function textFormula(operator: number, ref: string, q: string): string {
  switch (operator) {
    case 1:
      return `ISERROR(SEARCH(${q},${ref}))`;
    case 2:
      return `LEFT(${ref},LEN(${q}))=${q}`;
    case 3:
      return `RIGHT(${ref},LEN(${q}))=${q}`;
    default:
      return `NOT(ISERROR(SEARCH(${q},${ref})))`;
  }
}
const textOperators = [
  'containsText',
  'notContainsText',
  'beginsWith',
  'endsWith',
];
const timePeriods = [
  'today',
  'yesterday',
  'tomorrow',
  'last7Days',
  'thisMonth',
  'lastMonth',
  'nextMonth',
  'thisWeek',
  'lastWeek',
  'nextWeek',
];
const scaleTypes = [
  'num',
  'min',
  'max',
  'percent',
  'percentile',
  'autoMin',
  'formula',
  'autoMax',
];
const iconSets = [
  '3Arrows',
  '3ArrowsGray',
  '3Triangles',
  '3Stars',
  '3Flags',
  '3TrafficLights1',
  '3TrafficLights2',
  '3Signs',
  '3Symbols',
  '3Symbols2',
  '4Arrows',
  '4ArrowsGray',
  '4RedToBlack',
  '4Rating',
  '4TrafficLights',
  '5Arrows',
  '5ArrowsGray',
  '5Rating',
  '5Quarters',
  '5Boxes',
];
export function writeConditional(
  values: unknown,
  styles: StyleWriter,
  warnings: string[],
): string {
  // TASK 115: le priorità di cfRule devono essere univoche nel foglio (Excel ripara i duplicati).
  // toJSON salva una priorità esplicita solo se diversa da 1: l'indice nell'array usato come
  // fallback collideva quando la regola 0 aveva una priorità esplicita. Si assegna invece
  // il minimo intero positivo non ancora usato.
  const ruleList = arr(obj(values).rules);
  const taken = new Set<number>();
  ruleList.forEach((v) => {
    const p = Number(obj(v).priority);
    if (Number.isInteger(p) && p > 0) taken.add(p);
  });
  let next = 1;
  const prio = ruleList.map((v) => {
    const p = Number(obj(v).priority);
    if (Number.isInteger(p) && p > 0) return p;
    while (taken.has(next)) next++;
    taken.add(next);
    return next;
  });
  return ruleList
    .map((v, i) => {
      const r = obj(v),
        t = Number(r.ruleType),
        a: RecordValue = {
          priority: prio[i],
          stopIfTrue: r.stopIfTrue ? 1 : undefined,
        };
      let body = '';
      if (r.style) a.dxfId = styles.dxf(obj(r.style));
      switch (t) {
        case 1:
          {
            a.type = 'cellIs';
            a.operator = comparison[Number(r.operator ?? 0)];
            body =
              tag('formula', {}, escapeFormula(formulaValue(r.value1))) +
              ([6, 7].includes(Number(r.operator))
                ? tag('formula', {}, escapeFormula(formulaValue(r.value2)))
                : '');
          }
          break;
        case 3:
          {
            a.type = 'expression';
            body = tag(
              'formula',
              {},
              escapeFormula(normalFormula(String(r.formula ?? r.value1 ?? ''))),
            );
          }
          break;
        case 2:
          {
            a.type = textOperators[Number(r.operator ?? 0)];
            a.operator = a.type;
            a.text = r.text;
            const first = obj(arr(r.ranges)[0]);
            const ref = address(Number(first.row ?? 0), Number(first.col ?? 0)),
              q = '"' + String(r.text ?? '').replace(/"/g, '""') + '"';
            const f = textFormula(Number(r.operator), ref, q);
            body = tag('formula', {}, escapeFormula(f));
          }
          break;
        case 4:
          {
            a.type = 'timePeriod';
            a.timePeriod = timePeriods[Number(r.type)];
            if (!a.timePeriod) {
              warnings.push(`CF date period ${r.type} has no standard mapping`);
              return '';
            }
          }
          break;
        case 5:
          {
            a.type = 'top10';
            a.rank = r.rank ?? 10;
            a.percent = r.isPercent;
            a.bottom = Number(r.type) === 1;
          }
          break;
        case 6:
        case 7:
          a.type = t === 6 ? 'uniqueValues' : 'duplicateValues';
          break;
        case 8:
          {
            a.type = 'aboveAverage';
            a.aboveAverage = Number(r.type ?? 0) % 2 === 0;
            a.equalAverage = Number(r.type ?? 0) >= 2;
          }
          break;
        case 10:
        case 11:
          {
            a.type = 'colorScale';
            const keys = t === 11 ? ['min', 'mid', 'max'] : ['min', 'max'];
            body = tag(
              'colorScale',
              {},
              keys
                .map((k) =>
                  tag('cfvo', {
                    type: scaleTypes[Number(r[k + 'Type'] ?? 0)],
                    val: normalFormula(String(r[k + 'Value'] ?? 0)),
                  }),
                )
                .join('') +
                keys
                  .map((k) => colorXml(r[k + 'Color'], undefined, 'color'))
                  .join(''),
            );
          }
          break;
        case 12:
          {
            a.type = 'dataBar';
            body = tag(
              'dataBar',
              { showValue: r.showBarOnly ? 0 : 1 },
              ['min', 'max']
                .map((k) =>
                  tag('cfvo', {
                    type: scaleTypes[Number(r[k + 'Type'] ?? 0)],
                    val: r[k + 'Value'],
                  }),
                )
                .join('') + colorXml(r.color ?? '#638ec6'),
            );
            if (r.gradient === false || r.showBorder || r.useNegativeFillColor)
              warnings.push(
                'Advanced data-bar appearance needs x14 extension mapping',
              );
          }
          break;
        case 13:
          {
            a.type = 'iconSet';
            let name = '';
            if (typeof r.iconSetType === 'string') {
              if (iconSets.includes(r.iconSetType)) name = r.iconSetType;
            } else name = iconSets[Number(r.iconSetType ?? 0)] || '';
            if (!name) {
              warnings.push('Custom icon set is not mapped');
              return '';
            }
            const criteria = arr(r.iconCriteria ?? r.criteria);
            const count = +name[0];
            body = tag(
              'iconSet',
              {
                iconSet: name,
                showValue: r.showIconOnly ? 0 : 1,
                reverse: r.reverseIconOrder ? 1 : 0,
              },
              Array.from({ length: count }, (_, j) => {
                const c = obj(criteria[j - 1]);
                return tag('cfvo', {
                  type:
                    j === 0
                      ? 'percent'
                      : iconValueTypes[Number(c.iconValueType ?? 4)],
                  val:
                    j === 0 ? 0 : (c.iconValue ?? c.value ?? (j * 100) / count),
                  gte: c.isGreaterThanOrEqualTo === false ? 0 : 1,
                });
              }).join(''),
            );
          }
          break;
        default: {
          warnings.push(`Conditional rule type ${t} is not mapped`);
          return '';
        }
      }
      // Gli intervalli delle regole nel JSON del workbook hanno la struttura Rect del core.
      return tag(
        'conditionalFormatting',
        {
          sqref: arr(r.ranges)
            .map((x) => rangeAddress(x as Rect))
            .join(' '),
        },
        tag('cfRule', a, body),
      );
    })
    .join('');
}
export function readConditional(
  nodes: XmlNode[],
  styles: ReadStyles,
  warnings: string[],
): RecordValue {
  const rules: RecordValue[] = [];
  for (const node of nodes)
    for (const n of children(node, 'cfRule')) {
      const a = n.attrs,
        r: RecordValue = {
          ranges: (node.attrs.sqref ?? 'A1').split(/\s+/).map(range),
        };
      if (a.dxfId !== undefined) r.style = styles.dxfs[+a.dxfId];
      if (a.priority && +a.priority !== 1) r.priority = +a.priority;
      if (bool(a.stopIfTrue)) r.stopIfTrue = true;
      const fs = children(n, 'formula').map(textOf);
      const type = a.type;
      switch (true) {
        case type === 'cellIs':
          {
            r.ruleType = 1;
            r.operator = Math.max(0, comparison.indexOf(a.operator));
            r.value1 = '=' + normalFormula(fs[0] ?? '');
            r.formula = normalFormula(fs[0] ?? '');
            if (a.text !== undefined) r.text = a.text;
            if (fs[1] !== undefined) r.value2 = '=' + normalFormula(fs[1]);
          }
          break;
        case type === 'expression':
          {
            r.ruleType = 3;
            r.formula = normalFormula(fs[0] ?? '');
            r.value1 = '=' + r.formula;
          }
          break;
        case textOperators.includes(type):
          {
            r.ruleType = 2;
            r.operator = textOperators.indexOf(type);
            r.text = a.text ?? '';
          }
          break;
        case type === 'timePeriod':
          {
            r.ruleType = 4;
            r.type = timePeriods.indexOf(a.timePeriod);
          }
          break;
        case type === 'top10':
          {
            r.ruleType = 5;
            r.rank = +(a.rank ?? 10);
            r.type = bool(a.bottom) ? 1 : 0;
            if (bool(a.percent)) r.isPercent = true;
          }
          break;
        case type === 'uniqueValues' || type === 'duplicateValues':
          r.ruleType = type === 'uniqueValues' ? 6 : 7;
          break;
        case type === 'aboveAverage':
          {
            r.ruleType = 8;
            r.type =
              (bool(a.aboveAverage, true) ? 0 : 1) +
              (bool(a.equalAverage) ? 2 : 0);
          }
          break;
        case type === 'colorScale' || type === 'dataBar':
          {
            const body = child(n, type),
              vs = children(body, 'cfvo'),
              cs = children(body, 'color');
            if (type === 'dataBar') r.ruleType = 12;
            else r.ruleType = vs.length === 3 ? 11 : 10;
            const keys =
              vs.length === 3 ? ['min', 'mid', 'max'] : ['min', 'max'];
            keys.forEach((k, i) => {
              r[k + 'Type'] = Math.max(
                0,
                scaleTypes.indexOf(vs[i]?.attrs.type ?? 'num'),
              );
              if (vs[i]?.attrs.val !== undefined)
                r[k + 'Value'] = '=' + normalFormula(vs[i].attrs.val);
              if (type === 'colorScale')
                r[k + 'Color'] = readColor(cs[i], styles.theme)?.toUpperCase();
            });
            if (type === 'dataBar') {
              r.color = readColor(cs[0], styles.theme);
              if (!bool(body?.attrs.showValue, true)) r.showBarOnly = true;
            }
          }
          break;
        case type === 'iconSet':
          {
            r.ruleType = 13;
            const body = child(n, 'iconSet');
            r.iconSetType = iconSets.indexOf(
              body?.attrs.iconSet ?? '3TrafficLights1',
            );
            if (bool(body?.attrs.reverse)) r.reverseIconOrder = true;
            if (!bool(body?.attrs.showValue, true)) r.showIconOnly = true;
            r.iconCriteria = children(body, 'cfvo')
              .slice(1)
              .map((v) => ({
                iconValueType: iconValueCodes[v.attrs.type],
                value: Number.isFinite(+v.attrs.val)
                  ? +v.attrs.val
                  : v.attrs.val,
                isGreaterThanOrEqualTo: bool(v.attrs.gte, true),
              }));
          }
          break;
        default: {
          warnings.push(
            `Conditional formatting ${type} retained in source XML`,
          );
          continue;
        }
      }
      rules.push(r);
    }
  return rules.length ? { rules } : {};
}
/** TASK 115: un cfvo di colorScale/dataBar di tipo `min`/`max` rappresenta il minimo/massimo negli
 *  intervalli della regola; il componente di riferimento salva il NUMERO risolto nel campo all'importazione
 *  (probe off-cf1: il cfvo mediano `type="max"` su H1:H5 = 1..5 restituisce midValue 5). */
export function resolveScaleExtremes(cf: RecordValue, data: RecordValue): void {
  for (const rv of arr(cf.rules)) {
    const r = obj(rv);
    const t = Number(r.ruleType);
    if (t !== 10 && t !== 11 && t !== 12) continue;
    for (const k of ['min', 'mid', 'max']) {
      const st = Number(r[k + 'Type']);
      if (st !== 1 && st !== 2) continue;
      let lo: number | undefined, hi: number | undefined;
      for (const rgv of arr(r.ranges)) {
        const g = obj(rgv);
        for (
          let rr = Number(g.row);
          rr < Number(g.row) + Number(g.rowCount);
          rr++
        )
          for (
            let cc = Number(g.col);
            cc < Number(g.col) + Number(g.colCount);
            cc++
          ) {
            const v = obj(obj(data[rr])[cc]).value;
            if (typeof v === 'number') {
              if (lo === undefined || v < lo) lo = v;
              if (hi === undefined || v > hi) hi = v;
            }
          }
      }
      const val = st === 1 ? lo : hi;
      if (val !== undefined) r[k + 'Value'] = val;
    }
  }
}
