/* eslint-disable @typescript-eslint/no-explicit-any */
/* TASK 123 — Windows laptops at 125 % / 150 % display scaling (Playwright deviceScaleFactor
 * 1.25 and 1.5, `?platform=win`). Grid lines, header borders, the frozen-pane line, user cell
 * borders of every style, the selection frame + fill handle, cell text (baseline, overflow,
 * wrap, rotation), the sheet-tab strip and header/cell hit-testing must match the trial at the
 * DEVICE-pixel level: same line count, position and width; ours never blurrier than the trial.
 * Measurement reads canvas bitmaps back (getImageData), not screenshots — Playwright
 * screenshots resample canvas content at fractional dpr (see TASK 112). */
import { expect, test, type Page } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { PNG } from 'pngjs';
import { boot } from './helpers';

const DPRS = [1.25, 1.5];

async function sheetPage(
  browser: import('@playwright/test').Browser,
  side: 'official' | 'ours',
  dpr: number,
): Promise<Page> {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: dpr,
  });
  await boot(page, side, '&platform=win');
  // Steady-state typography: the trial wraps with the fallback face until the Calibri web font
  // arrives (~0.5 s here), which moves wrap points by a whole word (`.probe/t123` font-timing
  // bisect). Both sides must be measured with fonts settled.
  await page.evaluate(() =>
    Promise.race([
      document.fonts.ready,
      new Promise((r) => setTimeout(r, 5000)),
    ]),
  );
  await page.waitForTimeout(150);
  return page;
}

/** Wait until the biggest canvas (the sheet) has a stable geometry, twice 120 ms apart.
 *  NB: sort PLAIN numbers, not DOMRect objects — on the trial page a comparator reading
 *  `.width`/`.height` off DOMRect instances empirically mis-sorts (TASK 123 probe). */
async function canvasClip(page: Page) {
  await page.bringToFront();
  const pick = async () =>
    page.evaluate(() => {
      const list = [...document.querySelectorAll('canvas')]
        .map((n) => {
          const r = n.getBoundingClientRect();
          return {
            x: r.x,
            y: r.y,
            width: r.width,
            height: r.height,
            area: r.width * r.height,
          };
        })
        .sort((a, b) => b.area - a.area);
      const c = list[0];
      return c && c.width > 800 && c.height > 300
        ? {
            x: Math.round(c.x),
            y: Math.round(c.y),
            width: Math.round(c.width) - 1,
            height: Math.round(c.height) - 1,
          }
        : null;
    });
  for (let i = 0; i < 40; i++) {
    const first = await pick();
    await page.waitForTimeout(120);
    const second = await pick();
    if (first && second && JSON.stringify(first) === JSON.stringify(second))
      return second;
  }
  throw new Error('no stable sheet canvas on ' + page.url());
}

/** Read the sheet's main canvas (biggest) at device resolution over a CSS window anchored at
 *  that canvas's top-left (TASK 123 refinement of the TASK 112 composite: a manual multi-canvas
 *  composite is not pixel-exact — the trial's canvas stack needs its real z-order and its
 *  canvas rects have fractional positions at 1.25/1.5, which shifted text lines by whole
 *  pixels. Both engines paint grid + text + user borders + selection frame on the main canvas;
 *  only OUR selection FILL lives on the overlay — the tests below measure lines/text, not tint.) */
