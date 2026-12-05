/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 116 probe (dev-only): chart element / Select Data / Switch Row-Column / Change Type /
// move-resize / clipboard / delete workflows, driven through the UI, state read through the
// public API. Each stage saves its dump under `t116:<side>:<stage>` so the two sides can be
// diffed. Run a couple of stages per browser_eval (30 s budget).
import { H, selectBlock, clickCmd, chartDump, dialogDump } from './t116-lib.js';

const h = () => H();
const save = (stage: string, data: any): any => {
  h().save('t116:' + h().side + ':' + stage, data);
  return stage;
};

const TABS = {
  design: ['Progettazione grafico', 'Chart Design'],
  insert: ['Inserisci', 'Insert'],
};

async function tab(names: string[]): Promise<void> {
  for (const name of names) {
    const r = await h().tab(name);
    if (String(r).startsWith('tab ')) return;
  }
}

/** Opens Add Chart Element ▸ <row> ▸ <item>; the label lists cover both UI languages. */
async function elementMenu(rows: string[], items: string[]): Promise<string> {
  await tab(TABS.design);
  const el = document.querySelector(
    '[data-command="ribbon.addChartElement"]',
  ) as HTMLElement | null;
  if (!el) return 'no addChartElement';
  const r = el.getBoundingClientRect();
  h().clickAt(el, Math.round(r.width / 2), 8);
  await h().wait(500);
  const menu = h().menu();
  if (!menu) return 'no flyout';
  const rowsFound = menu.items.filter((i: any) =>
    (i.cls || '').includes('item-c'),
  );
  const rowItem = rowsFound.find((i: any) =>
    rows.some((label) => (i.txt || '').startsWith(label)),
  );
  if (!rowItem) {
    h().escape();
    await h().wait(200);
    return (
      'no row ' +
      rows.join('/') +
      ' [' +
      rowsFound.map((i: any) => i.txt).join('|') +
      ']'
    );
  }
  h().clickAt(document.elementFromPoint(rowItem.x + 8, rowItem.y + 8)!, 4, 4);
  await h().wait(450);
  const dropdowns = Array.from(
    document.querySelectorAll('.gc-designer-ribbon-dropdown'),
  );
  let target = null as HTMLElement | null;
  dropdowns.forEach((d: any) => {
    const rc = d.getBoundingClientRect();
    if (Math.round(rc.x) !== menu.x || Math.round(rc.y) !== menu.y) target = d;
  });
  if (!target) {
    h().escape();
    await h().wait(200);
    return 'no submenu';
  }
  const list: HTMLElement[] = [];
  (target as HTMLElement).querySelectorAll('*').forEach((e: any) => {
    if (
      items.some((label) => (e.textContent || '').trim().startsWith(label)) &&
      e.getBoundingClientRect().width > 0
    )
      list.push(e);
  });
  if (!list.length) {
    h().escape();
    await h().wait(200);
    return 'no item ' + items.join('/');
  }
  h().clickEl(list[list.length - 1]);
  await h().wait(600);
  h().escape();
  await h().wait(200);
  return 'applied ' + rows[0] + '/' + items[0];
}

const state = (): any => {
  const charts = chartDump();
  return charts.map((c: any) => ({
    name: c.name,
    type: c.type,
    x: c.x,
    y: c.y,
    w: c.w,
    h: c.h,
    dataRange: c.dataRange,
    title: c.title,
    legend: c.legend,
    axes: c.axes,
    dataLabels: c.dataLabels,
    plotArea: c.plotArea,
    chartArea: c.chartArea,
    series: (c.series || []).map((s: any) => ({
      name: s.name,
      chartType: s.chartType,
      axisGroup: s.axisGroup,
      dataLabels: s.dataLabels,
    })),
  }));
};

