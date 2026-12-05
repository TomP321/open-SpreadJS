/**
 * TASK 153 — icon QUALITY in the drop-down MENUS and the cell context menu.
 * One test per redrawn/added icon group; each asserts the icon renders as vector
 * geometry and carries the specific key/motif the black-box menu comparison required
 * (crops under .probe/t153, DPR 3, official side vs ours side of apps/designer-compare).
 */
import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DesignerIcon, hasIcon } from '../lib/icons.tsx';
import {
  ConditionalFormattingFlyout,
  MENU_ONLY_ICON,
} from '../lib/ribbon/menus.tsx';
import { DesignerContext } from '../lib/store.ts';

const svgOf = (className: string, size = 16): string =>
  renderToStaticMarkup(React.createElement(DesignerIcon, { className, size }));

/** True when the icon contains at least one FONT-OUTLINE glyph: a closed path with
 *  quadratic curves (the glyph generator's output), not a hand-drawn stroke. */
function hasFontOutline(svg: string): boolean {
  return [...svg.matchAll(/<path d="([^"]+)"/g)].some(
    (m) => /Q/.test(m[1]) && (m[1].match(/[MLQCZ]/g) ?? []).length >= 12,
  );
}

describe('TASK 153: context-menu Paste Options tiles follow the ribbon gallery family', () => {
  const keys = [
    'context-paste-all',
    'context-paste-formula',
    'context-paste-values',
    'context-paste-formatting',
    'context-paste-values-formatting',
    'context-paste-formula-formatting',
    'context-paste-options',
  ];
  // Supervisor redraw (2026-12-01): the board is one yellow path (bracket, or solid for Paste All / the header) and the clip is a
  // filled grey bar with a white slot; the badges stay font outlines (next test).
  it('all seven menu tiles exist and paint the yellow board and the grey clip', () => {
    for (const cls of keys) {
      expect(hasIcon(cls), cls).toBe(true);
      const svg = svgOf(cls, 24);
      const yellows = [
        ...svg.matchAll(/fill="var\(--designer-icon-warning\)"/g),
      ].length;
      expect(yellows, `${cls}: yellow board`).toBeGreaterThanOrEqual(1);
      expect(svg, `${cls}: grey clip}`).toMatch(
        /fill="var\(--designer-icon-text\)"/,
      );
    }
  });
  it('letter/digit badges are font outlines (Carlito / Liberation Serif), never hand strokes', () => {
    for (const cls of [
      'context-paste-formula',
      'context-paste-values',
      'context-paste-formatting',
      'context-paste-values-formatting',
      'context-paste-formula-formatting',
    ]) {
      expect(
        hasFontOutline(svgOf(cls, 24)),
        `${cls} carries a font-outline badge`,
      ).toBe(true);
    }
    // pasteAll has no badge: it shows the folded document instead (official menu crop 04).
    expect(svgOf('context-paste-all', 24)).toMatch(
      /stroke="var\(--designer-icon-text\)"/,
    );
  });
  it('the same re-cut applies to the ribbon gallery keys the menus share', () => {
    for (const cls of [
      'ribbon-button-paste-formula',
      'ribbon-button-paste-values',
      'ribbon-button-paste-value-numberFormat',
      'ribbon-button-formatting',
    ]) {
      expect(hasFontOutline(svgOf(cls, 24)), cls).toBe(true);
    }
  });
});

describe('TASK 153: cell-menu comment / format / link / rich-text rows', () => {
  it('New Threaded Comment and Insert Comment are outline glyphs with a small coloured plus', () => {
    const thread = svgOf('context-new-threaded-comment');
    expect(thread).toMatch(/stroke="var\(--designer-icon-text\)"/); // grey outlined bubble, not a filled yellow box
    expect(thread).toMatch(/var\(--designer-icon-success\)/); // green plus
    const comment = svgOf('context-insert-comment');
    expect(comment).toMatch(/stroke="var\(--designer-icon-text\)"/); // grey outlined page
    expect(comment).toMatch(/var\(--designer-icon-primary\)/); // blue plus
  });
  it('Format Cells menu row paints the bordered square with four blue marks', () => {
    const svg = svgOf('context-format-cells');
    expect(svg).toMatch(/stroke="var\(--designer-icon-text\)"/);
    expect(
      [...svg.matchAll(/fill="var\(--designer-icon-primary\)"/g)].length,
      'two squares + two bars',
    ).toBe(4);
  });
  it('Link menu row uses the grey interlocking-link variant', () => {
    expect(svgOf('context-link')).toMatch(
      /stroke="var\(--designer-icon-text\)"/,
    );
  });
  it('Rich text row gained an icon where the trial has one (outline box + Carlito A)', () => {
    const svg = svgOf('context-rich-text');
    expect(hasFontOutline(svg), 'A is a font outline').toBe(true);
    expect(svg).toMatch(/stroke="var\(--designer-icon-text\)"/);
  });
});

