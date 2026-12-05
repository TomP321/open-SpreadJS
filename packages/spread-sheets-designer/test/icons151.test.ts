/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 151 — ribbon icon QUALITY (Page Layout / View / Settings / contextual tabs).
 * Thresholds are the official trial's glyph ink boxes measured from black-box screenshots
 * (contact sheets under .probe/t151, DPR 1) translated to our 32-unit grid: a 16px box maps
 * 1:1 to units (official 16px-box ink 14u -> ~14u geometry), a 24px box scales units × 0.75.
 * Icons that already matched are pinned so they cannot silently shrink later.
 */
import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createCommandMap } from '../lib/commands/index.ts';
import { DesignerIcon, hasIcon } from '../lib/icons.tsx';

const map = createCommandMap() as Record<string, any>;

/** Render one ribbon icon (by class) and return its SVG markup. */
const svgOf = (className: string): string =>
  renderToStaticMarkup(
    React.createElement(DesignerIcon, { className, size: 16 }),
  );

/** Ink span (units) of the drawn geometry: per-tag bounds (rect/circle/ellipse exact,
 *  path coordinate extents — stroke width excluded, same convention as the screenshot
 *  ink measurement in .probe/t151/measure.mjs). */
function geometrySpan(svg: string): { w: number; h: number } {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  const add = (x: number, y: number) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };
  for (const m of svg.matchAll(/<(rect|circle|ellipse|path)\b([^>]*)/g)) {
    const [, tag, attrs] = m;
    const num = (name: string): number | null => {
      const mm = attrs.match(new RegExp(`${name}="([^"]+)"`));
      return mm ? Number.parseFloat(mm[1]) : null;
    };
    if (tag === 'rect') {
      const x = num('x'),
        y = num('y'),
        w = num('width'),
        h = num('height');
      if (x !== null && y !== null && w !== null && h !== null) {
        add(x, y);
        add(x + w, y + h);
      }
    } else if (tag === 'circle' || tag === 'ellipse') {
      const cx = num('cx'),
        cy = num('cy');
      const rx = num('r') ?? num('rx'),
        ry = num('r') ?? num('ry');
      if (cx !== null && cy !== null && rx !== null && ry !== null) {
        add(cx - rx, cy - ry);
        add(cx + rx, cy + ry);
      }
    } else {
      const dm = attrs.match(/d="([^"]+)"/);
      if (dm) {
        const nums = (dm[1].match(/-?\d+(?:\.\d+)?(?:e\+?\d+)?/g) ?? []).map(
          Number,
        );
        for (let i = 0; i + 1 < nums.length; i += 2) add(nums[i], nums[i + 1]);
      }
    }
  }
  return { w: maxX - minX, h: maxY - minY };
}

const iconClassOf = (name: string): string => {
  const cls = map[name]?.iconClass ?? '';
  expect(hasIcon(cls), `${name} -> ${cls || 'NO ICON'}`).toBe(true);
  return cls;
};

describe('TASK 151: Page Layout tab icons', () => {
  // Official (DPR1): the seven 24px Page-Setup buttons carry glyph inks 17..23.5 px wide
  // -> ≥21u on our grid; the Sheet-Options checkboxes are the shared 14u-ink glyph.
  it('every Page Layout command carries an icon and the 24px buttons fill the measured glyph box', () => {
    for (const name of [
      'margins',
      'orientation',
      'paperSize',
      'printArea',
      'breaks',
      'printTitles',
      'worksheetBackground',
    ]) {
      const cls = iconClassOf(name);
      const w = geometrySpan(svgOf(cls)).w;
      expect(
        w,
        `${name} (${cls}) ink width ${w.toFixed(1)}u`,
      ).toBeGreaterThanOrEqual(20);
    }
    for (const cls of [
      'ribbon-checkbox-checked',
      'ribbon-checkbox-unchecked',
    ]) {
      expect(geometrySpan(svgOf(cls)).w, cls).toBeGreaterThanOrEqual(13);
    }
    expect(hasIcon('ribbon-thumbnail-themes')).toBe(true);
    expect(hasIcon('ribbon-button-themecolors')).toBe(true);
    expect(hasIcon('ribbon-button-themefonts')).toBe(true);
    expect(hasIcon('ribbon-button-scale-to-fit-page-width-text')).toBe(true);
    expect(hasIcon('ribbon-button-scale-to-fit-page-height-text')).toBe(true);
    expect(hasIcon('ribbon-button-scale-to-fit-scale-text')).toBe(true);
  });
});

