/* Dialog close button hover (reported by the user 2026-11-30). Measured on the official Designer (black-box, Playwright,
 * `?side=official&platform=win`, mouse over the 35x34 close button of Format Cells / Insert Function / Name Manager /
 * Data Validation): background rgb(255, 0, 0), glyph colour rgb(255, 255, 255), border-radius 0 8px 0 0.
 * jsdom has no cascade for :hover, so the test pins the rule and that it out-ranks the Format Cells background rule. */
import fs from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = fs.readFileSync(resolve(process.cwd(), 'lib/styles.css'), 'utf8');
const minified = fs.readFileSync(resolve(process.cwd(), 'styles/gc.spread.sheets.designer.min.css'), 'utf8');

describe('dialog close button hover (official: red with a white X)', () => {
  it('turns the close button red with a white glyph in the light theme', () => {
    const rule = css.match(/\.gc-designer-container:not\(\[data-theme="dark"\]\) \.gc-designer-dialog \.gc-dialog-close:hover,[^{]*\{([^}]*)\}/);
    expect(rule).not.toBeNull();
    const body = rule![1];
    expect(body).toMatch(/background:\s*#ff0000/);
    expect(body).toMatch(/color:\s*#ffffff/);
    expect(body).toMatch(/border-radius:\s*0 8px 0 0/);
  });

  it('applies to message boxes too and is shipped in the built stylesheet', () => {
    expect(css).toContain('.gc-designer-container:not([data-theme="dark"]) .gc-messagebox .gc-dialog-close:hover');
    expect(minified.replace(/\s+/g, ' ')).toContain('.gc-dialog-close:hover');
    expect(minified).toMatch(/#ff0000/i);
  });

  it('out-ranks the Format Cells close-button background rule (specificity 0,5,0 > 0,3,0)', () => {
    // `.gc-designer-dialog[data-template="formatDialogTemplate"] .gc-dialog-close` sets `background: #fff`; the hover rule has
    // five class/attribute/pseudo-class parts against its three, so the red wins in Format Cells as well.
    expect(css).toContain('.gc-designer-dialog[data-template="formatDialogTemplate"] .gc-dialog-close { display: flex;');
  });
});

describe('dialog close button geometry (official: 35x34 in the corner, 10px glyph, bolder on hover)', () => {
  it('puts every dialog close button in the header corner at the official size', () => {
    const rule = css.match(/\n\.gc-designer-dialog \.gc-dialog-close \{([^}]*)\}/);
    expect(rule).not.toBeNull();
    const body = rule![1];
    for (const decl of ['width: 35px', 'height: 34px', 'right: 0', 'top: 0', 'border-radius: 0 8px 0 0']) expect(body).toContain(decl);
  });
  it('draws the X at the official 10px span and bolder on hover', () => {
    expect(css).toContain('.gc-designer-dialog .gc-dialog-close svg { width: 20px; height: 20px; }');
    expect(css).toMatch(/\.gc-dialog-close:hover svg path \{ stroke-width: 1\.6; \}/);
  });
});
