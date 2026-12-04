/* TASK 111: the Find and Replace dialog grows on the Replace tab (trial-measured:
 * Find tab 508x205 collapsed / 508x265 with options / 508x481 with results;
 * Replace tab 527x241 / 527x301 / 527x517). The dialog root exposes the active
 * tab as `data-active-tab` so the stylesheet can key the size off it. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const css = readFileSync(fileURLToPath(new URL('../lib/styles.css', import.meta.url)), 'utf8');

describe('Find and Replace per-tab dialog size (TASK 111)', () => {
  it('exposes the active tab on the dialog root (ModelessDialogFrame)', async () => {
    const src = readFileSync(fileURLToPath(new URL('../lib/dialogs/ModelessDialogFrame.tsx', import.meta.url)), 'utf8');
    expect(src).toMatch(/data-active-tab=\{activeTab\}/);
  });

  it('grows the dialog on the Replace tab in the stylesheet', () => {
    expect(css).toMatch(/\.gc-designer-dialog\[data-template="findDialogTemplate"\]\[data-active-tab="replace"\]\s*\{[^}]*width:\s*527px[^}]*height:\s*241px/);
    expect(css).toMatch(/findDialogTemplate"\]\[data-active-tab="replace"\]:has\(\.gc-find-options\)\s*\{[^}]*height:\s*301px/);
    expect(css).toMatch(/findDialogTemplate"\]\[data-active-tab="replace"\]:has\(\.gc-find-results-section\)\s*\{[^}]*height:\s*517px/);
  });

  it('keeps the Find tab sizes from TASK 68', () => {
    expect(css).toMatch(/\.gc-designer-dialog\[data-template="findDialogTemplate"\]\s*\{[^}]*width:\s*508px[^}]*height:\s*205px/);
    expect(css).toMatch(/findDialogTemplate"\]:has\(\.gc-find-options\)\s*\{[^}]*height:\s*265px/);
    expect(css).toMatch(/findDialogTemplate"\]:has\(\.gc-find-results-section\)\s*\{[^}]*height:\s*481px/);
  });
});
