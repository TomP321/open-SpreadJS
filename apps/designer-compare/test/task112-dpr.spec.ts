/* eslint-disable @typescript-eslint/no-explicit-any */
/* TASK 112 — display scaling on Windows (deviceScaleFactor 1.25 / 1.5 / 1.75, the common
 * Windows display-scale presets 125% / 150% / 175%). Gridlines, borders, the selection
 * overlay, header text and cell text must be as crisp on our side as on the trial: same
 * device pixels, no 1px blur, no doubled lines. Zoom 75/100/150 % at every scale.
 * Both sides boot with `?platform=win` so the harness runs the Windows code path alike. */
import { expect, test, type Page } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { PNG } from 'pngjs';
import { boot, comparePngs } from './helpers';

const DPRS = [1.25, 1.5, 1.75];
const ZOOMS = [0.75, 1, 1.5];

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
  return page;
}

/** Put deterministic content with borders + a multi-cell selection into the contract sheet. */
async function prepareSheet(page: Page): Promise<void> {
  await page.evaluate(() => {
    const GC = (window as any).GC;
    const s = (window as any).__designerCompare.spread.getActiveSheet();
    const border = new GC.Spread.Sheets.LineBorder(
      '#4472c4',
      GC.Spread.Sheets.LineStyle.medium,
    );
    s.getRange(1, 1, 3, 3).setBorder(border, {
      inside: true,
      outside: true,
      insideHorizontal: true,
      insideVertical: true,
    });
    s.setSelection(2, 2, 2, 2); // selection range C3:D4
    s.setActiveCell(2, 2);
  });
  await page.waitForTimeout(200);
}

async function setZoom(page: Page, zoom: number): Promise<void> {
  await page.evaluate((zoom) => {
    (window as any).__designerCompare.spread.getActiveSheet().zoom(zoom);
  }, zoom);
  await page.waitForTimeout(250);
}

/** Clip of the sheet canvas (covers gridlines, headers, borders, selection, text). Both engines
 *  rebuild their canvas on zoom/resize, so require the same geometry twice (120 ms apart) before
 *  accepting a clip — a mid-rebuild frame must never be the measured one. Background pages
 *  throttle the rAF both engines need, so bring the page to front while measuring. */
