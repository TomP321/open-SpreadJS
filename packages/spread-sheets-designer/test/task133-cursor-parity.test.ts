// TASK 133 — Designer chrome mouse-cursor parity with the official (measured per element class
// with getComputedStyle().cursor on `?side=official&platform=win` vs `?side=ours`, .probe/t133/):
// every interactive ribbon control shows the hand (`pointer`); the undo/redo cluster, the Font
// Family combo arrow and the name-box dropdown keep the arrow; the formula-bar splitter is
// `w-resize`; the formula-panel bottom handle is `ns-resize` (not `row-resize`).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const css = readFileSync(resolve(process.cwd(), 'styles/gc.spread.sheets.designer.light.min.css'), 'utf8');

describe('TASK 133 designer cursor parity', () => {
  it('ribbon tabs, the File button and interactive controls use the hand cursor', () => {
    for (const selector of [
      '.gc-designer-fileMenuButton',
      '.gc-designer-ribbon-tab-nav-text',
      '.gc-designer-ribbon-button',
      '.gc-designer-ribbon-icon',
      '.gc-designer-ribbon-list',
      '.gc-designer-ribbon-list-triangle',
      '.gc-designer-ribbon-check-box',
      '.gc-designer-combo-container.gc-designer-ribbon-colorPicker',
      '.gc-designer-ribbon-group-indicator',
      '.gc-designer-ribbon-tab-collapsed-button',
      '.gc-designer-fontsize-arrow',
      '.sd-text-content',
    ]) {
      const rule = new RegExp(`(^|[\\s,}])${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^{]*\\{[^}]*cursor: pointer`, 'm');
      expect(css, selector).toMatch(rule);
    }
  });

  it('the undo/redo buttons and the Font Family combo arrow keep the plain arrow', () => {
    expect(css).toMatch(/\.gc-accessbar-undo,[\s\S]{0,80}\.gc-accessbar-redo \{\s*cursor: default;/);
    expect(css).toMatch(/\.gc-designer-ribbon-toolbar-group-list-item-arrow \{\s*cursor: auto;/);
  });

  it('the formula-bar splitter is w-resize and the panel bottom handle ns-resize', () => {
    expect(css).toMatch(/\.gc-designer-formula-bar-splitter \{[^}]*cursor: w-resize/);
    expect(css).toMatch(/\.gc-designer-resize-container-vertical-handle \{ height: 10px; position: relative; cursor: ns-resize; \}/);
    expect(css).not.toMatch(/\.gc-designer-resize-container-vertical-handle \{[^}]*row-resize/);
  });
});