async function shootContent(
  page: Page,
  win: { x: number; y: number; width: number; height: number },
  withOverlay = false,
) {
  await canvasClip(page);
  // TASK 123: the trial repaints its canvas through rAF and its queue drains only while the
  // page is foreground; after bringToFront give it real time, or a wrapped text block comes
  // back with its last line missing (`.probe/t123` scratch6 timeline probe).
  await page.waitForTimeout(350);
  await page.evaluate(
    () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  );
  const data = await page.evaluate(
    ({ win, withOverlay }) => {
      const dpr = window.devicePixelRatio;
      const main = [...document.querySelectorAll('canvas')]
        .map((n) => {
          const r = n.getBoundingClientRect();
          return { n, r, area: r.width * r.height };
        })
        .sort((a, b) => b.area - a.area)[0];
      const sx = main.n.width / Math.round(main.r.width * dpr),
        sy = main.n.height / Math.round(main.r.height * dpr);
      const box = {
        x: Math.round(win.x * dpr * sx),
        y: Math.round(win.y * dpr * sy),
        w: Math.round(win.width * dpr * sx),
        h: Math.round(win.height * dpr * sy),
      };
      const out = new Uint8ClampedArray(box.w * box.h * 4);
      for (let i = 0; i < out.length; i += 4) {
        out[i] = 255;
        out[i + 1] = 255;
        out[i + 2] = 255;
        out[i + 3] = 255;
      }
      // base = main canvas, then (for the selection test) only overlays STRICTLY co-located with
      // main (ours paints the selection on such an overlay; the trial's extra sub-canvases are
      // inset inside main and would resample-blur if painted over it).
      const stack = [
        main.n,
        ...(withOverlay
          ? [...document.querySelectorAll('canvas')].filter((n) => {
              if (n === main.n) return false;
              const r = n.getBoundingClientRect();
              return (
                Math.abs(r.x - main.r.x) <= 2 &&
                Math.abs(r.y - main.r.y) <= 2 &&
                Math.abs(r.width - main.r.width) <= 2 &&
                Math.abs(r.height - main.r.height) <= 2
              );
            })
          : []),
      ];
      for (const n of stack) {
        const r = n.getBoundingClientRect();
        const ctx = n.getContext('2d');
        if (
          Math.abs(n.width / (r.width * dpr) - 1) > 0.02 ||
          Math.abs(n.height / (r.height * dpr) - 1) > 0.02
        )
          continue; // not a device-1:1 layer
        // Destination of this canvas's backing pixel (0,0) inside the box, in device pixels.
        const destX = Math.round((r.x - main.r.x - win.x) * dpr);
        const destY = Math.round((r.y - main.r.y - win.y) * dpr);
        const x0 = Math.max(0, destX),
          x1 = Math.min(box.w, destX + n.width);
        const y0 = Math.max(0, destY),
          y1 = Math.min(box.h, destY + n.height);
        if (x1 <= x0 || y1 <= y0) continue;
        const img = ctx!.getImageData(x0 - destX, y0 - destY, x1 - x0, y1 - y0);
        for (let j = 0; j < img.height; j++) {
          for (let i2 = 0; i2 < img.width; i2++) {
            const s = (j * img.width + i2) * 4;
            const a = img.data[s + 3] / 255;
            if (a === 0) continue;
            const o = ((y0 + j) * box.w + (x0 + i2)) * 4;
            for (let k = 0; k < 3; k++)
              out[o + k] = Math.round(
                out[o + k] * (1 - a) + img.data[s + k] * a,
              );
          }
        }
      }
      return { w: box.w, h: box.h, bytes: Array.from(out) };
    },
    { win, withOverlay },
  );
  const png = new PNG({ width: data.w, height: data.h });
  Buffer.from(data.bytes).copy(png.data);
  return png;
}

/** Locate lines in a device-pixel image ('h' = horizontal lines, constant y). Returns for every
 *  cluster (consecutive rows, merged with gap ≤ 1 device px): device centre, width, and peak
 *  ink depth (255 − darkest pixel on the cluster, averaged along the line) — a blurred
 *  2.5-px line is at least 1 px wider and shallower than the crisp trial line. */
function lines(
  png: PNG,
  axis: 'v' | 'h',
  pred: (r: number, g: number, b: number) => boolean,
  frac = 0.6,
) {
  const along = axis === 'v' ? png.width : png.height;
  const across = axis === 'v' ? png.height : png.width;
  const at = (i: number, j: number) => {
    const o = ((axis === 'v' ? j : i) * png.width + (axis === 'v' ? i : j)) * 4;
    return pred(png.data[o], png.data[o + 1], png.data[o + 2]);
  };
  const lum = (i: number, j: number) => {
    const o = ((axis === 'v' ? j : i) * png.width + (axis === 'v' ? i : j)) * 4;
    return (png.data[o] + png.data[o + 1] + png.data[o + 2]) / 3;
  };
  const clusters: {
    from: number;
    to: number;
    centre: number;
    width: number;
    depth: number;
  }[] = [];
  for (let i = 0; i < along; i++) {
    let c = 0;
    for (let j = 0; j < across; j++) if (at(i, j)) c++;
    if (c <= across * frac) continue;
    const last = clusters[clusters.length - 1];
    if (last && i - last.to <= 1) last.to = i;
    else clusters.push({ from: i, to: i, centre: 0, width: 0, depth: 0 });
  }
  for (const cl of clusters) {
    cl.width = cl.to - cl.from + 1;
    cl.centre = (cl.from + cl.to + 1) / 2;
    let depth = 0;
    for (let j = 0; j < across; j += 3) {
      let best = 255;
      for (let i = cl.from; i <= cl.to; i++) best = Math.min(best, lum(i, j));
      depth += 255 - best;
    }
    cl.depth = +(depth / Math.ceil(across / 3)).toFixed(1);
  }
  return clusters;
}

