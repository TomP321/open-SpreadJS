// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/*
 * TASK 158 item 1/2/3 — the outline strip's public hit-test contract, the outline level
 * buttons and the zoom/shape announcements. Black-box measurements of the 19.2.5 trial
 * live in `.probe/t158/v5-strip3.json` / `v5-strip4.json` / `v5-expand*.json` /
 * `v5-extent.json` (both sides of `apps/designer-compare` driven with real mouse clicks).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook } = GC.Spread.Sheets;
const SS = GC.Spread.Sheets;

import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

stubCanvas2d();

function attached(width = 900, height = 620) {
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: width },
    clientHeight: { configurable: true, value: height },
  });
  document.body.append(host);
  const workbook = new Workbook(host);
  const sheet = workbook.getActiveSheet();
  const view = workbook._renderer();
  if (view) {
    Object.defineProperties(view.root, {
      clientWidth: { configurable: true, value: width },
      clientHeight: { configurable: true, value: height },
    });
    view.layout();
  }
  return { workbook, sheet, view: view!, host };
}

/** The trial's nested state: rows 1-3 level 0, rows 2-3 level 1, rows 6-7 level 0, column 0 grouped. */
function nested() {
  const h = attached();
  for (let i = 0; i < 10; i++) h.sheet.setValue(i, 0, i);
  h.sheet.rowOutlines.group(1, 3);
  h.sheet.rowOutlines.group(2, 2);
  h.sheet.rowOutlines.group(6, 2);
  h.sheet.columnOutlines.group(0, 1);
  h.view.layout();
  return h;
}

const visible = (sheet: any, rows: number[]): boolean[] =>
  rows.map((r) => sheet.getRowVisible(r));
const ROWS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

describe('outline strip hitTest matches the trial (TASK 158)', () => {
  it('answers ONLY {x, y, outlineHitInfo} inside the strip — `empty` carries a null info', () => {
    const { sheet } = nested();
    const hit = sheet.hitTest(30, 200) as unknown as Record<string, unknown>;
    expect(Object.keys(hit)).toEqual(['x', 'y', 'outlineHitInfo']);
    expect(hit.outlineHitInfo).toEqual({ what: 'empty', info: null });
    // Outside the strip (the viewport) the normal record comes back with no outline info.
    const cell = sheet.hitTest(200, 200) as unknown as Record<string, unknown>;
    expect(cell.outlineHitInfo).toBeUndefined();
    expect(Object.keys(cell)).toEqual([
      'x',
      'y',
      'rowViewportIndex',
      'colViewportIndex',
      'row',
      'col',
      'hitTestType',
    ]);
  });

  it("reports the level buttons (rgh/cgh) by level index at the trial's boxes", () => {
    const { sheet } = nested();
    // Trial zones (`.probe/t158/v5-strip4.json`): rgh 0/1/2 at x 4,20,38 (y 40..56); cgh 0/1 at x 68, y 4/20.
    expect(sheet.hitTest(10, 45).outlineHitInfo).toEqual({
      what: 'rgh',
      info: { index: 0 },
    });
    expect(sheet.hitTest(28, 45).outlineHitInfo).toEqual({
      what: 'rgh',
      info: { index: 1 },
    });
    expect(sheet.hitTest(45, 45).outlineHitInfo).toEqual({
      what: 'rgh',
      info: { index: 2 },
    });
    expect(sheet.hitTest(75, 10).outlineHitInfo).toEqual({
      what: 'cgh',
      info: { index: 0 },
    });
    expect(sheet.hitTest(75, 26).outlineHitInfo).toEqual({
      what: 'cgh',
      info: { index: 1 },
    });
  });

  it('reports the group buttons (rg/cg) with the trial info, one per summary row', () => {
    const { sheet } = nested();
    // Trial: `rg {isExpanded:true, level:0, paintLine:true, index:4, lineDirection:1}` at (4,142)-(18,156),
    // `... index:8` at (4,222); `cg {... index:1}` at (182,4). No button for the nested level-1 group
    // (it shares summary row 4 with its parent).
    expect(sheet.hitTest(10, 148).outlineHitInfo).toEqual({
      what: 'rg',
      info: {
        isExpanded: true,
        level: 0,
        paintLine: true,
        index: 4,
        lineDirection: 1,
      },
    });
    expect(sheet.hitTest(10, 228).outlineHitInfo).toEqual({
      what: 'rg',
      info: {
        isExpanded: true,
        level: 0,
        paintLine: true,
        index: 8,
        lineDirection: 1,
      },
    });
    expect(sheet.hitTest(189, 10).outlineHitInfo).toEqual({
      what: 'cg',
      info: {
        isExpanded: true,
        level: 0,
        paintLine: true,
        index: 1,
        lineDirection: 1,
      },
    });
    expect(sheet.hitTest(10, 108).outlineHitInfo).toEqual({
      what: 'empty',
      info: null,
    });
  });

  it('a collapsed group answers isExpanded:false (the trial after the ▸/▾ click)', () => {
    const { sheet, view } = nested();
    sheet.rowOutlines.setCollapsed(1, true);
    view.layout();
    // The summary row moved up with the hidden detail rows; scan for the button the way the
    // battery does and read its info there.
    const point = (() => {
      for (let y = 40; y < 400; y += 2) {
        const h = sheet.hitTest(10, y);
        if (
          h.outlineHitInfo?.what === 'rg' &&
          (h.outlineHitInfo.info as any).index === 4
        )
          return [10, y] as const;
      }
      return null;
    })();
    expect(point).not.toBeNull();
    expect(
      (sheet.hitTest(point![0], point![1]).outlineHitInfo as any).info
        .isExpanded,
    ).toBe(false);
  });
});

