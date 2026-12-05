// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 142 — Firefox on Windows parity re-runs of the TASK 132-139 batteries.
 * Battery key `ui-excel-paste` (TASK 136 clipboard battery, Firefox dump): pasting an Excel-made
 * HTML table WITHOUT a `<style>` block, the trial takes the cell font from the ENGINE default:
 * Chromium answers `'Times New Roman'` (quoted), Firefox answers the generic `serif` (unquoted).
 * We used to hard-code the Chromium answer; the family is now measured from the engine, and the
 * trial's quoting rule (quotes only for names with spaces) is reproduced.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { parseExcelHtml } from '../lib/features/paste-excel.ts';

const NO_STYLE_HTML =
  '<html><body><table><tr><td>pp1</td><td>pp2</td></tr><tr><td>pp3</td><td>pp4</td></tr></table></body></html>';

function stubEngineFontFamily(family: string): void {
  vi.spyOn(window, 'getComputedStyle').mockImplementation(
    () => ({ fontFamily: family }) as unknown as CSSStyleDeclaration,
  );
}

describe('TASK 142 Excel-paste fallback font follows the engine (battery ui-excel-paste)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('Firefox reports the generic default: 16 px serif, unquoted (ui-excel-paste, Firefox)', () => {
    stubEngineFontFamily('serif');
    const cells = parseExcelHtml(NO_STYLE_HTML)!;
    const style = cells[0][0].style as any;
    expect(style.font).toBe('16px serif');
  });

  it('Chromium reports the concrete default: 16 px quoted Times New Roman (ui-excel-paste, Chromium)', () => {
    stubEngineFontFamily('Times New Roman');
    const cells = parseExcelHtml(NO_STYLE_HTML)!;
    const style = cells[0][0].style as any;
    expect(style.font).toBe("16px 'Times New Roman'");
  });

  it('an explicit class font-family still wins over the engine default (ui-excel-paste)', () => {
    stubEngineFontFamily('serif');
    const html =
      '<html><head><style>.s1{font-family:Arial;}</style></head><body><table><tr><td class=s1>x</td></tr></table></body></html>';
    const cells = parseExcelHtml(html)!;
    expect((cells[0][0].style as any).font).toContain('Arial');
  });
});
