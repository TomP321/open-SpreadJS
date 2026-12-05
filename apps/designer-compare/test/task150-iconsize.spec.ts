/*
 * TASK 150 (item 2): every ribbon command on Home / Insert / Formulas / Data draws a glyph
 * whose box is comparable to the official's. The official glyphs (measured from DPR2 crops in
 * .probe/t150/) span at least ~10.5 CSS px on one edge at 16 px (narrowest: double underline
 * 8x14, comma 7x14 — their other edge is 14 px) and ~16 px at 24 px; none exceeds the icon
 * box. We assert the same on OUR live DOM via SVG getBBox (transforms included), so a redrawn
 * icon that shrinks or overflows the box fails.
 */
import { expect, test } from '@playwright/test';
import { boot } from './helpers';

const TABS = ['Home', 'Insert', 'Formulas', 'Data'];

type Hit = { cls: string; w: number; h: number; size: number };

test('every ribbon icon of my tabs fills its box like the official (TASK 150)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await boot(page, 'ours', '&platform=win');
  const hits: Hit[] = [];
  for (const tab of TABS) {
    await page.locator(`text="${tab}"`).first().click();
    await page.waitForTimeout(250);
    const found = await page.evaluate(() => {
      const out: Array<{ cls: string; w: number; h: number; size: number }> =
        [];
      for (const holder of document.querySelectorAll<HTMLElement>(
        'div.gc-designer-ribbon-icon, .gc-designer-ribbon svg[data-icon][class]',
      )) {
        const r = holder.getBoundingClientRect();
        if (r.width < 2 || r.y > 200) continue;
        const svg =
          holder instanceof SVGElement ? holder : holder.querySelector('svg');
        if (!svg) continue;
        const bb = (svg as SVGSVGElement).getBBox();
        const cls =
          [...holder.classList].find((c) => c !== 'gc-designer-ribbon-icon') ??
          '?';
        out.push({ cls, w: bb.width, h: bb.height, size: r.width });
      }
      return out;
    });
    expect(found.length, `${tab}: ribbon icons found`).toBeGreaterThan(0);
    for (const f of found) hits.push({ ...f, cls: `${tab}/${f.cls}` });
  }
  expect(hits.length).toBeGreaterThanOrEqual(90);
  for (const h of hits) {
    const px = (u: number): number => (u * h.size) / 32; // the icons use the 32-unit grid
    const w = px(h.w),
      hh = px(h.h);
    const minPx = h.size >= 20 ? 15 : 10;
    expect(
      Math.max(w, hh),
      `${h.cls}: glyph box ${w.toFixed(1)}x${hh.toFixed(1)}px in a ${h.size}px icon`,
    ).toBeGreaterThanOrEqual(minPx);
    // no glyph may spill past the button box by more than 1 CSS px
    expect(h.w, `${h.cls}: horizontal overflow`).toBeLessThanOrEqual(34);
    expect(h.h, `${h.cls}: vertical overflow`).toBeLessThanOrEqual(34);
  }
});