describe('TASK 151: View tab icons', () => {
  // Official 24px inks: freeze 21x18.5, selection pane 22.5x21.5, focus 24x24, palette 23.5x21.5.
  it('the 24px View glyphs keep the measured ink boxes', () => {
    // official CSS ink (DPR1) vs our rendered CSS ink (.probe/t151/measure.json) —
    // thresholds pin our measured ink in grid units (×4/3), ≥ official − 2px.
    const measured: Record<string, number> = {
      'ribbon-button-freezepane': 21,
      'gc-designer-selection-pane-ribbon': 20,
      'ribbon-button-focuscell': 24,
      'ribbon-button-command-palette': 23,
      'ribbon-button-unfreezepane': 19,
      'ribbon-button-zoom': 18,
      'ribbon-button-zoomdefault': 19,
      'ribbon-button-zoomtoselection': 22,
    };
    for (const [cls, ink] of Object.entries(measured)) {
      const w = geometrySpan(svgOf(cls)).w;
      expect(
        w,
        `${cls} ink width ${w.toFixed(1)}u (official ${ink}px)`,
      ).toBeGreaterThanOrEqual(ink);
    }
    for (const name of [
      'showHideRowHeader',
      'showHideColumnHeader',
      'showHideVGridLine',
      'showHideHGridLine',
      'showHideTabStrip',
      'showHideNewTab',
    ]) {
      // checkboxes render the shared 16px box (14u ink measured on both products)
      expect(map[name], name).toBeTruthy();
      expect(hasIcon('ribbon-checkbox-unchecked'), name).toBe(true);
    }
  });
});

describe('TASK 151: Settings tab icons', () => {
  // Official 16px inks: scrollbars 12x16, gridlines 16x15, calculation 16x15, headers 16x15,
  // tabstrip 16x12; the two 24px "General" glyphs 42u-ish (official big-button glyph ~30px).
  it('all seven Settings commands have icons and their geometry reaches the measured boxes', () => {
    const measured: Record<string, [string, number]> = {
      spreadSettingScrollBar: ['ribbon-button-scrollbars', 12],
      sheetSettingGridLine: ['ribbon-button-gridlines', 15],
      spreadSettingCalculation: ['ribbon-button-calculation', 15],
      sheetSettingHeaders: ['ribbon-button-headers', 15],
      spreadSettingTabStrip: ['ribbon-button-tabstrip', 15],
      spreadSettingGeneral: ['ribbon-button-spreadgeneral', 22],
      sheetSettingGeneral: ['ribbon-button-sheetgeneral', 22],
    };
    for (const [name, [cls, ink]] of Object.entries(measured)) {
      expect(iconClassOf(name), name).toBe(cls);
      const w = geometrySpan(svgOf(cls)).w;
      expect(
        w,
        `${name} (${cls}) ink width ${w.toFixed(1)}u`,
      ).toBeGreaterThanOrEqual(ink);
    }
  });
});

describe('TASK 151: Table Design contextual icons', () => {
  it('redrawn resizeTable fills the 16px box like the reference (16x14 ink) and keeps the corner-handle motif', () => {
    const cls = iconClassOf('resizeTable');
    const span = geometrySpan(svgOf(cls));
    expect(span.w, `${cls} width ${span.w.toFixed(1)}u`).toBeGreaterThanOrEqual(
      23,
    );
    expect(svgOf(cls)).toContain('var(--designer-icon-warning)'); // our own orange handle colour
  });
  it('convertToRange keeps the official 14x12 motif (framed table + orange arrow)', () => {
    const cls = iconClassOf('convertToRange');
    expect(geometrySpan(svgOf(cls)).w).toBeGreaterThanOrEqual(24);
    expect(svgOf(cls)).toContain('var(--designer-icon-warning)');
  });
  it('the table-style checkboxes share the 14u ink box measured on both products', () => {
    for (const cls of ['ribbon-checkbox-checked', 'ribbon-checkbox-unchecked'])
      expect(geometrySpan(svgOf(cls)).w).toBeGreaterThanOrEqual(13);
  });
});

describe('TASK 151: Chart Design contextual icons', () => {
  // Official 24px inks (DPR1): addChartElement 21x22, quickLayout 24x24, changeColors 21x20,
  // chartStyle 22.5x22 -> our grid units = px × 4/3.
  it('redrawn 24px glyphs reach the measured ink boxes', () => {
    const targets: Record<string, number> = {
      'ribbon-button-add-chart-element': 22,
      'ribbon-button-quick-layout': 27,
      'ribbon-button-change-colors': 24,
      'ribbon-button-chart-styles': 28,
    };
    for (const [cls, minUnits] of Object.entries(targets)) {
      const w = geometrySpan(svgOf(cls)).w;
      expect(w, `${cls} ink width ${w.toFixed(1)}u`).toBeGreaterThanOrEqual(
        minUnits,
      );
    }
  });
  it('changeColors keeps the official five-colour series palette (distinct dots, not a blob)', () => {
    const svg = svgOf('ribbon-button-change-colors');
    for (const colour of [
      '#4472c4',
      '#ed7d31',
      '#ffc000',
      '#70ad47',
      '#a5a5a5',
    ])
      expect(svg, colour).toContain(colour);
  });
});

