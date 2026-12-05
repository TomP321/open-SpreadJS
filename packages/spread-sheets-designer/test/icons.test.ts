import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createCommandMap } from '../lib/commands/index.ts';
import { DefaultConfig, resolveRibbon } from '../lib/config.ts';
import { DesignerIcon, hasIcon, iconColourCount } from '../lib/icons.tsx';

describe('independently authored ribbon artwork', () => {
  const classes = new Set<string>();
  for (const command of Object.values(createCommandMap())) {
    if (command.iconClass) classes.add(command.iconClass);
    for (const item of command.dropdownList ?? []) {
      const iconClass = (item as { iconClass?: string }).iconClass;
      if (iconClass) classes.add(iconClass);
    }
  }
  for (const panel of resolveRibbon(DefaultConfig).panels)
    for (const group of panel.buttonGroups)
      if (group.thumbnailClass) classes.add(group.thumbnailClass);
  for (const panel of resolveRibbon(DefaultConfig).contextualPanels)
    for (const group of panel.buttonGroups)
      if (group.thumbnailClass) classes.add(group.thumbnailClass);

  it('has explicit artwork for every configured command and adaptive group icon', () => {
    expect([...classes].filter((name) => !hasIcon(name))).toEqual([]);
  });
  it.each([16, 32])(
    'renders scalable vector geometry at %ipx without raster assets',
    (size) => {
      for (const className of classes) {
        const svg = renderToStaticMarkup(
          React.createElement(DesignerIcon, { className, size }),
        );
        expect(svg).toContain(`width="${size}"`);
        expect(svg).toContain('viewBox="0 0 32 32"');
        expect(svg).not.toMatch(/<image|data:|NaN|undefined/);
      }
    },
  );
  it('renders every icon as a keyed React list (TASK 116: a keyless <path> array made React log a warning on the live page)', () => {
    const warnings: string[] = [];
    const original = console.error;
    console.error = (...args: unknown[]) => {
      warnings.push(args.map(String).join(' '));
    };
    try {
      for (const className of classes)
        renderToStaticMarkup(React.createElement(DesignerIcon, { className }));
    } finally {
      console.error = original;
    }
    expect(warnings.filter((text) => /unique "key" prop/.test(text))).toEqual(
      [],
    );
  });
  it('uses multiple colours for clipboard, charts, page layout and viewport artwork', () => {
    for (const name of [
      'ribbon-button-paste',
      'ribbon-button-chart-column',
      'ribbon-button-chart-pie',
      'ribbon-button-margins',
      'ribbon-button-freezepane',
    ])
      expect(iconColourCount(name), name).toBeGreaterThan(1);
  });
  it('draws open action marks with strokes, so checks, links and plus signs remain visible', () => {
    for (const className of [
      'ribbon-button-insert',
      'gc-ribbon-control-dropdown-datavalidationsmall',
      'ribbon-button-hyperlink',
    ]) {
      const svg = renderToStaticMarkup(
        React.createElement(DesignerIcon, { className }),
      );
      expect(svg, className).toMatch(
        /<path[^>]*fill="none"[^>]*stroke="var\(--designer-icon-[a-zA-Z]+\)"[^>]*stroke-width="[\d.]+"/i,
      );
    }
    // Grow Font (supervisor redraw 2026-12-01): like the official it carries a SOLID grey up-triangle, not a stroked plus.
    const grow = renderToStaticMarkup(
      React.createElement(DesignerIcon, {
        className: 'ribbon-button-increaseFontSize',
      }),
    );
    expect(grow).toContain(
      '<path d="M27 2.5 31.5 8H22.5Z" fill="var(--designer-icon-text)">',
    );
  });
});