/** Bounding box of dark neutral (text) pixels — pins text position / clipping. */
function textBounds(png: PNG) {
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1,
    y1 = -1,
    n = 0;
  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      const o = (y * png.width + x) * 4,
        r = png.data[o],
        g = png.data[o + 1],
        b = png.data[o + 2];
      if (r < 180 && Math.abs(r - g) < 30 && Math.abs(g - b) < 30) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        n++;
      }
    }
  }
  return n ? { x0, y0, x1, y1, n } : null;
}

function log(...args: unknown[]) {
  console.log('[t123]', ...args);
}
async function dump(name: string, png: PNG) {
  if (!process.env.T123_SHOTS) return;
  const dir = new URL('../../../.probe/t123/', import.meta.url).pathname;
  await writeFile(`${dir}${name}.png`, PNG.sync.write(png));
}

async function cellRect(page: Page, row: number, col: number) {
  return page.evaluate(
    ({ row, col }) => {
      const s = (window as any).__designerCompare.spread.getActiveSheet();
      // 2-arg form: the trial returns null for the sheetArea-qualified overloads once the sheet
      // has frozen panes (`.probe` scratch5), while both engines agree on the 2-arg result.
      const r = (s as any).getCellRect(row, col);
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    },
    { row, col },
  );
}

const darkLine = (r: number, g: number, b: number) =>
  (r + g + b) / 3 < 178 && Math.abs(r - g) < 26 && Math.abs(g - b) < 26;
const green = (r: number, g: number, b: number) =>
  g > 70 && g - r > 25 && g - b > 25;

