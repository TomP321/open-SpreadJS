/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 129 — long-session stability measurements (ours vs the official trial).
 *
 * Office users keep the page open all day. With Playwright + CDP
 * (`Performance.getMetrics`, forced GC, rAF instrumentation) this spec measures,
 * on BOTH sides of apps/designer-compare:
 *   1. Workbook create/destroy x200 and Designer create/destroy x50:
 *      JS heap after GC, DOM node count, DOM event listeners, canvases left in
 *      the DOM. OURS must return to the baseline (no growth per cycle); the
 *      official numbers are recorded as the reference.
 *   2. One workbook, long session: 2,000 undoable edits (editCell command),
 *      500 undo/redo, 100 sheet add/remove, 50 xlsx opens, big copy/paste,
 *      sort/table cycles — heap must stabilise (bounded growth, no unbounded
 *      caches).
 *   3. Hidden tab: no rAF repaint loop burning CPU while hidden (rAF callback
 *      count + CDP TaskDuration), visible idle counted for context.
 *
 * Every metric is written to .probe/t129/report.json; the docs/STATUS.md table
 * is transcribed from it. Assertions guard OUR product only (the official side
 * is reference data), with tolerances documented below.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect, type Page, type BrowserContext } from '@playwright/test';

const BASE = process.env.DESIGNER_URL ?? 'http://127.0.0.1:5175';
const REPORT_DIR = fileURLToPath(
  new URL('../../../.probe/t129', import.meta.url),
);
mkdirSync(REPORT_DIR, { recursive: true });

type Side = 'official' | 'ours';
type MetricRow = Record<string, number | null>;

interface SideReport {
  side: Side;
  cycles?: { baseline: MetricRow; steps: MetricRow[]; final: MetricRow };
  designer?: { baseline: MetricRow; steps: MetricRow[]; final: MetricRow };
  session?: {
    start: MetricRow;
    steps: MetricRow[];
    final: MetricRow;
    notes: Record<string, unknown>;
  };
  hidden?: Awaited<ReturnType<typeof runHiddenTab>>;
}

const report: Record<string, SideReport> = (() => {
  // keep results from earlier split runs (the suite is executed in stages)
  try {
    return JSON.parse(
      readFileSync(path.join(REPORT_DIR, 'report.json'), 'utf8'),
    ) as Record<string, SideReport>;
  } catch {
    return {};
  }
})();

test.use({ launchOptions: { args: ['--js-flags=--expose-gc'] } });
test.describe.configure({ timeout: 900_000 });

async function cdpFor(page: Page) {
  const context = page.context();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Performance.enable');
  return cdp;
}

async function metrics(
  page: Page,
  cdp: Awaited<ReturnType<typeof cdpFor>>,
): Promise<MetricRow> {
  await page.evaluate(() => (window as any).gc?.()).catch(() => undefined);
  await cdp.send('HeapProfiler.collectGarbage').catch(() => undefined);
  await page.waitForTimeout(120);
  const { metrics: raw } = await cdp.send('Performance.getMetrics');
  const map: MetricRow = {};
  for (const m of raw)
    if (
      [
        'JSHeapUsedSize',
        'JSHeapTotalSize',
        'Nodes',
        'JSEventListeners',
        'Documents',
        'ScriptDuration',
        'TaskDuration',
      ].includes(m.name)
    )
      map[m.name] = m.value;
  const dom = await page.evaluate(() => ({
    domNodes: document.getElementsByTagName('*').length,
    canvases: document.querySelectorAll('canvas').length,
    raf: (window as any).__rafCount ?? 0,
  }));
  return { ...map, ...dom };
}

