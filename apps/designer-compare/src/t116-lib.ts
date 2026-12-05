/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 116 probe helpers (dev-only, never imported by the shipped app): charts / pivot
// tables / sparklines driven through the UI on both sides, state dumped through the public API.
import { install } from './probe-kit.js';

export function H(): any {
  return (window as any).__H ?? install();
}

export function side(): string {
  return H().side;
}

/** Drag-select A1:F5 with real mouse events (the trial enables chart launchers only on user selection). */
export async function selectBlock(
  r: number,
  c: number,
  rows: number,
  cols: number,
): Promise<any> {
  const h = H();
  const a = h.cellPoint(r, c);
  const b = h.cellPoint(r + rows - 1, c + cols - 1);
  const cv = h.sheetCanvas();
  if (!cv || !a || !b) return 'no canvas';
  const base = {
    bubbles: true,
    cancelable: true,
    view: window,
    button: 0,
    buttons: 1,
    pointerId: 1,
  };
  const mk = (type: string, init: any) => {
    const E = type.startsWith('pointer') ? PointerEvent : MouseEvent;
    cv.dispatchEvent(new E(type, init));
  };
  mk('pointerdown', { ...base, clientX: a.x, clientY: a.y });
  mk('mousedown', { ...base, clientX: a.x, clientY: a.y });
  mk('pointermove', { ...base, clientX: b.x, clientY: b.y });
  mk('mousemove', { ...base, clientX: b.x, clientY: b.y });
  mk('pointerup', { ...base, clientX: b.x, clientY: b.y, buttons: 0 });
  mk('mouseup', { ...base, clientX: b.x, clientY: b.y, buttons: 0 });
  await h.wait(300);
  return (h.sh().getSelections() || []).map((s: any) => [
    s.row,
    s.col,
    s.rowCount,
    s.colCount,
  ]);
}

export function chartDump(): any {
  const sheet = H().sh();
  const charts = sheet.charts?.all?.() ?? [];
  const clip = (v: any): any => {
    if (v === undefined || v === null) return v;
    let s: string;
    try {
      s = JSON.stringify(v);
    } catch {
      s = String(v);
    }
    return s && s.length > 1400
      ? s.slice(0, 1400)
      : s === undefined
        ? String(v)
        : JSON.parse(s);
  };
  return charts.map((c: any) => {
    let series: any[] = [];
    try {
      const collection = c.series();
      const raw =
        typeof collection.all === 'function'
          ? collection.all()
          : (collection.get() ?? []);
      const prop = (item: any, key: string): any =>
        item && typeof item[key] === 'function' ? item[key]() : item?.[key];
      series = (raw ?? []).map((s: any) => ({
        name: prop(s, 'name'),
        chartType: prop(s, 'chartType'),
        axisGroup: prop(s, 'axisGroup'),
        values: prop(s, 'values'),
        xValues: prop(s, 'xValues'),
        yValues: prop(s, 'yValues'),
        formula: prop(s, 'formula'),
        marker: prop(s, 'marker'),
        line: clip(prop(s, 'line')),
        dataLabels: clip(prop(s, 'dataLabels')),
        fill: clip(prop(s, 'fill')),
        trendlines: clip(prop(s, 'trendlines')),
        errorBars: clip(prop(s, 'errorBars')),
      }));
    } catch (e: any) {
      series = ['ERR ' + e.message];
    }
    let json: any = null;
    try {
      json = clip(c.toJSON());
    } catch (e: any) {
      json = 'ERR ' + e.message;
    }
    return {
      name: c.name(),
      type: c.chartType(),
      x: c.x(),
      y: c.y(),
      w: c.width(),
      h: c.height(),
      dataRange: c.dataRange(),
      title: clip(c.title?.()),
      legend: clip(c.legend?.()),
      axes: clip(c.axes?.()),
      dataLabels: clip(c.dataLabels?.()),
      chartArea: clip(c.chartArea?.()),
      plotArea: clip(c.plotArea?.()),
      colorScheme: clip(c.colorScheme?.()),
      series,
      json,
    };
  });
}

/** Click a ribbon/gallery item by its command name (both sides carry data-command). */
export async function clickCmd(name: string, ms = 500): Promise<any> {
  const h = H();
  const el =
    document.querySelector(`[data-command="ribbon.${name}"]`) ||
    document.querySelector(`[data-command="${name}"]`);
  if (!el) return 'no el ' + name;
  h.clickEl(el);
  await h.wait(ms);
  return el.className?.toString?.().slice(0, 60) ?? 'clicked';
}

export async function openTab(label: string): Promise<any> {
  const h = H();
  const names = label.split('|');
  for (const n of names) {
    const r = await h.tab(n);
    if (String(r).startsWith('tab ')) return r;
  }
  return 'no tab ' + label;
}

export function save(key: string, val: any): string {
  return H().save('t116:' + side() + ':' + key, val);
}

export function loadKey(key: string): any {
  return H().load('t116:' + key);
}

export function dialogDump(): any {
  const d =
    document.querySelector('.gc-designer-dialog') ||
    document.querySelector('.gc-designer-message-box');
  if (!d) return null;
  const r = d.getBoundingClientRect();
  const texts: string[] = [];
  d.querySelectorAll(
    'button,[role=button],input,select,.gc-designer-btn,.gc-dialog-title',
  ).forEach((e: any) => {
    const rect = e.getBoundingClientRect();
    if (!rect.width) return;
    const t = (e.textContent || '').trim().slice(0, 40);
    const aria = e.getAttribute('aria-label') || e.getAttribute('title') || '';
    if (t || aria)
      texts.push(
        `${e.tagName}:${t || aria}:${Math.round(rect.x)},${Math.round(rect.y)},${Math.round(rect.width)}`,
      );
  });
  return {
    title:
      d
        .querySelector('.gc-dialog-title,.gc-designer-dialog-title')
        ?.textContent?.trim() || '',
    x: Math.round(r.x),
    y: Math.round(r.y),
    w: Math.round(r.width),
    h: Math.round(r.height),
    cls: (d.className || '').toString().slice(0, 60),
    texts,
  };
}

export function ribbonDump(): any {
  const groups: any[] = [];
  document.querySelectorAll('.gc-designer-ribbon-group').forEach((g: any) => {
    const label =
      g.querySelector('.gc-designer-ribbon-group-text')?.textContent?.trim() ??
      '';
    const cmds: any[] = [];
    g.querySelectorAll('[data-command]').forEach((e: any) => {
      const r = e.getBoundingClientRect();
      if (!r.width) return;
      cmds.push({
        dc: e.getAttribute('data-command'),
        txt: (e.textContent || '').trim().slice(0, 30),
        aria: e.getAttribute('aria-label') || e.getAttribute('title') || '',
        w: Math.round(r.width),
        dis: (e.className || '').toString().includes('disabled'),
      });
    });
    groups.push({ label, cmds });
  });
  const tabs: string[] = [];
  document
    .querySelectorAll('.gc-designer-ribbon-tab-nav-text')
    .forEach((e: any) => {
      const t = (e.textContent || '').trim();
      if (t) tabs.push(t);
    });
  return { tabs, groups };
}
