import { arr, obj, type RecordValue } from './common.ts';
import { declaration, tag } from './xml.ts';
import { REL } from './zip.ts';
import {
  C,
  A,
  GROUP_ELEMENT,
  BAR_GROUPING,
  LINE_GROUPING,
  escape,
} from './drawing-common.ts';
import { refValues, serXml, axisXml, hasAxes } from './chart-series.ts';
/**
 * Scrive una parte del grafico (xl/charts/chartN.xml) dal JSON chartSpace interno della forma.
 * Restituisce undefined se nessuna famiglia di grafici è serializzabile (il chiamante conserva un warning).
 */
export function chartPartXml(
  chartSpace: RecordValue,
  cells: RecordValue,
  warnings: string[],
): { xml: string } | undefined {
  const chart = obj(chartSpace.chart);
  const plotArea = obj(chart.plotArea);
  const allGroups = arr(plotArea.chartGroups).map(obj);
  const groups = allGroups.filter((g) => GROUP_ELEMENT[Number(g.chartType)]);
  if (!groups.length) return undefined;
  if (groups.length !== allGroups.length)
    warnings.push('Chart contains a group type that is not mapped on export');
  const titleText = (() => {
    const p = arr(obj(obj(chart.title).txPr).p)[0];
    return p
      ? arr(obj(p).elements)
          .map(obj)
          .map((e) => String(e.t ?? ''))
          .join('')
      : '';
  })();
  // TASK 115 (probe off-obj chart1.xml): un grafico con titolo automatico esporta il titolo DERIVATO
  // (il nome dell'unica serie), mai `autoTitleDeleted`, affinché il componente di riferimento
  // mostri lo stesso titolo alla reimportazione.
  const sers0 = arr(obj(groups[0]).ser);
  const firstTx = String(obj(obj(obj(sers0[0]).tx).strRef).f ?? '');
  const derivedTitle =
    titleText ||
    (sers0.length === 1 && firstTx
      ? String(
          refValues(firstTx, cells)?.values[0] ??
            firstTx.replace(/^.*!/, '').replace(/\$/g, ''),
        )
      : '');
  const axes = arr(plotArea.axes).map(obj);
  const catId = Number(
    axes.find((a) => Number(a.axisType) === 0)?.axId ?? 11000011,
  );
  const valId = Number(
    axes.find((a) => Number(a.axisType) === 3)?.axId ?? catId + 1,
  );
  const body = groups
    .map((g) => {
      const gt = Number(g.chartType);
      const sers = arr(g.ser)
        .map((s) => serXml(obj(s), cells, gt === 1))
        .filter(Boolean)
        .join('');
      const grouping =
        gt === 6
          ? (BAR_GROUPING[Number(g.grouping ?? 1)] ?? 'clustered')
          : (LINE_GROUPING[Number(g.grouping ?? 1)] ?? 'standard');
      let head = '';
      if (gt === 6)
        head = tag('c:barDir', {
          val: Number(g.barDir ?? 1) === 1 ? 'col' : 'bar',
        });
      else if (gt === 1) head = tag('c:scatterStyle', { val: 'marker' });
      const tail =
        gt === 6
          ? tag('c:gapWidth', { val: Number(g.gapWidth ?? 150) }) +
            tag('c:overlap', { val: Number(g.overlap ?? -27) })
          : '';
      const ids = hasAxes(gt)
        ? tag('c:axId', { val: catId }) + tag('c:axId', { val: valId })
        : '';
      return `<c:${GROUP_ELEMENT[gt]}>${head}${tag('c:grouping', { val: grouping })}${tag('c:varyColors', { val: Number(g.varyColors) ? 1 : 0 })}${sers}${tail}${ids}</c:${GROUP_ELEMENT[gt]}>`;
    })
    .join('');
  const legend = obj(chart.legend);
  const legendPositions: Record<string, string> = {
    0: 'b',
    1: 'tr',
    3: 't',
    5: 'l',
  };
  let blankDisplay = 'gap';
  if (Number(chart.dispBlanksAs) === 2) blankDisplay = 'zero';
  else if (Number(chart.dispBlanksAs) === 3) blankDisplay = 'span';
  const inner =
    (derivedTitle
      ? // TASK 115 (probe off-obj chart1.xml): il componente di riferimento scrive il titolo con sz 1400,
        // schemeClr tx1 lumMod 65%/lumOff 35% e +mn-lt, per ottenere lo stesso oggetto
        // `title()` alla reimportazione (colore 'text 1 35', 18.67px).
        (() => {
          const props = `<a:solidFill><a:schemeClr val="tx1"><a:lumMod val="65000"/><a:lumOff val="35000"/></a:schemeClr></a:solidFill><a:latin typeface="+mn-lt"/>`;
          return tag(
            'c:title',
            {},
            tag(
              'c:tx',
              {},
              tag(
                'c:rich',
                {},
                tag('a:bodyPr') +
                  tag('a:lstStyle') +
                  `<a:p><a:pPr><a:defRPr sz="1400" b="0">${props}</a:defRPr></a:pPr><a:r><a:rPr sz="1400" b="0">${props}</a:rPr><a:t>${escape(derivedTitle)}</a:t></a:r></a:p>`,
              ),
            ) + tag('c:overlay', { val: 0 }),
          );
        })()
      : tag('c:autoTitleDeleted', { val: 1 })) +
    tag(
      'c:plotArea',
      {},
      tag('c:layout') +
        body +
        (groups.some((g) => hasAxes(Number(g.chartType)))
          ? axisXml(catId, valId, 'cat') + axisXml(valId, catId, 'val')
          : '') +
        tag('c:spPr', {}, tag('a:noFill') + tag('a:ln', {}, tag('a:noFill'))),
    ) +
    (Object.keys(legend).length
      ? tag(
          'c:legend',
          {},
          tag('c:legendPos', {
            val: legendPositions[String(legend.legendPos)] ?? 'r',
          }) + tag('c:overlay', { val: 0 }),
        )
      : '') +
    tag('c:plotVisOnly', { val: 1 }) +
    tag('c:dispBlanksAs', { val: blankDisplay });
  return {
    xml:
      declaration +
      tag(
        'c:chartSpace',
        { 'xmlns:c': C, 'xmlns:a': A, 'xmlns:r': REL },
        tag('c:date1904', { val: 0 }) +
          tag('c:lang', { val: 'en-US' }) +
          tag('c:chart', {}, inner),
      ),
  };
}
