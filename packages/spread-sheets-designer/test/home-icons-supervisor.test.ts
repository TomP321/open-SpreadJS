// @vitest-environment jsdom
/* Home tab icons redrawn by the supervisor after the user's report (2026-12-01): the letter glyphs come from Carlito outlines
 * (OFL), the bucket and the brush are hand geometry, and the font-size caret matches the font-name caret. */
import fs from 'node:fs';
import { resolve } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DesignerIcon, hasIcon } from '../lib/icons.tsx';

const redrawn = ['ribbon-button-increaseFontSize', 'ribbon-button-decreaseFontSize', 'ribbon-button-bold', 'ribbon-button-italic',
  'ribbon-button-underline', 'ribbon-button-double-underline', 'fore-color-icon', 'ribbon-button-orientation', 'ribbon-button-wraptext',
  'ribbon-button-commastyle', 'ribbon-button-percentstyle', 'back-color-icon', 'ribbon-button-formatPainter'];

describe('supervisor Home icon redraw', () => {
  it('renders every redrawn icon as vector paths on the 32-unit grid (no text nodes)', () => {
    for (const name of redrawn) {
      expect(hasIcon(name), name).toBe(true);
      const html = renderToStaticMarkup(React.createElement(DesignerIcon, { className: name, size: 16 }));
      expect(html, name).toContain('viewBox="0 0 32 32"');
      expect(html, name).toMatch(/<path /);
      expect(html, name).not.toMatch(/<text/);
    }
  });
  it('double underline draws two bars and orientation keeps its orange arrow', () => {
    const du = renderToStaticMarkup(React.createElement(DesignerIcon, { className: 'ribbon-button-double-underline', size: 16 }));
    expect(du).toContain('M6.5 23.5H25.5V25.3H6.5ZM6.5 27.8H25.5V29.6H6.5Z');
    const or = renderToStaticMarkup(React.createElement(DesignerIcon, { className: 'ribbon-button-orientation', size: 16 }));
    expect(or).toContain('fill="var(--designer-icon-warning)"');
  });
  it('records the font licence and draws the font-size caret like the font-name caret', () => {
    const src = fs.readFileSync(resolve(process.cwd(), 'lib/icons.tsx'), 'utf8');
    expect(src).toContain('Copyright 2013 The Carlito Project Authors');
    expect(src).toContain('SIL Open Font License 1.1');
    const css = fs.readFileSync(resolve(process.cwd(), 'lib/styles.css'), 'utf8');
    expect(css).toContain('.gc-designer-fontsize-arrow::after { border-left-width: 3px; border-right-width: 3px; border-top: 4px solid #888888; }');
  });
});

describe('supervisor serif glyph redraw (Insert Function, AutoSum, Themes)', () => {
  it('draws fx, Sigma and the Themes Aa as filled serif outlines, with the font licence recorded', () => {
    for (const name of ['ribbon-button-insertfunction', 'ribbon-button-autosum', 'ribbon-thumbnail-themes']) {
      const html = renderToStaticMarkup(React.createElement(DesignerIcon, { className: name, size: 24 }));
      const paintedOutline = name === 'ribbon-thumbnail-themes'
        ? /<path d="M[^"]+Q[^"]+" fill="#44546a"/
        : /<path d="M[^"]+Q[^"]+" fill="var\(--designer-icon-primary\)"/;
      expect(html, name).toMatch(paintedOutline);
      expect(html, name).not.toMatch(/<text/);
    }
    const themes = renderToStaticMarkup(React.createElement(DesignerIcon, { className: 'ribbon-thumbnail-themes', size: 32 }));
    for (const c of ['#4472c4', '#ed7d31', '#a5a5a5', '#ffc000', '#5b9bd5', '#70ad47']) expect(themes).toContain(c);
    const src = fs.readFileSync(resolve(process.cwd(), 'lib/icons.tsx'), 'utf8');
    expect(src).toContain('Liberation Serif outlines');
    expect(src).toContain('Copyright (c) 2012 Red Hat, Inc.; SIL Open Font License 1.1');
  });
});
