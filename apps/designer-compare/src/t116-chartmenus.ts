/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 116 probe (dev-only): the trial's "Add Chart Element" flyout per chart type.
// One chart type per call (browser_eval has a 30 s budget): `probe(gallery, item)` appends
// its dump to the localStorage list `t116:<side>:chartMenus`.
import {
  H,
  openTab,
  selectBlock,
  clickCmd,
  chartDump,
  save,
} from './t116-lib.js';

export const FAMILIES: Record<string, string[]> = {
  columnOrBarChartPreview: ['clusteredColumnChart', 'clusteredBarChart'],
  lineOrAreaChartPreview: ['lineChart', 'areaChart'],
  scatterOrBubbleChartPreview: ['scatterChart', 'bubbleChart'],
  comboChartPreview: ['comboChartColumnAndLine'],
  pieOrDoughnutChartPreview: ['pieChart', 'doughnutChart'],
  treeMapOrSunburstChartPreview: ['treemapChart', 'sunburstChart'],
  funnelOrStockChartPreview: [
    'waterfallChart',
    'funnelChart',
    'radarChart',
    'stockHLCChart',
  ],
};

export async function probe(gallery: string, item: string): Promise<any> {
  const h = H();
  const tabNames =
    h.side === 'official'
      ? ['Chart Design', 'Insert']
      : ['Progettazione grafico', 'Inserisci'];
  await selectBlock(0, 0, 5, 6);
  await openTab(tabNames[1]);
  const caret = h.caret(gallery);
  if (!caret) return { item, error: 'no caret' };
  h.clickEl(caret);
  await h.wait(400);
  await clickCmd(item, 800);
  const charts = chartDump();
  const chart = charts[charts.length - 1];
  await openTab(tabNames[0]);
  const el = document.querySelector(
    '[data-command="ribbon.addChartElement"]',
  ) as HTMLElement | null;
  if (!el) return { item, error: 'no addChartElement' };
  const r = el.getBoundingClientRect();
  h.clickAt(el, Math.round(r.width / 2), 8);
  await h.wait(600);
  const menu = h.menu();
  const rows = menu
    ? menu.items
        .filter((i: any) => (i.cls as string).includes('item-c'))
        .map((i: any) => ({ txt: i.txt, y: i.y, w: i.w, h: i.h }))
    : null;
  const subs: Record<string, any[]> = {};
  if (menu) {
    for (const row of menu.items.filter((i: any) =>
      (i.cls as string).includes('item-c'),
    )) {
      const target = document.elementFromPoint(
        row.x + 8,
        row.y + 8,
      ) as HTMLElement | null;
      if (!target) continue;
      h.clickAt(target, 4, 4);
      await h.wait(350);
      const flies: any[] = [];
      document
        .querySelectorAll('.gc-designer-ribbon-dropdown')
        .forEach((d: any) => {
          const dr = d.getBoundingClientRect();
          if (Math.round(dr.x) === menu.x && Math.round(dr.y) === menu.y)
            return;
          const its: string[] = [];
          d.querySelectorAll(
            '[data-command],.gc-designer-ribbon-list-item-container',
          ).forEach((e: any) => {
            const t = (e.textContent || '').trim().slice(0, 40);
            if (t) its.push(t);
          });
          flies.push({
            x: Math.round(dr.x),
            y: Math.round(dr.y),
            w: Math.round(dr.width),
            ht: Math.round(dr.height),
            items: its,
          });
        });
      subs[row.txt] = flies;
    }
  }
  h.escape();
  await h.wait(150);
  try {
    if (chart) h.sh().charts.remove(chart.name);
  } catch {
    /* ignore */
  }
  await h.wait(150);
  const row = {
    item,
    chartType: chart && chart.type,
    chartName: chart && chart.name,
    chartJson: chart && chart.json,
    menu: rows,
    subs,
  };
  const all = h.load('t116:' + h.side + ':chartMenus') || [];
  all.push(row);
  save('chartMenus', all);
  return {
    item,
    chartType: row.chartType,
    menu: rows ? rows.map((m: any) => m.txt) : null,
    subKeys: Object.keys(subs),
  };
}