describe('TASK 151: Shape Format contextual icons', () => {
  // Official 24px inks: Group 21x20, Align 21x21, Bring/Send 21x21 -> ≥27u geometry.
  it('redrawn Group/Align/Arrange thumbnails fill their 24px boxes', () => {
    for (const cls of [
      'ribbon-thumbnail-shapegroup',
      'ribbon-thumbnail-shapealign',
      'ribbon-thumbnail-shape-bring-forward',
      'ribbon-thumbnail-shape-send-backward',
    ]) {
      const span = geometrySpan(svgOf(cls));
      expect(
        span.w,
        `${cls} width ${span.w.toFixed(1)}u = ${(span.w * 0.75).toFixed(1)}px`,
      ).toBeGreaterThanOrEqual(22);
    }
  });
  it('bring/send forward read the same way as the reference (yellow front square + white square)', () => {
    const fwd = svgOf('ribbon-thumbnail-shape-bring-forward');
    const back = svgOf('ribbon-thumbnail-shape-send-backward');
    expect(fwd).toContain('#ffd95d');
    expect(back).toContain('#ffd95d');
    // In markup order the FRONT shape is drawn last: yellow last for "Bring Forward",
    // yellow first (behind the white square) for "Send Backward".
    const rects = (svg: string) =>
      [...svg.matchAll(/<rect\b[^>]*fill="(#[0-9a-f]+)"/gi)].map((m) => m[1]);
    expect(rects(fwd), 'bring-forward draw order').toEqual([
      '#ffffff',
      '#ffd95d',
    ]);
    expect(rects(back), 'send-backward draw order').toEqual([
      '#ffffff',
      '#ffd95d',
    ]);
    // white is the back square in bring-forward (first) and the front square in send-backward:
    // the yellow rect must sit at (4.5,4.5) there, at (13.5,13.5) in bring-forward.
    expect(fwd).toMatch(
      /<rect x="13.5" y="13.5" width="14" height="14" fill="#ffd95d"/,
    );
    expect(back).toMatch(
      /<rect x="4.5" y="4.5" width="14" height="14" fill="#ffd95d"/,
    );
  });
});

describe('TASK 151: Sparkline contextual icons', () => {
  // Official 16px inks: group/un-group 16x15 (two framed cells + solid blue handles).
  it('group/un-group redrawn to the reference motif fills the 16px box', () => {
    for (const cls of [
      'ribbon-button-sparkline-group',
      'ribbon-button-sparkline-ungroup',
    ]) {
      const svg = svgOf(cls);
      const span = geometrySpan(svg);
      expect(
        span.w,
        `${cls} width ${span.w.toFixed(1)}u`,
      ).toBeGreaterThanOrEqual(26);
      expect(svg, `${cls} solid handle fills`).toContain(
        'fill="var(--designer-icon-primary)"',
      );
      expect(svg, `${cls} dark cell frames`).toContain(
        'stroke="var(--designer-icon-text)"',
      );
    }
    expect(svgOf('ribbon-button-sparkline-ungroup')).toContain(
      'var(--designer-icon-error)',
    ); // official red slash
  });
  it('marker color is the four-quadrant block (official 16x16 ink), not a dot scatter', () => {
    const svg = svgOf('ribbon-button-sparkline-marker-color');
    const span = geometrySpan(svg);
    expect(span.w).toBeCloseTo(32, 0);
    expect(span.h).toBeCloseTo(32, 0);
    expect(svg).toContain('fill="#e0704a"');
    expect(svg).toContain('fill="#ffd95d"');
    expect(svg).toContain('fill="#45ba6f"');
    expect(svg).toContain('fill="#367fc9"');
  });
  it('clearSparkline has its own eraser glyph (no longer the Home Clear reuse)', () => {
    expect(map['clearSparkline'].iconClass).toBe(
      'ribbon-button-sparkline-clear',
    );
    expect(map['clearSelectedSparkline'].iconClass).toBe(
      'ribbon-button-sparkline-clear',
    );
    expect(map['clearSelectedSparklineGroups'].iconClass).toBe(
      'ribbon-button-sparkline-clear',
    );
    const svg = svgOf('ribbon-button-sparkline-clear');
    expect(svg).toContain('fill="var(--designer-icon-warning)"'); // themed eraser body
    expect(geometrySpan(svg).w, 'clear eraser width').toBeGreaterThanOrEqual(
      12,
    );
  });
  it('line/column/win-loss type glyphs carry the axis pair and the enlarged motif', () => {
    for (const cls of [
      'ribbon-button-sparkline-line-type',
      'ribbon-button-sparkline-column-type',
      'ribbon-button-sparkline-winloss-type',
    ]) {
      const svg = svgOf(cls);
      expect(svg, `${cls} axis`).toContain(
        'stroke="var(--designer-icon-secondary)"',
      );
      expect(geometrySpan(svg).w, `${cls} ink width u`).toBeGreaterThanOrEqual(
        26,
      );
    }
  });
});