async function canvasClip(page: Page) {
  await page.bringToFront();
  const pick = async () =>
    page.evaluate(() => {
      const c = [...document.querySelectorAll('canvas')]
        .map((n) => n.getBoundingClientRect())
        .sort((a, b) => b.width * b.height - a.width * a.height)[0];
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

/** Compare a fixed device-pixel window of both sheet canvases by reading the canvas bitmaps
 *  directly (getImageData). Playwright screenshots resample canvas content at fractional dpr
 *  (sub-pixel phase), which would measure the capture pipeline rather than what we paint.
 *  The window (cols G.., rows ~8.. at canvas x 560, y 184) is empty grid at every zoom tested. */
async function shootContent(
  page: Page,
  win: { x: number; y: number; width: number; height: number },
) {
  await canvasClip(page); // wait for a stable canvas first
  await page.evaluate(
    () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  );
  const data = await page.evaluate(
    ({ win }) => {
      const dpr = window.devicePixelRatio;
      const main = [...document.querySelectorAll('canvas')]
        .map((n) => ({ n, r: n.getBoundingClientRect() }))
        .sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height)[0];
      const box = {
        x: Math.round(win.x * dpr),
        y: Math.round(win.y * dpr),
        w: Math.round(win.width * dpr),
        h: Math.round(win.height * dpr),
      };
      // Composite the canvas stack (sheet, selection overlay, ...) the way the browser does —
      // the official paints its selection into the sheet canvas, ours into a second one.
      const out = new Uint8ClampedArray(box.w * box.h * 4);
      for (let i = 0; i < out.length; i += 4) {
        out[i] = 255;
        out[i + 1] = 255;
        out[i + 2] = 255;
        out[i + 3] = 255;
      }
      for (const { n, r } of [...document.querySelectorAll('canvas')].map(
        (n) => ({ n, r: n.getBoundingClientRect() }),
      )) {
        if (r.width < 2 || r.height < 2) continue;
        const ox = Math.round((r.x - main.r.x + win.x) * dpr),
          oy = Math.round((r.y - main.r.y + win.y) * dpr);
        const ctx = n.getContext('2d');
        const x0 = Math.max(0, -ox),
          y0 = Math.max(0, -oy);
        const w = Math.min(box.w - x0, n.width - x0),
          h = Math.min(box.h - y0, n.height - y0);
        const cw = Math.round(r.width * dpr),
          chh = Math.round(r.height * dpr);
        if (w <= 0 || h <= 0) continue;
        const img = ctx!.getImageData(
          Math.round(((ox + x0) * n.width) / cw),
          Math.round(((oy + y0) * n.height) / chh),
          Math.min(n.width, Math.round((w * n.width) / cw)),
          Math.min(n.height, Math.round((h * n.height) / chh)),
        );
        const sx = img.width / w,
          sy = img.height / h;
        for (let j = 0; j < h; j++) {
          for (let i2 = 0; i2 < w; i2++) {
            const s =
              (Math.min(img.height - 1, Math.floor(j * sy)) * img.width +
                Math.min(img.width - 1, Math.floor(i2 * sx))) *
              4;
            const a = img.data[s + 3] / 255;
            if (a === 0) continue;
            const o = ((j + y0) * box.w + (i2 + x0)) * 4;
            for (let k = 0; k < 3; k++)
              out[o + k] = Math.round(
                out[o + k] * (1 - a) + img.data[s + k] * a,
              );
          }
        }
      }
      return { w: box.w, h: box.h, bytes: Array.from(out) };
    },
    { win },
  );
  const png = new PNG({ width: data.w, height: data.h });
  Buffer.from(data.bytes).copy(png.data);
  return { png, mask: undefined as Uint8Array | undefined };
}

/** Grid-line crispness inside a device-pixel window: locate the vertical (axis 'v') or
 *  horizontal ('h') grid lines and measure, on every crossing scan line, how many device
 *  pixels the line spreads over (`spread`, 1-2 = crisp, 3+ = blurred/doubled) and how dark its
 *  darkest pixel is (`depth`, 255-bg). Low spread + high depth = crisp. */
function gridSoftness(
  png: PNG,
  axis: 'v' | 'h',
  win: { x0: number; y0: number; w: number; h: number },
) {
  const val = (a: number, b: number) =>
    png.data[((axis === 'v' ? b : a) * png.width + (axis === 'v' ? a : b)) * 4];
  const along = axis === 'v' ? win.w : win.h; // coordinate across the lines
  const across = axis === 'v' ? win.h : win.w; // coordinate along one line
  let bg = 0; // background = brightest value seen in the window (the paper)
  for (let j = 0; j < across; j += 7)
    for (let i = 0; i < along; i += 11) bg = Math.max(bg, val(i, j));
  const counts: number[] = [];
  for (let i = 0; i < along; i++) {
    let c = 0;
    for (let j = 0; j < across; j++) if (val(i, j) < bg - 3) c++;
    counts.push(c);
  }
  const clusters: number[][] = [];
  for (let i = 0; i < along; i++) {
    if (counts[i] > across * 0.6) {
      const last = clusters[clusters.length - 1];
      if (last && i - last[last.length - 1] <= 2) last.push(i);
      else clusters.push([i]);
    }
  }
  let spreadSum = 0,
    depthSum = 0,
    samples = 0;
  for (const cl of clusters) {
    for (let j = 0; j < across; j++) {
      if (val(1, j) < bg - 3 || val(2, j) < bg - 3) continue; // a crossing horizontal line would make the walk useless
      let min = 255,
        minI = cl[0];
      for (const i of cl) {
        const v = val(i, j);
        if (v < min) {
          min = v;
          minI = i;
        }
      }
      let spread = 1;
      for (let d = minI - 1; d >= 0 && val(d, j) < bg - 3; d--) spread++;
      for (let d = minI + 1; d < along && val(d, j) < bg - 3; d++) spread++;
      spreadSum += spread;
      depthSum += bg - min;
      samples++;
    }
  }
  return {
    bg,
    lines: clusters.length,
    widths: clusters.map((c) => c.length),
    spread: +(spreadSum / Math.max(1, samples)).toFixed(3),
    depth: +(depthSum / Math.max(1, samples)).toFixed(1),
    samples,
  };
}

/** Line crispness for coloured lines (selection border blue, selection green, border blue):
 *  clusters of device columns/rows where a majority of pixels satisfy isLine, then spread/depth
 *  relative to the surrounding paper along the same colour predicate. */
function colourLineQuality(
  png: PNG,
  axis: 'v' | 'h',
  win: { x0: number; y0: number; w: number; h: number },
  isLine: (r: number, g: number, b: number) => boolean,
) {
  const rgb = (a: number, b: number) => {
    const o = ((axis === 'v' ? b : a) * png.width + (axis === 'v' ? a : b)) * 4;
    return isLine(png.data[o], png.data[o + 1], png.data[o + 2]);
  };
  const along = axis === 'v' ? win.w : win.h;
  const across = axis === 'v' ? win.h : win.w;
  const clusters: number[][] = [];
  for (let i = 0; i < along; i++) {
    let c = 0;
    for (let j = 0; j < across; j++) if (rgb(i, j)) c++;
    if (c > Math.max(6, across * 0.08)) {
      const last = clusters[clusters.length - 1];
      if (last && i - last[last.length - 1] <= 1) last.push(i);
      else clusters.push([i]);
    }
  }
  return { lines: clusters.length, widths: clusters.map((c) => c.length) };
}

/** Bounding box of dark neutral (text) pixels in the image — pins cell/header text position.
 *  The first rows of a window cut at the header band edge may carry the band's separator line
 *  rather than glyphs, so skip the top 3 device rows (glyphs start lower everywhere measured). */
function textBounds(png: PNG) {
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1,
    y1 = -1,
    n = 0;
  for (let y = 1; y < png.height; y++) {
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

test.describe('TASK 112 Windows display scaling (dpr 1.25/1.5/1.75)', () => {
  test.setTimeout(240_000);
  for (const dpr of DPRS) {
    test(`grid lines are as crisp as the trial at every zoom (dpr ${dpr})`, async ({
      browser,
    }) => {
      const official = await sheetPage(browser, 'official', dpr);
      const ours = await sheetPage(browser, 'ours', dpr);
      try {
        await prepareSheet(official);
        await prepareSheet(ours);
        for (const zoom of ZOOMS) {
          await setZoom(official, zoom);
          await setZoom(ours, zoom);
          const win = { x: 560, y: 184, width: 400, height: 256 }; // empty grid area at every zoom here
          const a = await shootContent(official, win);
          const b = await shootContent(ours, win);
          const dev = (v: number) => Math.round(v * dpr);
          const devWin = {
            x0: dev(win.x),
            y0: dev(win.y),
            w: dev(win.width),
            h: dev(win.height),
          };
          const pixels = comparePngs(a.png, b.png, a.mask, b.mask);
          const pct = pixels.denom ? (pixels.masked / pixels.denom) * 100 : 0;
          const va = gridSoftness(a.png, 'v', devWin),
            vb = gridSoftness(b.png, 'v', devWin);
          const ha = gridSoftness(a.png, 'h', devWin),
            hb = gridSoftness(b.png, 'h', devWin);
          console.log(
            `dpr ${dpr} zoom ${zoom}: diff ${pct.toFixed(3)}% v-off ${JSON.stringify(va)} v-our ${JSON.stringify(vb)} h-off ${JSON.stringify(ha)} h-our ${JSON.stringify(hb)}`,
          );
          if (process.env.T112_SHOTS) {
            const dir = new URL('../../../.probe/t112/', import.meta.url)
              .pathname;
            await writeFile(
              `${dir}off-${dpr}-${zoom}.png`,
              PNG.sync.write(a.png),
            );
            await writeFile(
              `${dir}our-${dpr}-${zoom}.png`,
              PNG.sync.write(b.png),
            );
          }
          // Ours must be at least as crisp as the trial: no wider spread, no shallower lines.
          expect(
            vb.spread,
            `vertical line spread at dpr ${dpr} zoom ${zoom}`,
          ).toBeLessThanOrEqual(va.spread + 0.1);
          expect(
            vb.depth,
            `vertical line depth at dpr ${dpr} zoom ${zoom}`,
          ).toBeGreaterThanOrEqual(va.depth - 3);
          expect(
            hb.spread,
            `horizontal line spread at dpr ${dpr} zoom ${zoom}`,
          ).toBeLessThanOrEqual(ha.spread + 0.1);
          expect(
            hb.depth,
            `horizontal line depth at dpr ${dpr} zoom ${zoom}`,
          ).toBeGreaterThanOrEqual(ha.depth - 3);
          expect(
            vb.lines,
            `vertical line count at dpr ${dpr} zoom ${zoom}`,
          ).toBe(va.lines);
          expect(
            hb.lines,
            `horizontal line count at dpr ${dpr} zoom ${zoom}`,
          ).toBe(ha.lines);

          // Selection overlay + user borders in the content area must be just as crisp. The
          // window starts just below the column-header band at THIS zoom (20 px header * zoom).
          const contentWin = { x: 30, y: 21 * zoom, width: 320, height: 140 };
          const ca = await shootContent(official, contentWin);
          const cb = await shootContent(ours, contentWin);
          const cdev = {
            x0: 0,
            y0: 0,
            w: dev(contentWin.width),
            h: dev(contentWin.height),
          };
          const blue = (r: number, g: number, b: number) =>
            b > 110 && b - r > 25 && b - g > 25;
          const green = (r: number, g: number, b: number) =>
            g > 70 && g - r > 25 && g - b > 25;
          for (const [name, pred] of [
            ['blue', blue],
            ['green', green],
          ] as const) {
            const qo = colourLineQuality(ca.png, 'v', cdev, pred);
            const qu = colourLineQuality(cb.png, 'v', cdev, pred);
            console.log(
              `dpr ${dpr} zoom ${zoom} ${name}: off ${JSON.stringify(qo)} our ${JSON.stringify(qu)}`,
            );
            expect(
              qu.lines,
              `${name} vertical line count at dpr ${dpr} zoom ${zoom}`,
            ).toBe(qo.lines);
            for (let i = 0; i < qo.widths.length; i++)
              expect(
                qu.widths[i],
                `${name} line ${i} width at dpr ${dpr} zoom ${zoom}`,
              ).toBeLessThanOrEqual(qo.widths[i] + 1);
          }
          // Text position (cell text + content-area): same dark-pixel bbox within 2 device px.
          const ta = textBounds(ca.png),
            tb = textBounds(cb.png);
          console.log(
            `dpr ${dpr} zoom ${zoom} text: off ${JSON.stringify(ta)} our ${JSON.stringify(tb)}`,
          );
          if (ta && tb) {
            expect(
              Math.abs(ta.x0 - tb.x0),
              `text x at dpr ${dpr} zoom ${zoom}`,
            ).toBeLessThanOrEqual(2);
            expect(
              Math.abs(ta.y0 - tb.y0),
              `text top at dpr ${dpr} zoom ${zoom}`,
            ).toBeLessThanOrEqual(2);
            expect(
              Math.abs(ta.y1 - tb.y1),
              `text bottom (baseline) at dpr ${dpr} zoom ${zoom}`,
            ).toBeLessThanOrEqual(2);
          }
        }
      } finally {
        await official.close();
        await ours.close();
      }
    });
  }
});