export async function stage(name: string): Promise<any> {
  const out: any = { stage: name, steps: [] as string[] };
  switch (name) {
    case 'insert': {
      await selectBlock(0, 0, 5, 6);
      await tab(TABS.insert);
      const caret = h().caret('columnOrBarChartPreview');
      h().clickEl(caret);
      await h().wait(400);
      out.steps.push((await clickCmd('clusteredColumnChart', 900)) as string);
      out.charts = state();
      break;
    }
    case 'titleAxesLegend': {
      out.steps.push(
        await elementMenu(
          ['Titolo grafico', 'Chart Title'],
          ['Nessuno', 'None'],
        ),
      );
      out.afterTitleNone = state();
      out.steps.push(
        await elementMenu(
          ['Titolo grafico', 'Chart Title'],
          ['Sopra il grafico', 'Above Chart'],
        ),
      );
      out.afterTitleAbove = state();
      out.steps.push(
        await elementMenu(
          ['Titoli degli assi', 'Axis Titles'],
          ['Orizzontale primario', 'Primary Horizontal'],
        ),
      );
      out.afterAxisTitle = state();
      out.steps.push(
        await elementMenu(['Legenda', 'Legend'], ['In alto', 'Top']),
      );
      out.afterLegendTop = state();
      out.steps.push(
        await elementMenu(['Legenda', 'Legend'], ['Nessuno', 'None']),
      );
      out.afterLegendNone = state();
      break;
    }
    case 'labelsGridlines': {
      out.steps.push(
        await elementMenu(
          ['Etichette dati', 'Data Labels'],
          ['Al centro', 'Center'],
        ),
      );
      out.afterDataLabels = state();
      out.steps.push(
        await elementMenu(
          ['Linee guida', 'GridLines'],
          [
            'Orizzontale principale su asse primario',
            'Primary Major Horizontal',
          ],
        ),
      );
      out.afterGridlines = state();
      break;
    }
    case 'switchRowColumn': {
      await tab(TABS.design);
      out.steps.push((await clickCmd('switchRowColumn', 900)) as string);
      out.afterSwitch = state();
      out.steps.push((await clickCmd('switchRowColumn', 900)) as string);
      out.back = state();
      break;
    }
    case 'selectData': {
      await tab(TABS.design);
      out.steps.push((await clickCmd('selectData', 1200)) as string);
      out.dialog = dialogDump();
      out.charts = state();
      h().escape();
      await h().wait(300);
      break;
    }
    case 'changeType': {
      await tab(TABS.design);
      out.steps.push((await clickCmd('changeChartType', 1200)) as string);
      out.dialog = dialogDump();
      h().escape();
      await h().wait(300);
      out.charts = state();
      break;
    }
    case 'moveChart': {
      await tab(TABS.design);
      out.steps.push((await clickCmd('moveChart', 1200)) as string);
      out.dialog = dialogDump();
      h().escape();
      await h().wait(300);
      out.charts = state();
      break;
    }
    case 'dragResize': {
      const chart = h().sh().charts.all()[0];
      if (!chart) {
        out.error = 'no chart';
        break;
      }
      const before = {
        x: chart.x(),
        y: chart.y(),
        w: chart.width(),
        h: chart.height(),
      };
      const canvas = h().sheetCanvas();
      const rect = canvas.getBoundingClientRect();
      const mk = (type: string, x: number, y: number, extra: any = {}) => {
        const E = type.startsWith('pointer') ? PointerEvent : MouseEvent;
        const clientX = rect.left + x;
        const clientY = rect.top + y;
        const target = (document.elementFromPoint(clientX, clientY) ??
          canvas) as HTMLElement;
        target.dispatchEvent(
          new E(type, {
            bubbles: true,
            cancelable: true,
            view: window,
            button: 0,
            buttons: 1,
            pointerId: 1,
            clientX,
            clientY,
            ...extra,
          }),
        );
      };
      // Move: press inside the chart body and drag.
      mk('pointerdown', chart.x() + 60, chart.y() + 60);
      mk('mousedown', chart.x() + 60, chart.y() + 60);
      mk('pointermove', chart.x() + 140, chart.y() + 110);
      mk('mousemove', chart.x() + 140, chart.y() + 110);
      mk('pointerup', chart.x() + 140, chart.y() + 110, { buttons: 0 });
      mk('mouseup', chart.x() + 140, chart.y() + 110, { buttons: 0 });
      await h().wait(500);
      const moved = {
        x: chart.x(),
        y: chart.y(),
        w: chart.width(),
        h: chart.height(),
      };
      // Resize: grab the right-middle handle and drag.
      const rx = chart.x() + chart.width();
      const ry = chart.y() + chart.height() / 2;
      mk('pointerdown', rx, ry);
      mk('mousedown', rx, ry);
      mk('pointermove', rx + 70, ry);
      mk('mousemove', rx + 70, ry);
      mk('pointerup', rx + 70, ry, { buttons: 0 });
      mk('mouseup', rx + 70, ry, { buttons: 0 });
      await h().wait(500);
      out.before = before;
      out.moved = moved;
      out.resized = {
        x: chart.x(),
        y: chart.y(),
        w: chart.width(),
        h: chart.height(),
      };
      out.nameBox =
        (
          document.querySelector(
            '.gc-designer-name-box input, input[aria-label*="Name"]',
          ) as HTMLInputElement | null
        )?.value ?? null;
      break;
    }
    case 'keyboardMove': {
      const list = () =>
        h()
          .sh()
          .charts.all()
          .map((c: any) => ({
            name: c.name(),
            x: c.x(),
            y: c.y(),
            w: c.width(),
            h: c.height(),
            sel: c.isSelected(),
          }));
      const before = list();
      const target = before[before.length - 1];
      if (!target) {
        out.error = 'no chart';
        break;
      }
      const canvas = h().sheetCanvas();
      const rect = canvas.getBoundingClientRect();
      const at = (x: number, y: number, extra: any = {}): void => {
        const init = {
          bubbles: true,
          cancelable: true,
          view: window,
          button: 0,
          buttons: 1,
          pointerId: 1,
          clientX: rect.left + x,
          clientY: rect.top + y,
          ...extra,
        };
        // A real press lands on whatever the browser hit-tests at that point (the chart's own
        // element when the point is inside a floating object, the grid canvas otherwise).
        const target = (document.elementFromPoint(init.clientX, init.clientY) ??
          canvas) as HTMLElement;
        target.dispatchEvent(new PointerEvent('pointerdown', init));
        target.dispatchEvent(new MouseEvent('mousedown', init));
        target.dispatchEvent(
          new PointerEvent('pointerup', { ...init, buttons: 0 }),
        );
        target.dispatchEvent(
          new MouseEvent('mouseup', { ...init, buttons: 0 }),
        );
        target.dispatchEvent(new MouseEvent('click', { ...init, buttons: 0 }));
      };
      at(target.x + 80, target.y + 80);
      await h().wait(400);
      out.afterClick = list();
      h().key('ArrowRight');
      await h().wait(250);
      h().key('ArrowRight');
      await h().wait(250);
      out.afterKeys = list();
      out.nameBox =
        (
          document.querySelector(
            '.gc-designer-name-box input, input[aria-label*="Name"]',
          ) as HTMLInputElement | null
        )?.value ?? null;
      break;
    }
    case 'resizeProbe': {
      const chart = h().sh().charts.all()[0];
      if (!chart) {
        out.error = 'no chart';
        break;
      }
      chart.isSelected(true);
      const canvas = h().sheetCanvas();
      const rect = canvas.getBoundingClientRect();
      const tries: any[] = [];
      for (const offset of [-6, -3, 0, 3, 6]) {
        const before = {
          w: chart.width(),
          h: chart.height(),
          x: chart.x(),
          y: chart.y(),
        };
        const px = chart.x() + before.w + offset;
        const py = chart.y() + before.h / 2;
        const clientX = rect.left + px;
        const clientY = rect.top + py;
        const target = (document.elementFromPoint(clientX, clientY) ??
          canvas) as HTMLElement;
        const init = {
          bubbles: true,
          cancelable: true,
          view: window,
          button: 0,
          buttons: 1,
          pointerId: 1,
          clientX,
          clientY,
        };
        target.dispatchEvent(new PointerEvent('pointerdown', init));
        target.dispatchEvent(new MouseEvent('mousedown', init));
        await h().wait(120);
        const move = { ...init, clientX: clientX + 60 };
        target.dispatchEvent(new PointerEvent('pointermove', move));
        target.dispatchEvent(new MouseEvent('mousemove', move));
        await h().wait(120);
        const up = { ...move, buttons: 0 };
        target.dispatchEvent(new PointerEvent('pointerup', up));
        target.dispatchEvent(new MouseEvent('mouseup', up));
        await h().wait(350);
        tries.push({
          offset,
          target: (target.className || target.tagName).toString().slice(0, 42),
          before,
          after: {
            w: chart.width(),
            h: chart.height(),
            x: chart.x(),
            y: chart.y(),
          },
        });
        chart.width(before.w);
        chart.height(before.h);
        chart.x(before.x);
        chart.y(before.y);
        await h().wait(200);
      }
      out.tries = tries;
      break;
    }
    case 'copyPaste': {
      const before = h()
        .sh()
        .charts.all()
        .map((c: any) => c.name());
      h().key('c', { ctrl: true });
      await h().wait(400);
      h().key('v', { ctrl: true });
      await h().wait(900);
      out.before = before;
      out.after = h()
        .sh()
        .charts.all()
        .map((c: any) => ({
          name: c.name(),
          x: c.x(),
          y: c.y(),
          w: c.width(),
          h: c.height(),
          type: c.chartType(),
        }));
      break;
    }
    case 'delete': {
      const charts = h().sh().charts.all();
      charts.forEach((c: any) => c.isSelected(true));
      h().key('Delete');
      await h().wait(700);
      out.beforeCount = charts.length;
      out.after = h()
        .sh()
        .charts.all()
        .map((c: any) => c.name());
      out.tabs = Array.from(
        document.querySelectorAll('.gc-designer-ribbon-tab-nav-text'),
      ).map((e: any) => (e.textContent || '').trim().slice(0, 22));
      break;
    }
    default:
      out.error = 'unknown stage ' + name;
  }
  save(name, out);
  return out;
}