test.describe('TASK 123 Windows laptops dpr 1.25/1.5', () => {
  test.setTimeout(360_000);

  for (const dpr of DPRS) {
    test(`cell borders thin/medium/thick/dashed/double: same device positions and widths (dpr ${dpr})`, async ({
      browser,
    }) => {
      const official = await sheetPage(browser, 'official', dpr);
      const ours = await sheetPage(browser, 'ours', dpr);
      try {
        for (const page of [official, ours]) {
          await page.evaluate(() => {
            const GC = (window as any).GC;
            const s = (window as any).__designerCompare.spread.getActiveSheet();
            const LS = GC.Spread.Sheets.LineStyle;
            const styles = [LS.thin, LS.medium, LS.thick, LS.dashed, LS.double];
            for (let c = 0; c < styles.length; c++) {
              for (const edge of ['borderTop', 'borderBottom'] as const) {
                const st = s.getStyle(5, 1 + c) || new GC.Spread.Sheets.Style();
                st[edge] = new GC.Spread.Sheets.LineBorder(
                  '#000000',
                  styles[c],
                );
                s.setStyle(5, 1 + c, st);
              }
            }
            s.setActiveCell(0, 0);
            s.setSelection(0, 0, 1, 1);
          });
          await page.waitForTimeout(250);
        }
        for (const [name, col] of [
          ['thin', 1],
          ['medium', 2],
          ['thick', 3],
          ['dashed', 4],
          ['double', 5],
        ] as const) {
          const rect = await cellRect(official, 5, col);
          // Tall strip around row 5: both engines must show the borderTop clusters, then the
          // borderBottom clusters (centres compared relative to the reported cell edge).
          const win = {
            x: rect.x + 2,
            y: rect.y - 8,
            width: rect.width - 4,
            height: rect.height + 16,
          };
          const a = await shootContent(official, win),
            b = await shootContent(ours, win);
          await dump(`border-${name}-off-${dpr}`, a);
          await dump(`border-${name}-our-${dpr}`, b);
          const topEdge = 8 * dpr,
            bottomEdge = (8 + rect.height) * dpr; // window-relative device positions of the cell edges (as each side reports them)
          const la = lines(a, 'h', darkLine, 0.5),
            lb = lines(b, 'h', darkLine, 0.5);
          log(
            `dpr ${dpr} border ${name}: off ${JSON.stringify(la)} our ${JSON.stringify(lb)}`,
          );
          if (name === 'dashed') {
            // Dash phase along a dashed run cannot be a line-count gate (any half-px phase shift
            // splits/merges a 3.75-px run); compare the run WIDTHS of the dark vertical strokes
            // inside the border (same engine) and the overall ink instead.
            const va = lines(a, 'v', darkLine, 0.5),
              vb = lines(b, 'v', darkLine, 0.5);
            log(
              `dpr ${dpr} border dashed runs: off ${JSON.stringify(va.map((c) => [c.centre, c.width]))} our ${JSON.stringify(vb.map((c) => [c.centre, c.width]))}`,
            );
            expect(vb.length, `dashed run count at dpr ${dpr}`).toBe(va.length);
            for (let i = 0; i < va.length; i++) {
              expect(
                Math.abs(va[i].centre - vb[i].centre),
                `dashed run ${i} centre at dpr ${dpr}`,
              ).toBeLessThanOrEqual(1.5);
              expect(
                vb[i].width,
                `dashed run ${i} width at dpr ${dpr}`,
              ).toBeLessThanOrEqual(va[i].width + 1);
            }
          } else {
            expect(lb.length, `${name}: cluster count at dpr ${dpr}`).toBe(
              la.length,
            );
            for (let i = 0; i < la.length; i++) {
              const nearTop = la[i].centre < topEdge + 10 ? 1 : 0; // anchor per edge: engines' cell edges may differ by <1 CSS px
              const anchorA = nearTop ? topEdge : bottomEdge,
                anchorB = nearTop ? topEdge : bottomEdge;
              expect(
                Math.abs(la[i].centre - anchorA - (lb[i].centre - anchorB)),
                `${name} line ${i} centre at dpr ${dpr}`,
              ).toBeLessThanOrEqual(1.5);
              expect(
                lb[i].width,
                `${name} line ${i} width at dpr ${dpr}`,
              ).toBeLessThanOrEqual(la[i].width + 1);
              expect(
                lb[i].depth,
                `${name} line ${i} depth at dpr ${dpr}`,
              ).toBeGreaterThanOrEqual(la[i].depth - 6);
            }
          }
        }
      } finally {
        await official.close();
        await ours.close();
      }
    });

    test(`header border, frozen-pane line and selection frame + handle: same device geometry (dpr ${dpr})`, async ({
      browser,
    }) => {
      const official = await sheetPage(browser, 'official', dpr);
      const ours = await sheetPage(browser, 'ours', dpr);
      try {
        for (const page of [official, ours]) {
          await page.evaluate(() => {
            const s = (window as any).__designerCompare.spread.getActiveSheet();
            s.frozenRowCount(3);
            s.frozenColumnCount(2);
            s.setSelection(4, 3, 2, 2); // D5:E6
            s.setActiveCell(4, 3);
          });
          await page.waitForTimeout(250);
        }
        const band = (png: PNG, axis: 'v' | 'h', from: number, to: number) =>
          lines(png, axis, darkLine, 0.7).filter(
            (c) => c.centre >= from && c.centre < to,
          );
        const cmp = (
          label: string,
          A: ReturnType<typeof lines>,
          B: ReturnType<typeof lines>,
        ) => {
          log(
            `dpr ${dpr} ${label}: off ${JSON.stringify(A.map((c) => [c.centre, c.width, c.depth]))} our ${JSON.stringify(B.map((c) => [c.centre, c.width, c.depth]))}`,
          );
          expect(B.length, `${label}: line count at dpr ${dpr}`).toBe(A.length);
          for (let i = 0; i < A.length; i++) {
            expect(
              Math.abs(A[i].centre - B[i].centre),
              `${label} line ${i} centre at dpr ${dpr}`,
            ).toBeLessThanOrEqual(1.25);
            expect(
              B[i].width,
              `${label} line ${i} width at dpr ${dpr}`,
            ).toBeLessThanOrEqual(A[i].width + 1);
            expect(
              B[i].depth,
              `${label} line ${i} depth at dpr ${dpr}`,
            ).toBeGreaterThanOrEqual(A[i].depth - 6);
          }
        };
        // Horizontal scan strip in a plain column (col 6): column-header bottom border + frozen row line.
        const rect = await cellRect(official, 0, 6);
        const winH = {
          x: rect.x,
          y: 0,
          width: Math.min(rect.width, 80),
          height: 240,
        };
        const ha = await shootContent(official, winH),
          hb = await shootContent(ours, winH);
        await dump(`hbands-off-${dpr}`, ha);
        await dump(`hbands-our-${dpr}`, hb);
        cmp('header h band', band(ha, 'h', 0, 42), band(hb, 'h', 0, 42));
        cmp('frozen h', band(ha, 'h', 43, 200), band(hb, 'h', 43, 200));
        // Vertical scan strip below everything: row-header right border + frozen column line.
        const winV = { x: 0, y: 300, width: 240, height: 60 };
        const va = await shootContent(official, winV),
          vb = await shootContent(ours, winV);
        await dump(`vbands-off-${dpr}`, va);
        await dump(`vbands-our-${dpr}`, vb);
        cmp('header v band', band(va, 'v', 0, 90), band(vb, 'v', 0, 90));
        cmp('frozen v', band(va, 'v', 91, 360), band(vb, 'v', 91, 360));
        // Selection frame around D5:E6 + fill handle at its bottom-right corner.
        const sel = await cellRect(official, 4, 3);
        const selEnd = await official.evaluate(() => {
          const s = (window as any).__designerCompare.spread.getActiveSheet();
          const a = (s as any).getCellRect(5, 4);
          return { x: a.x + a.width, y: a.y + a.height };
        });
        const selWin = {
          x: sel.x - 8,
          y: sel.y - 8,
          width: selEnd.x - sel.x + 12,
          height: selEnd.y - sel.y + 12,
        };
        const sa = await shootContent(official, selWin, true),
          sb = await shootContent(ours, selWin, true);
        await dump(`sel-off-${dpr}`, sa);
        await dump(`sel-our-${dpr}`, sb);
        cmp(
          'sel frame v',
          lines(sa, 'v', green, 0.25),
          lines(sb, 'v', green, 0.25),
        );
        cmp(
          'sel frame h',
          lines(sa, 'h', green, 0.25),
          lines(sb, 'h', green, 0.25),
        );
        // Handle: derive the frame's bottom-right corner FROM THE PIXELS (the designer may
        // normalize setSelection to the active cell on both engines, so the model rect is not
        // trustworthy). In the box around the corner, the longest vertical GREEN run separates
        // the solid ~6 CSS px handle from the thin frame bands.
        const handle = (png: PNG) => {
          const v = lines(png, 'v', green, 0.25),
            h = lines(png, 'h', green, 0.25);
          if (!v.length || !h.length) return { bestRun: 0, inks: 0 };
          const cx = v[v.length - 1].to,
            cy = h[h.length - 1].to;
          const bx = Math.round(9 * dpr),
            ax = Math.round(3 * dpr);
          let best = 0,
            inks = 0;
          for (
            let x = Math.max(0, cx - bx);
            x < Math.min(png.width, cx + ax);
            x++
          ) {
            let run = 0;
            for (
              let y = Math.max(0, cy - bx);
              y < Math.min(png.height, cy + ax);
              y++
            ) {
              const o = (y * png.width + x) * 4;
              if (green(png.data[o], png.data[o + 1], png.data[o + 2])) {
                run++;
                inks++;
                if (run > best) best = run;
              } else run = 0;
            }
          }
          return { bestRun: best, inks, cx, cy };
        };
        const hA = handle(sa),
          hB = handle(sb);
        log(
          `dpr ${dpr} handle: off ${JSON.stringify(hA)} our ${JSON.stringify(hB)}`,
        );
        expect(hA.inks, 'official handle ink found').toBeGreaterThan(4);
        expect(
          hB.bestRun,
          `fill handle run at dpr ${dpr}`,
        ).toBeGreaterThanOrEqual(Math.floor(hA.bestRun * 0.8));
        expect(
          hB.bestRun,
          `fill handle run not fatter at dpr ${dpr}`,
        ).toBeLessThanOrEqual(Math.ceil(hA.bestRun * 1.25));
      } finally {
        await official.close();
        await ours.close();
      }
    });

    test(`cell text: baseline, overflow, wrap and rotation match (dpr ${dpr})`, async ({
      browser,
    }) => {
      // Captured strictly one page at a time: the trial lazily lays out wrapped text and DROPS
      // a wrapped line again while backgrounded (`.probe/t123` scratch6 timeline probe), which
      // would compare a stale frame against ours. The contract + this prep script are
      // deterministic, so per-page captures are comparable.
      const grab = async (side: 'official' | 'ours') => {
        const page = await sheetPage(browser, side, dpr);
        try {
          await page.evaluate(() => {
            const GC = (window as any).GC;
            const s = (window as any).__designerCompare.spread.getActiveSheet();
            s.setRowHeight(2, 50);
            s.setRowHeight(3, 40);
            s.setValue(0, 0, 'Plain text 2468');
            s.setValue(1, 0, 'Overflow into empty neighbours');
            s.setValue(
              2,
              0,
              'Wrapped long sentence that needs two lines at this width',
            );
            const st = s.getStyle(2, 0) || new GC.Spread.Sheets.Style();
            st.wordWrap = true;
            s.setStyle(2, 0, st);
            s.setValue(6, 0, 'Rotated');
            const rt = s.getStyle(6, 0) || new GC.Spread.Sheets.Style();
            rt.textRotation = 90;
            s.setStyle(6, 0, rt);
            s.setActiveCell(0, 6);
            s.setSelection(0, 6, 1, 1);
          });
          await page.waitForTimeout(1200); // let the trial finish lazy text layout in the foreground
          const shots: Record<string, PNG> = {};
          const cases: [string, number][] = [
            ['plain', 0],
            ['overflow', 1],
            ['wrapped', 2],
            ['rotated', 6],
          ];
          for (const [name, row] of cases) {
            const rect = await cellRect(page, row, 0);
            const span = name === 'overflow' ? 260 : rect.width; // overflow window reaches into empty neighbours
            shots[name] = await shootContent(page, {
              x: rect.x + 1,
              y: rect.y + 1,
              width: Math.max(30, span - 3),
              height: rect.height - 2,
            });
            await dump(`text-${name}-${side}-${dpr}`, shots[name]);
          }
          const hrect = await cellRect(page, 0, 3);
          shots.header = await shootContent(page, {
            x: hrect.x + 1,
            y: 2,
            width: hrect.width - 2,
            height: 20,
          });
          await dump(`text-header-${side}-${dpr}`, shots.header);
          return shots;
        } finally {
          await page.close();
        }
      };
      const A = await grab('official');
      const B = await grab('ours');
      const names = ['plain', 'overflow', 'wrapped', 'rotated', 'header'];
      for (const name of names) {
        const ta = textBounds(A[name]),
          tb = textBounds(B[name]);
        log(
          `dpr ${dpr} text ${name}: off ${JSON.stringify(ta)} our ${JSON.stringify(tb)}`,
        );
        expect(
          ta && tb,
          `text found on both sides (${name} @ ${dpr})`,
        ).toBeTruthy();
        if (ta && tb) {
          const tol = name === 'rotated' ? 3 : 2; // rotated glyph boxes differ by the engine's rotation anchor, still <= 3 device px
          expect(
            Math.abs(ta.x0 - tb.x0),
            `${name} left at dpr ${dpr}`,
          ).toBeLessThanOrEqual(tol);
          expect(
            Math.abs(ta.y0 - tb.y0),
            `${name} top at dpr ${dpr}`,
          ).toBeLessThanOrEqual(tol);
          expect(
            Math.abs(ta.y1 - tb.y1),
            `${name} baseline at dpr ${dpr}`,
          ).toBeLessThanOrEqual(tol);
          expect(
            Math.abs(ta.x1 - tb.x1),
            `${name} right (clip/ellipsis) at dpr ${dpr}`,
          ).toBeLessThanOrEqual(tol + 1);
        }
      }
    });

    test(`hit-test boundaries and row/column resize drags land on the same target (dpr ${dpr})`, async ({
      browser,
    }) => {
      const official = await sheetPage(browser, 'official', dpr);
      const ours = await sheetPage(browser, 'ours', dpr);
      try {
        const state: Record<
          string,
          {
            box: { x: number; y: number };
            headerY: number;
            colBounds: { a: number; b: number; x: number }[];
            rowBandX: number;
            rowBounds: { a: number; b: number; y: number }[];
          }
        > = {};
        for (const [page, tag] of [
          [official, 'off'],
          [ours, 'our'],
        ] as const) {
          await page.evaluate(() => {
            const s = (window as any).__designerCompare.spread.getActiveSheet();
            for (let c = 2; c <= 6; c++) s.setColumnWidth(c, 60 + c * 13); // staggered widths: no two boundaries coincide
            for (let r = 2; r <= 6; r++) s.setRowHeight(r, 24 + r * 7);
            s.setActiveCell(0, 9);
            s.setSelection(0, 9, 1, 1);
          });
          await page.waitForTimeout(250);
          // hitTest coordinates match the biggest canvas's top-left on BOTH engines
          // (the trial has no `spread.el`; measured TASK 123 grab-zone probe).
          const box = await page.evaluate(() => {
            const c = [...document.querySelectorAll('canvas')]
              .map((n) => {
                const r = n.getBoundingClientRect();
                return { x: r.x, y: r.y, area: r.width * r.height };
              })
              .sort((a, b) => b.area - a.area)[0];
            return { x: c.x, y: c.y };
          });
          // Column-header band y: first y where a hit at x=48 reports a column header. (x=40 is
          // the corner|column boundary pixel, where the trial answers hitTestType=1 with col=null.)
          const headerY = await page.evaluate(
            ({ x }) => {
              const spread = (window as any).__designerCompare.spread;
              for (let y = 4; y < 40; y++) {
                const h = spread.hitTest(x, y);
                const w = h && h.worksheetHitInfo;
                if (w && w.hitTestType === 1 && w.col >= 0) return y;
              }
              return -1;
            },
            { x: 48 },
          );
          expect(
            headerY,
            `${tag}: found column-header band at dpr ${dpr}`,
          ).toBeGreaterThan(0);
          // Row-header band x: an x where a hit at y=300 reports a row header.
          const rowBandX = await page.evaluate(
            ({ y }) => {
              const spread = (window as any).__designerCompare.spread;
              for (let x = 4; x < 60; x++) {
                const h = spread.hitTest(x, y);
                const w = h && h.worksheetHitInfo;
                if (w && w.hitTestType === 2 && w.row >= 0) return x;
              }
              return -1;
            },
            { y: 300 },
          );
          expect(
            rowBandX,
            `${tag}: found row-header band at dpr ${dpr}`,
          ).toBeGreaterThan(0);
          const colBounds = await page.evaluate(
            ({ y }) => {
              const spread = (window as any).__designerCompare.spread;
              const found: { a: number; b: number; x: number }[] = [];
              let prev = -2;
              for (let x = 2; x < 620; x++) {
                const h = spread.hitTest(x, y);
                const raw =
                  h && h.worksheetHitInfo ? h.worksheetHitInfo.col : null;
                const c = raw == null ? prev : raw; // the boundary pixel reports null — keep the previous column
                if (prev >= 0 && c !== prev && c === prev + 1)
                  found.push({ a: prev, b: c, x });
                prev = c;
              }
              return found.filter((f) => f.a >= 2 && f.b <= 7);
            },
            { y: headerY },
          );
          const rowBounds = await page.evaluate(
            ({ x }) => {
              const spread = (window as any).__designerCompare.spread;
              const found: { a: number; b: number; y: number }[] = [];
              let prev = -2;
              for (let y = 45; y < 560; y++) {
                const h = spread.hitTest(x, y);
                const raw =
                  h && h.worksheetHitInfo ? h.worksheetHitInfo.row : null;
                const r = raw == null ? prev : raw; // boundary pixel reports null
                if (prev >= 0 && r !== prev && r === prev + 1)
                  found.push({ a: prev, b: r, y });
                prev = r;
              }
              return found.filter((f) => f.a >= 2 && f.b <= 7);
            },
            { x: rowBandX },
          );
          state[tag] = { box, headerY, colBounds, rowBandX, rowBounds };
          log(
            `dpr ${dpr} ${tag}: headerY=${headerY} rowBandX=${rowBandX} colBounds=${JSON.stringify(colBounds)} rowBounds=${JSON.stringify(rowBounds)}`,
          );
        }
        // 1) the hit-test sequence and boundary x/y agree within 2 CSS px.
        expect(
          state.our.colBounds.map((f) => `${f.a}>${f.b}`),
          `column boundary sequence at dpr ${dpr}`,
        ).toEqual(state.off.colBounds.map((f) => `${f.a}>${f.b}`));
        for (let i = 0; i < state.off.colBounds.length; i++)
          expect(
            Math.abs(state.off.colBounds[i].x - state.our.colBounds[i].x),
            `col boundary ${i} x at dpr ${dpr}`,
          ).toBeLessThanOrEqual(2);
        expect(
          state.our.rowBounds.map((f) => `${f.a}>${f.b}`),
          `row boundary sequence at dpr ${dpr}`,
        ).toEqual(state.off.rowBounds.map((f) => `${f.a}>${f.b}`));
        for (let i = 0; i < state.off.rowBounds.length; i++)
          expect(
            Math.abs(state.off.rowBounds[i].y - state.our.rowBounds[i].y),
            `row boundary ${i} y at dpr ${dpr}`,
          ).toBeLessThanOrEqual(2);
        // 2) column resize: drag ON the 3|4 boundary and at ±4 px, each side at its own boundary.
        const resizeCol = async (
          page: Page,
          st: typeof state.off,
          x: number,
        ) => {
          await page.evaluate(() => {
            const s = (window as any).__designerCompare.spread.getActiveSheet();
            for (let c = 2; c <= 6; c++) s.setColumnWidth(c, 60 + c * 13);
          });
          await page.mouse.move(st.box.x + x, st.box.y + st.headerY);
          await page.mouse.down();
          await page.mouse.move(st.box.x + x + 25, st.box.y + st.headerY, {
            steps: 5,
          });
          await page.mouse.move(st.box.x + x + 50, st.box.y + st.headerY, {
            steps: 5,
          });
          await page.mouse.up();
          await page.waitForTimeout(150);
          return page.evaluate(() => {
            const s = (window as any).__designerCompare.spread.getActiveSheet();
            return [2, 3, 4, 5, 6].map((c) => s.getColumnWidth(c));
          });
        };
        const ob = state.off.colBounds.find((f) => f.a === 3 && f.b === 4),
          ub = state.our.colBounds.find((f) => f.a === 3 && f.b === 4);
        expect(ob, 'official 3|4 column boundary').toBeTruthy();
        expect(ub, 'our 3|4 column boundary').toBeTruthy();
        for (const [label, dx] of [
          ['on', 0],
          ['left', -4],
          ['right', 4],
        ] as const) {
          const oW = await resizeCol(official, state.off, ob!.x + dx);
          const uW = await resizeCol(ours, state.our, ub!.x + dx);
          log(
            `dpr ${dpr} col-resize ${label}: off ${JSON.stringify(oW)} our ${JSON.stringify(uW)}`,
          );
          expect(
            uW,
            `column widths after ${label} resize at dpr ${dpr}`,
          ).toEqual(oW);
        }
        // 3) row resize: drag ON the 3|4 row boundary and ±4 px.
        const resizeRow = async (
          page: Page,
          st: typeof state.off,
          y: number,
        ) => {
          await page.evaluate(() => {
            const s = (window as any).__designerCompare.spread.getActiveSheet();
            for (let r = 2; r <= 6; r++) s.setRowHeight(r, 24 + r * 7);
          });
          await page.mouse.move(st.box.x + st.rowBandX, st.box.y + y);
          await page.mouse.down();
          await page.mouse.move(st.box.x + st.rowBandX, st.box.y + y + 20, {
            steps: 5,
          });
          await page.mouse.move(st.box.x + st.rowBandX, st.box.y + y + 40, {
            steps: 5,
          });
          await page.mouse.up();
          await page.waitForTimeout(150);
          return page.evaluate(() => {
            const s = (window as any).__designerCompare.spread.getActiveSheet();
            return [2, 3, 4, 5, 6].map((r) => s.getRowHeight(r));
          });
        };
        const orb = state.off.rowBounds.find((f) => f.a === 3 && f.b === 4),
          urb = state.our.rowBounds.find((f) => f.a === 3 && f.b === 4);
        expect(orb, 'official 3|4 row boundary').toBeTruthy();
        expect(urb, 'our 3|4 row boundary').toBeTruthy();
        for (const [label, dy] of [
          ['on', 0],
          ['above', -4],
          ['below', 4],
        ] as const) {
          const oH = await resizeRow(official, state.off, orb!.y + dy);
          const uH = await resizeRow(ours, state.our, urb!.y + dy);
          log(
            `dpr ${dpr} row-resize ${label}: off ${JSON.stringify(oH)} our ${JSON.stringify(uH)}`,
          );
          expect(uH, `row heights after ${label} resize at dpr ${dpr}`).toEqual(
            oH,
          );
        }
      } finally {
        await official.close();
        await ours.close();
      }
    });

    test(`designer chrome: no scaled bitmap icons; device-resolved canvases (dpr ${dpr})`, async ({
      browser,
    }) => {
      const official = await sheetPage(browser, 'official', dpr);
      const ours = await sheetPage(browser, 'ours', dpr);
      try {
        const offendersOf = (page: Page) =>
          page.evaluate(() => {
            const dpr = window.devicePixelRatio;
            const bad: string[] = [];
            for (const img of document.querySelectorAll('img')) {
              const r = img.getBoundingClientRect();
              if (!img.naturalWidth || r.width < 4 || r.width > 96) continue;
              const dev = r.width * dpr;
              const ratio = img.naturalWidth / dev; // < 1 means the browser enlarges the bitmap
              if (ratio < 0.92 && ratio > 0.05)
                bad.push(
                  `img ${img.src.slice(-48)} nat=${img.naturalWidth} css=${r.width.toFixed(1)} dev=${dev.toFixed(1)}`,
                );
            }
            for (const c of document.querySelectorAll('canvas')) {
              const r = c.getBoundingClientRect();
              if (r.width < 4 || r.width > 700) continue; // sheet/tab canvases are checked by the pixel tests
              if (Math.abs(c.width / (r.width * dpr) - 1) > 0.06)
                bad.push(
                  `canvas ${c.className} backing=${c.width} css=${r.width.toFixed(1)}`,
                );
            }
            return bad;
          });
        const off = await offendersOf(official),
          our = await offendersOf(ours);
        log(
          `dpr ${dpr} offenders off=${JSON.stringify(off)} our=${JSON.stringify(our)}`,
        );
        expect(
          our,
          `no upscaled bitmaps / under-resolved canvases on ours at dpr ${dpr}`,
        ).toEqual([]);
      } finally {
        await official.close();
        await ours.close();
      }
    });
  }
});