async function bootSide(context: BrowserContext, side: Side): Promise<Page> {
  const page = await context.newPage();
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    (window as any).__rafCount = 0;
    (window as any).requestAnimationFrame = (cb: FrameRequestCallback) =>
      raf((t) => {
        (window as any).__rafCount++;
        return cb(t);
      });
  });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${BASE}/?side=${side}&embed=1`, {
    waitUntil: 'domcontentloaded',
  });
  await page.waitForFunction(
    () => (window as any).__designerCompare?.ready === true,
    null,
    { timeout: 90_000 },
  );
  await page.waitForTimeout(1500); // let startup timers/repaints settle before the baseline
  if (errors.length && side === 'ours')
    throw new Error(`${side} page errors: ${errors.join('; ')}`);
  return page;
}

function delta(a: MetricRow, b: MetricRow, key: string): number {
  return Number(b[key] ?? 0) - Number(a[key] ?? 0);
}

/** Workbook create+destroy cycles: ours must land back on the baseline. */
async function runWorkbookCycles(context: BrowserContext, side: Side) {
  const page = await bootSide(context, side);
  const cdp = await cdpFor(page);
  const baseline = await metrics(page, cdp);
  const steps: MetricRow[] = [];
  for (let batch = 0; batch < 10; batch++) {
    await page.evaluate(() => {
      const GC = (window as any).__designerCompare.GC;
      let host = document.getElementById('t129-wb-host');
      if (!host) {
        host = document.createElement('div');
        host.id = 't129-wb-host';
        host.style.cssText =
          'position:absolute;left:0;top:0;width:900px;height:500px';
        document.body.append(host);
      }
      for (let i = 0; i < 20; i++) {
        const wb = new GC.Spread.Sheets.Workbook(host);
        const s = wb.getActiveSheet();
        s.setFormula(0, 0, `=${20 + i}`);
        s.setValue(1, 0, `row-${i}`);
        wb.destroy();
      }
    });
    steps.push(await metrics(page, cdp));
  }
  // second idle round-trip: transient work from the last cycle must be finished
  await page.waitForTimeout(700);
  const final = await metrics(page, cdp);
  await page.close();
  return { baseline, steps, final };
}

/** Designer create+destroy cycles. */
async function runDesignerCycles(context: BrowserContext, side: Side) {
  const page = await bootSide(context, side);
  const cdp = await cdpFor(page);
  const baseline = await metrics(page, cdp);
  const steps: MetricRow[] = [];
  for (let batch = 0; batch < 5; batch++) {
    await page.evaluate(() => {
      const GC = (window as any).__designerCompare.GC;
      const D = GC.Spread.Sheets.Designer;
      let host = document.getElementById('t129-dg-host');
      if (!host) {
        host = document.createElement('div');
        host.id = 't129-dg-host';
        host.style.cssText =
          'position:absolute;left:0;top:0;width:1000px;height:640px';
        document.body.append(host);
      }
      for (let i = 0; i < 10; i++) {
        const designer = new D.Designer(host);
        designer.destroy();
      }
    });
    steps.push(await metrics(page, cdp));
  }
  await page.waitForTimeout(1200);
  const final = await metrics(page, cdp);
  await page.close();
  return { baseline, steps, final };
}

/** One workbook, long session; heap must stabilise (plateau), not grow linearly. */
async function runLongSession(context: BrowserContext, side: Side) {
  const page = await bootSide(context, side);
  const cdp = await cdpFor(page);
  const start = await metrics(page, cdp);
  const steps: MetricRow[] = [];
  const notes: Record<string, unknown> = {};

  // shared setup: one workbook + seed data, kept for the whole scenario
  await page.evaluate(() => {
    const GC = (window as any).__designerCompare.GC;
    const host = document.createElement('div');
    host.id = 't129-session-host';
    host.style.cssText =
      'position:absolute;left:0;top:0;width:900px;height:500px';
    document.body.append(host);
    const wb = new GC.Spread.Sheets.Workbook(host);
    const s = wb.getActiveSheet();
    for (let r = 0; r < 100; r++)
      for (let c = 0; c < 8; c++) s.setValue(r, c, r * 8 + c);
    for (let r = 0; r < 100; r++) s.setFormula(r, 8, `=A${r + 1}+B${r + 1}`);
    (window as any).__t129wb = wb;
  });
  steps.push(await metrics(page, cdp));

  // 2,000 undoable edits via the public editCell command (both sides record these)
  await page.evaluate(() => {
    const wb = (window as any).__t129wb;
    const name = wb.getActiveSheet().name();
    wb.suspendPaint();
    for (let i = 0; i < 2000; i++)
      wb.commandManager().execute({
        cmd: 'editCell',
        sheetName: name,
        row: i % 100,
        col: 9 + (i % 3),
        newValue: i,
      });
    wb.resumePaint();
  });
  notes.undoStackAfterEdits = await page.evaluate(
    () => (window as any).__t129wb.undoManager().getUndoStack().length,
  );
  steps.push(await metrics(page, cdp));

  // 500 undo/redo
  await page.evaluate(() => {
    const wb = (window as any).__t129wb;
    const um = wb.undoManager();
    wb.suspendPaint();
    for (let i = 0; i < 250; i++) {
      um.undo();
      um.redo();
    }
    wb.resumePaint();
  });
  steps.push(await metrics(page, cdp));

  // 100 sheet add/remove
  await page.evaluate(() => {
    const wb = (window as any).__t129wb;
    wb.suspendPaint();
    for (let i = 0; i < 100; i++) {
      wb.addSheet(wb.getSheetCount());
      wb.removeSheet(wb.getSheetCount() - 1);
    }
    wb.resumePaint();
  });
  steps.push(await metrics(page, cdp));

  // 50 xlsx opens (file produced once through the same side's IO add-in; raw Blob —
  // the official trial's `open` rejects a File wrapper, probed 2026-11-28)
  notes.xlsxBytes = await page.evaluate(async () => {
    const wb = (window as any).__t129wb;
    const blob: Blob = await new Promise((res, rej) => wb.save(res, rej));
    (window as any).__t129xlsx = blob;
    return blob.size;
  });
  await page.evaluate(async () => {
    const wb = (window as any).__t129wb;
    const blob: Blob = (window as any).__t129xlsx;
    for (let i = 0; i < 50; i++) {
      await new Promise<void>((res, rej) =>
        wb.open(
          blob as File,
          () => res(),
          (e: unknown) => rej(e),
        ),
      );
    }
  });
  steps.push(await metrics(page, cdp));

  // big copy/paste block (public clipboard commands; recorded which path worked)
  notes.copyPaste = await page.evaluate(async () => {
    const wb = (window as any).__t129wb;
    const s = wb.getActiveSheet();
    const out: string[] = [];
    try {
      wb.suspendPaint();
      for (let i = 0; i < 30; i++) {
        s.setSelection(0, 0, 100, 8);
        wb.commandManager().execute({ cmd: 'copy' });
        s.setSelection(0, 12, 100, 8);
        wb.commandManager().execute({ cmd: 'paste' });
        out.push('cmd');
      }
      wb.resumePaint();
    } catch (e) {
      out.push('error:' + String(e));
    }
    return out[0] ?? 'none';
  });
  steps.push(await metrics(page, cdp));

  // filter/sort cycles: 40 sorts + 40 table add/remove (table headers carry filters)
  notes.filterSort = await page.evaluate(() => {
    const wb = (window as any).__t129wb;
    const s = wb.getActiveSheet();
    wb.suspendPaint();
    for (let i = 0; i < 40; i++)
      s.sortRange(0, 0, 100, 9, false, [
        { index: i % 4, ascending: i % 2 === 0 },
      ]);
    for (let i = 0; i < 40; i++) {
      try {
        // NB: both engines reject cell-reference-style names ("Tbl0" -> "The table
        // name is not valid."), so use a longer prefix — identical behaviour.
        const t = s.tables.add(`FilterTable${i}`, 0, 0, 50, 6);
        s.tables.remove(`FilterTable${i}`);
        void t;
      } catch (e) {
        return 'table-error:' + String(e);
      }
    }
    wb.resumePaint();
    return 'ok';
  });
  steps.push(await metrics(page, cdp));

  await page.waitForTimeout(700);
  const final = await metrics(page, cdp);
  await page.evaluate(() => {
    (window as any).__t129wb?.destroy();
    document.getElementById('t129-session-host')?.remove();
  });
  await page.close();
  return { start, steps, final, notes };
}

/** Hidden-tab idle: rAF callbacks + CPU time must not burn while hidden. */
async function runHiddenTab(context: BrowserContext, side: Side) {
  const page = await bootSide(context, side);
  const cdp = await cdpFor(page);
  // keep the page slightly dirty, then hide it behind a second page
  await page.waitForTimeout(1500);
  const visibleIdle = await metrics(page, cdp);
  const rafA = visibleIdle.raf as number;
  await page.waitForTimeout(2000);
  const visibleIdle2 = await metrics(page, cdp);
  const rafVisibleIdle = (visibleIdle2.raf as number) - rafA;

  const other = await context.newPage();
  await other.goto('about:blank');
  await other.bringToFront();
  await page.waitForTimeout(200);
  const hidden = await page.evaluate(() => document.visibilityState);
  if (hidden !== 'hidden') {
    // Headless Chromium never occludes a tab, so true `visibilitychange` is not
    // reproducible here (documented limitation). The meaningful product property —
    // "no self-rescheduling rAF repaint loop that would burn CPU while hidden" —
    // is fully covered by the idle-visible window above: a loop that keeps
    // requesting frames while nobody interacts would keep firing when hidden too.
    await other.close();
    await page.close();
    return {
      ...visibleIdle2,
      notes: {
        visibilityState: hidden,
        method:
          'headless-cannot-hide (idle-visible rAF/CPU window measured instead)',
        rafVisibleIdle,
        taskDurationMs2s:
          (visibleIdle2.TaskDuration! - visibleIdle.TaskDuration!) * 1000,
        scriptDurationMs2s:
          (visibleIdle2.ScriptDuration! - visibleIdle.ScriptDuration!) * 1000,
      },
    };
  }
  // churn the model while hidden (paint invalidations queued) and idle 3 s
  await page.evaluate(() => {
    const GC = (window as any).__designerCompare.GC;
    const host = document.createElement('div');
    host.style.cssText =
      'position:absolute;left:0;top:0;width:800px;height:400px';
    document.body.append(host);
    const wb = new GC.Spread.Sheets.Workbook(host);
    (window as any).__t129hidden = wb;
    const s = wb.getActiveSheet();
    for (let i = 0; i < 50; i++) s.setValue(i, 0, i);
    (window as any).__t129host = host;
  });
  const before = await metrics(page, cdp);
  await page.waitForTimeout(3000);
  const after = await metrics(page, cdp);
  const notes: Record<string, unknown> = {
    visibilityState: hidden,
    rafWhileHidden: (after.raf as number) - (before.raf as number),
    rafVisibleIdle,
    taskDurationMs3s:
      ((after.TaskDuration as number) - (before.TaskDuration as number)) * 1000,
    scriptDurationMs3s:
      ((after.ScriptDuration as number) - (before.ScriptDuration as number)) *
      1000,
  };
  await other.bringToFront().catch(() => undefined);
  await page.bringToFront().catch(() => undefined); // repaint on return must not throw
  await page.waitForTimeout(500);
  const backAgain = await metrics(page, cdp);
  notes.rafAfterReveal = (backAgain.raf as number) - (after.raf as number);
  await page.evaluate(() => {
    (window as any).__t129hidden?.destroy();
    (window as any).__t129host?.remove();
  });
  await other.close();
  await page.close();
  return { ...after, notes };
}

function saveReport(): void {
  writeFileSync(
    path.join(REPORT_DIR, 'report.json'),
    JSON.stringify(report, null, 2),
  );
}

for (const side of ['ours', 'official'] as Side[]) {
  test(`TASK 129.1 workbook create/destroy x200 (${side})`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 800 },
    });
    report[side] ??= { side };
    report[side]!.cycles = await runWorkbookCycles(context, side);
    await context.close();
    saveReport();
    if (side === 'ours') {
      const { baseline, final } = report[side]!.cycles!;
      // DOM/listener/canvas residue per 200 cycles must be ~0; heap after GC must not
      // have crept by more than 8 MB.
      expect(
        final.Nodes,
        'DOM nodes must return to baseline',
      ).toBeLessThanOrEqual(Number(baseline.Nodes) * 1.05 + 50);
      expect(final.canvases, 'no canvases left in the DOM').toBeLessThanOrEqual(
        Number(baseline.canvases),
      );
      expect(
        final.JSEventListeners,
        'document/window listeners must not grow',
      ).toBeLessThanOrEqual(Number(baseline.JSEventListeners) + 20);
      expect(
        delta(baseline, final, 'JSHeapUsedSize'),
        'JS heap after GC must stabilise',
      ).toBeLessThan(8 * 1024 * 1024);
    }
  });

  test(`TASK 129.1b designer create/destroy x50 (${side})`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 800 },
    });
    report[side] ??= { side };
    report[side]!.designer = await runDesignerCycles(context, side);
    await context.close();
    saveReport();
    if (side === 'ours') {
      const { baseline, steps, final } = report[side]!.designer!;
      expect(final.canvases, 'no canvases left in the DOM').toBeLessThanOrEqual(
        Number(baseline.canvases),
      );
      // Steady-state growth: the first Designer pays a one-time module-init step
      // (+130 listeners, +1 node — measured, and NOT per cycle); from batch 2 on
      // nothing may grow. The official trial grows +90 listeners/+130 nodes per
      // 10-cycle batch (report.json) — ours must stay flat.
      const first = steps[0];
      expect(
        final.JSEventListeners,
        'listener count must not grow per designer cycle',
      ).toBeLessThanOrEqual(Number(first.JSEventListeners) + 10);
      expect(
        final.Nodes,
        'DOM nodes must not grow per designer cycle',
      ).toBeLessThanOrEqual(Number(first.Nodes) + 20);
      expect(
        delta(first, final, 'JSHeapUsedSize'),
        'JS heap after designer cycles must stabilise',
      ).toBeLessThan(16 * 1024 * 1024);
    }
  });

  test(`TASK 129.2 long session one workbook (${side})`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 800 },
    });
    report[side] ??= { side };
    report[side]!.session = await runLongSession(context, side);
    await context.close();
    saveReport();
    const { steps } = report[side]!.session!;
    const notes = report[side]!.session!.notes as Record<string, unknown>;
    if (side === 'ours') {
      // the undo stack holds every editCell record on BOTH sides (official default
      // maxSize is 2147483647, probed 2026-11-28), so the heap legitimately plateaus
      // at "model + history" size; the stability requirement is that the LAST stages
      // (xlsx opens, copy/paste, filter/sort) add no unbounded growth: the final
      // window must stay within 24 MB of the window right after the history settled.
      const historySettled = steps[2]; // after edits + undo/redo
      expect(
        delta(historySettled, steps[steps.length - 1], 'JSHeapUsedSize'),
        'late-session heap must stabilise',
      ).toBeLessThan(24 * 1024 * 1024);
      expect(Number(notes.undoStackAfterEdits)).toBeGreaterThan(0);
    }
  });

  test(`TASK 129.3 hidden tab idle cost (${side})`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 800 },
    });
    report[side] ??= { side };
    report[side]!.hidden = await runHiddenTab(context, side);
    await context.close();
    saveReport();
    const notes = (report[side]!.hidden as any).notes ?? {};
    if (side === 'ours') {
      // The product must not run any self-rescheduling rAF loop: while idle the
      // callback count stays at (essentially) zero and the CPU is spent nowhere.
      expect(
        notes.rafVisibleIdle,
        'no rAF repaint loop while visible+idle',
      ).toBeLessThanOrEqual(2);
      expect(
        notes.taskDurationMs2s,
        'idle CPU cost must be negligible (2 s window)',
      ).toBeLessThan(80);
      if (notes.visibilityState === 'hidden') {
        expect(notes.rafWhileHidden, 'no rAF repaint loop while hidden').toBe(
          0,
        );
        expect(
          notes.taskDurationMs3s,
          'CPU while hidden must be negligible',
        ).toBeLessThan(150);
      }
    }
  });
}

test.afterAll(() => {
  writeFileSync(
    path.join(REPORT_DIR, 'report.json'),
    JSON.stringify(report, null, 2),
  );
});