describe('TASK 153: number-format combo and Top/Bottom rules menu glyphs', () => {
  it('General / Currency / Accounting render their measured motifs', () => {
    const general = svgOf('number-format-general');
    expect(hasFontOutline(general), 'General carries the Carlito 123').toBe(
      true,
    );
    expect(general).toMatch(/var\(--designer-icon-primary\)/); // blue ring
    for (const cls of ['number-format-currency', 'number-format-accounting']) {
      const svg = svgOf(cls);
      expect(svg, `${cls}: grey frame`).toMatch(/var\(--designer-icon-text\)/);
      expect(svg, `${cls}: coin stack`).toMatch(
        /var\(--designer-icon-warning\)/,
      );
    }
  });
  it('Top/Bottom Rules badge holds a font-outline "10"', () => {
    expect(hasFontOutline(svgOf('ribbon-button-topbottomrules'))).toBe(true);
  });
  it('Column Width row mirrors Row Height (orange horizontal double arrow)', () => {
    const svg = svgOf('ribbon-button-column-width');
    expect(svg).toMatch(/var\(--designer-icon-warning\)/);
    expect(svg).toMatch(/fill="var\(--designer-icon-surface\)"/);
  });
});

describe('TASK 153: Cell Editors ▸ Cell Type / Cell Dropdowns rows gained the trial glyphs', () => {
  const cellType = [
    'menu-celltype-button',
    'menu-celltype-checkbox',
    'menu-celltype-combobox',
    'menu-celltype-fileupload',
    'menu-celltype-hyperlink',
    'menu-celltype-rangetemplate',
    'menu-celltype-dataobject',
    'menu-celltype-diagonal',
    'menu-celltype-checkboxlist',
    'menu-celltype-radiolist',
    'menu-celltype-buttonlist',
    'menu-celltype-clear',
  ];
  const dropdowns = [
    'menu-celldropdown-calculator',
    'menu-celldropdown-colorpicker',
    'menu-celldropdown-datetimepicker',
    'menu-celldropdown-list',
    'menu-celldropdown-monthpicker',
    'menu-celldropdown-slider',
    'menu-celldropdown-timepicker',
    'menu-celldropdown-workflowlist',
    'menu-celldropdown-multicolumn',
    'menu-celldropdown-clear',
  ];
  it('every row the trial paints has an icon, drawn as vector geometry with the measured grey frame', () => {
    for (const cls of [...cellType, ...dropdowns]) {
      expect(hasIcon(cls), cls).toBe(true);
      const svg = svgOf(cls);
      expect(svg, `${cls}: geometry`).toMatch(/<(path|rect|circle|ellipse)/);
      expect(svg, `${cls}: no <text> nodes`).not.toMatch(/<text/);
    }
    // Framed control previews (button/checkbox/combo/range-template/calculator/list) use the
    // consumer text token for the frame; the "clear" rows carry its orange X.
    for (const cls of [
      'menu-celltype-button',
      'menu-celltype-checkbox',
      'menu-celltype-combobox',
      'menu-celltype-rangetemplate',
      'menu-celldropdown-calculator',
      'menu-celldropdown-list',
    ]) {
      expect(svgOf(cls), `${cls}: grey frame`).toMatch(
        /stroke="var\(--designer-icon-text\)"/,
      );
    }
    for (const cls of ['menu-celltype-clear', 'menu-celldropdown-clear']) {
      expect(svgOf(cls), `${cls}: orange X`).toMatch(
        /var\(--designer-icon-warning\)/,
      );
    }
  });
  it('the letter sets ("ab", "abc" + white "a" chip, "A" hyperlink) are Carlito font outlines', () => {
    for (const cls of [
      'menu-celltype-button',
      'menu-celltype-buttonlist',
      'menu-celltype-hyperlink',
    ]) {
      expect(
        hasFontOutline(svgOf(cls)),
        `${cls} carries a glyph-generator outline`,
      ).toBe(true);
    }
    // Official Button List = blue chip with a white "a" + blue "bc".
    const btnList = svgOf('menu-celltype-buttonlist');
    expect(
      btnList.match(/fill="var\(--designer-icon-surface\)"/g)?.length,
      'white a',
    ).toBe(1);
  });
  it('each command name the trial paints maps to one of these keys (menu-only, buttons untouched)', () => {
    const map: Record<string, string> = MENU_ONLY_ICON;
    const expected: Record<string, string> = {
      ribbonButtonButtonCellType: 'menu-celltype-button',
      checkboxCellType: 'menu-celltype-checkbox',
      comboBoxCellType: 'menu-celltype-combobox',
      fileUploadCellType: 'menu-celltype-fileupload',
      hyperlinkCellType: 'menu-celltype-hyperlink',
      rangeTemplateCellType: 'menu-celltype-rangetemplate',
      dataObjectCellType: 'menu-celltype-dataobject',
      diagonalCellType: 'menu-celltype-diagonal',
      checkboxListCellType: 'menu-celltype-checkboxlist',
      radioListCellType: 'menu-celltype-radiolist',
      buttonListCellType: 'menu-celltype-buttonlist',
      clearCellType: 'menu-celltype-clear',
      calculatorCellType: 'menu-celldropdown-calculator',
      colorPickerCellType: 'menu-celldropdown-colorpicker',
      dateTimePickerCellType: 'menu-celldropdown-datetimepicker',
      listCellType: 'menu-celldropdown-list',
      monthPickerCellType: 'menu-celldropdown-monthpicker',
      sliderCellType: 'menu-celldropdown-slider',
      timePickerCellType: 'menu-celldropdown-timepicker',
      workflowList: 'menu-celldropdown-workflowlist',
      multiColumnPicker: 'menu-celldropdown-multicolumn',
      clearCellDropdown: 'menu-celldropdown-clear',
    };
    for (const [name, icon] of Object.entries(expected)) {
      expect(map[name], name).toBe(icon);
      expect(hasIcon(icon), icon).toBe(true);
    }
  });
});