describe('outline groups and level buttons follow the trial (TASK 158)', () => {
  it('a nested group that shares its summary row owns no own button; the shallowest does', () => {
    const { sheet } = nested();
    expect(sheet.rowOutlines._groups()).toEqual([
      { start: 1, end: 3, level: 0, summary: 4 },
      { start: 6, end: 7, level: 0, summary: 8 },
    ]);
    expect(sheet.columnOutlines._groups()).toEqual([
      { start: 0, end: 0, level: 0, summary: 1 },
    ]);
  });

  it('clicking the group button collapses the WHOLE outer group (rows 1-3, not only 2-3)', () => {
    const { sheet, view } = nested();
    const hit = view.outlineButtonHit(10, 148);
    expect(hit).toEqual({ axis: 'row', index: 1 });
    sheet.rowOutlines.setCollapsed(
      hit!.index,
      !sheet.rowOutlines.isCollapsed(hit!.index),
    );
    // Trial `afterRowBtn`: [true,false,false,false,true,true,true,true,true,true]
    expect(visible(sheet, ROWS)).toEqual([
      true,
      false,
      false,
      false,
      true,
      true,
      true,
      true,
      true,
      true,
    ]);
  });

  it('level button 1 collapses every group; level button 2 keeps the shallow ones open', () => {
    const { sheet } = nested();
    sheet.rowOutlines._showLevel(0);
    // Trial `afterLevel1`: rows 1-3 and 6-7 hidden.
    expect(visible(sheet, ROWS)).toEqual([
      true,
      false,
      false,
      false,
      true,
      true,
      false,
      false,
      true,
      true,
    ]);
    sheet.rowOutlines._showLevel(1);
    // Trial `afterLevel2`: only the level-1 group (rows 2-3) stays hidden.
    expect(visible(sheet, ROWS)).toEqual([
      true,
      true,
      false,
      false,
      true,
      true,
      true,
      true,
      true,
      true,
    ]);
    sheet.rowOutlines._showLevel(2);
    expect(visible(sheet, ROWS)).toEqual(ROWS.map(() => true));
  });

  it('the column level button shows the column outline level', () => {
    const { sheet } = nested();
    sheet.columnOutlines._showLevel(0);
    expect([0, 1, 2].map((c) => sheet.getColumnVisible(c))).toEqual([
      false,
      true,
      true,
    ]);
  });
});

describe('zoom and shape announcements the Designer follows (TASK 158)', () => {
  it('`sheet.zoom()` announces ZoomChangedInternal so the status bar stays in sync', () => {
    const { sheet } = attached();
    const seen: number[] = [];
    sheet.bind(
      SS.Events.ZoomChangedInternal as unknown as keyof typeof SS.Events,
      (_event: unknown, args: unknown) => {
        seen.push((args as { zoomFactor: number }).zoomFactor);
      },
    );
    sheet.zoom(2);
    sheet.zoom('1.5' as unknown as number);
    sheet.zoom(1.5); // unchanged: no second announcement
    expect(seen).toEqual([2, 1.5]);
  });

  it('a wheel zoom inside the grid announces it too (0.15 steps stay visible in the bar)', () => {
    const { sheet } = attached();
    const seen: number[] = [];
    sheet.bind(
      SS.Events.ZoomChangedInternal as unknown as keyof typeof SS.Events,
      (_event: unknown, args: unknown) => {
        seen.push((args as { zoomFactor: number }).zoomFactor);
      },
    );
    (
      sheet as unknown as { _setZoomFactor(value: number): void }
    )._setZoomFactor(1.15);
    expect(seen).toEqual([1.15]);
    expect(sheet.zoom()).toBe(1.15);
  });

  it('double-clicking a shape selects it and asks for the inline text editor — no cell editor', () => {
    const { sheet, view } = attached();
    const shapes = sheet.shapes as unknown as {
      addTextBox(
        name: string,
        x: number,
        y: number,
        width: number,
        height: number,
      ): unknown;
      all(): { name(): string; isSelected(): boolean }[];
    };
    shapes.addTextBox('TextBox 1', 200, 120, 120, 60);
    const fired: string[] = [];
    sheet.bind(
      SS.Events.ShapeDoubleClickInternal as unknown as keyof typeof SS.Events,
      () => {
        fired.push('dbl');
      },
    );
    sheet.bind(SS.Events.CellDoubleClick, () => {
      fired.push('cell');
    });
    view.overlay.dispatchEvent(
      new MouseEvent('dblclick', {
        bubbles: true,
        cancelable: true,
        clientX: 240,
        clientY: 140,
      }),
    );
    expect(fired).toEqual(['dbl']);
    expect(shapes.all()[0].isSelected()).toBe(true);
    expect(sheet.isEditing()).toBe(false);
    // A double-click on a free cell still opens the cell editor (no shape hit).
    view.overlay.dispatchEvent(
      new MouseEvent('dblclick', {
        bubbles: true,
        cancelable: true,
        clientX: 400,
        clientY: 400,
      }),
    );
    expect(fired[1]).toBe('cell');
  });
});
