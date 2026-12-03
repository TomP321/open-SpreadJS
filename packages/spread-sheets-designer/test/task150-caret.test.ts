/**
 * TASK 150 (item 3): the ribbon dropdown caret must match the trial's measured geometry —
 * 6.5 px wide x 4 px tall with ink #888888 (ours used to be 4x4 in #444, i.e. visibly heavier).
 * The caret is a CSS border triangle in src/styles.css; the DPR2 pair probe in .probe/t150/
 * (caret.mjs) measured official 6.5x4 #888 vs ours 4x4 #696969.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('ribbon caret geometry (TASK 150)', () => {
  const css = readFileSync(new URL('../lib/styles.css', import.meta.url), 'utf8');
  const rules = [...css.matchAll(/\.gc-designer-ribbon-list-triangle::after\s*\{[^}]*\}/g)].map((m) => m[0]);
  const base = rules.find((r) => r.includes('border-top:')) ?? '';
  const task150 = rules.find((r) => r.includes('3.25px')) ?? '';

  it('draws the 6.5 px x 4 px triangle measured from the trial', () => {
    expect(task150, 'TASK 150 caret rule present').not.toBe('');
    expect(base, 'base caret rule present').not.toBe('');
    expect(base).toContain('border-top: 4px solid'); // height 4 px
    expect(task150).toContain('border-left-width: 3.25px');
    expect(task150).toContain('border-right-width: 3.25px'); // width 2x3.25 = 6.5 px
  });
  it('uses the trial caret ink #888888 (was #444 — too dark)', () => {
    expect(task150).toContain('border-top-color: #888888');
  });
});