describe('TASK 153: CF gallery previews follow the trial tiles', () => {
  const flyout = (command: string): string =>
    renderToStaticMarkup(
      React.createElement(
        DesignerContext.Provider,
        {
          value: {
            resources: {},
            openMenu: null,
            executeCommand: () => undefined,
            invalidate: () => undefined,
          } as never,
        },
        React.createElement(ConditionalFormattingFlyout, { command }),
      ),
    );

  it('Data Bars bars are a staircase of DIFFERENT lengths (not four full-width bars)', () => {
    const html = flyout('dataBar');
    const widths = [
      ...html.matchAll(/<rect x="1\.8" y="[\d.]+" width="([\d.]+)"/g),
    ].map((m) => Number(m[1]));
    expect(widths.length, 'bars drawn').toBe(48); // 12 tiles x 4 rows
    expect(new Set(widths).size, 'bar lengths vary').toBe(4);
    expect(
      html,
      'trial blue-grey frame (measured on the 1x tile: #8392a1)',
    ).toMatch(/stroke="#8392a1"/);
    expect(html, 'bars fade to white').toMatch(/stop-color="#ffffff"/);
  });
  it('Color Scales paint four tinted rows sampled along the scale (not three flat bars)', () => {
    const html = flyout('colorScalesList');
    const bands = [
      ...html.matchAll(
        /<rect x="1\.3" y="[\d.]+" width="13\.2" height="5\.4" fill="(#[0-9a-f]{6})"/g,
      ),
    ].map((m) => m[1]);
    expect(bands.length, '4 rows x 12 scales').toBe(48);
    expect(bands.slice(0, 4), 'Gyr column top->bottom').toEqual([
      '#99d9b0',
      '#dddf87',
      '#fac77e',
      '#ee9393',
    ]);
  });
  it('Icon Sets strip keeps its aspect (no ellipse-squashed circles) and the stars do not overlap', () => {
    const html = flyout('iconSetList');
    expect(html).not.toMatch(/preserveAspectRatio="none"/);
    expect(
      html.match(/class="sd-cf-iconset-preview"/g)?.length,
      '20 strips',
    ).toBe(20);
    const stars = [
      ...html.matchAll(
        /d="M([\d.]+) [\d.]+L[\d.\sMLZ-]*" fill="[^"]+" stroke="#b58900"/g,
      ),
    ].map((m) => Number(m[1]));
    expect(stars.length, 'three stars drawn').toBe(3);
    expect(stars[1] - stars[0]).toBeCloseTo(11.5, 1);
    expect(stars[2] - stars[1]).toBeCloseTo(11.5, 1);
  });
});
