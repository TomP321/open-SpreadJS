import { type RecordValue } from './common.ts';
import { child, textOf, type XmlNode } from './xml.ts';
import {
  ELEMENT_GROUP,
  GROUPING_BAR,
  GROUPING_LINE,
  attrVal,
  textNum,
} from './drawing-common.ts';
/** Converte l'albero di un elemento c:chartSpace importato nel chartSpace minimo `__rebuild` del core:
 *  il core rigenera il layout completo del componente di riferimento a partire dal tipo e dagli intervalli delle serie. */
export function importChartSpace(
  root: XmlNode,
  warnings: string[],
): RecordValue | undefined {
  const plotArea = child(child(root, 'chart'), 'plotArea');
  if (!plotArea) {
    warnings.push('Chart part has no plot area');
    return undefined;
  }
  const groupNode = plotArea.children.find(
    (c) => ELEMENT_GROUP[c.name] !== undefined,
  );
  if (!groupNode) {
    warnings.push('Chart group type not mapped on import');
    return undefined;
  }
  const internal = ELEMENT_GROUP[groupNode.name];
  const groupingTxt = attrVal(groupNode, 'grouping');
  const group: RecordValue = { chartType: internal };
  if (internal === 6) {
    group.barDir = attrVal(groupNode, 'barDir') === 'bar' ? 0 : 1;
    group.grouping = GROUPING_BAR[groupingTxt] ?? 1;
    group.gapWidth = textNum(groupNode, 'gapWidth', 150);
    if (groupingTxt === 'percentStacked') group.overlap = 100;
    else if (child(groupNode, 'overlap'))
      group.overlap = textNum(groupNode, 'overlap');
  } else if (internal === 8 || internal === 4) {
    group.grouping = GROUPING_LINE[groupingTxt] ?? 1;
  } else if (internal === 1) {
    const st = attrVal(groupNode, 'scatterStyle');
    switch (st) {
      case 'line':
        group.scatterStyle = 4;
        break;
      case 'lineMarker':
        group.scatterStyle = 1;
        break;
      case 'smooth':
        group.scatterStyle = 3;
        break;
      case 'smoothMarker':
        group.scatterStyle = 5;
        break;
      default:
        group.scatterStyle = 2;
    }
  }
  const series = groupNode.children
    .filter((c) => c.name === 'ser')
    .map((ser, i) => {
      const fOf = (...path: string[]) => {
        let n: XmlNode | undefined = ser;
        for (const p of path) n = n && child(n, p);
        return n ? textOf(n).trim() : '';
      };
      const out: RecordValue = {
        idx: textNum(ser, 'idx', i),
        order: textNum(ser, 'order', i),
      };
      const txF =
        fOf('tx', 'strRef', 'f') ||
        (child(ser, 'tx') ? textOf(child(child(ser, 'tx')!, 'v')) : '');
      if (txF) out.tx = { strRef: { f: txF } };
      const catNode = child(ser, 'cat') ?? child(ser, 'xVal');
      const catF = catNode
        ? fOf(catNode.name, 'strRef', 'f') || fOf(catNode.name, 'numRef', 'f')
        : '';
      if (catF) {
        const isNum = !!(
          catNode &&
          (child(catNode, 'numRef') || child(catNode, 'numCache'))
        );
        out[internal === 1 ? 'xVal' : 'cat'] = isNum
          ? { numRef: { f: catF } }
          : { strRef: { f: catF } };
      }
      const valNode = child(ser, 'val') ?? child(ser, 'yVal');
      const valF = valNode
        ? fOf(valNode.name, 'numRef', 'f') || fOf(valNode.name, 'strRef', 'f')
        : '';
      if (valF) out[internal === 1 ? 'yVal' : 'val'] = { numRef: { f: valF } };
      return out;
    })
    .filter((ser) => (ser.val ?? ser.yVal) !== undefined);
  group.ser = series;
  if (!series.length) {
    warnings.push('Chart has no usable series');
    return undefined;
  }
  return {
    __rebuild: true,
    chart: { plotArea: { chartGroups: [group] }, legend: { legendPos: 4 } },
  };
}
