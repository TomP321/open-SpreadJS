// @vitest-environment jsdom
/*
 * TASK 130 — screen-reader (NVDA / Narrator) support for the grid, measured on the
 * official SpreadJS 19.2.5 trial through its public API (black-box).
 *
 * Measured official behaviour (en-US):
 *   - the focusable host is an unnamed generic element: no role=grid, no aria-label;
 *   - with the documented `enableAccessibility` option, the cell-editor element carries
 *     `role=textbox aria-multiline=false` and an `aria-label` with the announced text:
 *       "cell B2 has value 120, " / "cell B4 " / "cell F2 has value 570, has formula =SUM(B2:E2), "
 *   - in the it-IT culture the words stay English, only the value follows the culture:
 *     "cell C2 has value 1,5, ";
 *   - cell altText replaces the value/formula parts, {value} = raw, {formatted} = culture text;
 *   - navigation and edit-commit both re-announce.
 * This task additionally mirrors the announced text into an aria-live=polite region, because
 * aria-label mutations on the editor are not reliably announced by the screen readers.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { CultureManager } = GC.Spread.Common;

// jsdom has no 2D backend: stub it the way the DOM feature tests do, so a host
// workbook gets its renderer and the real editing path runs.
(globalThis as Record<string, unknown>).CanvasRenderingContext2D ??= class {};
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value() {
    return new Proxy(
      {},
      {
        get: (t, k: string) => {
          if (k in t) return (t as Record<string, unknown>)[k];
          if (k === 'measureText')
            return (s: unknown) => ({ width: String(s).length * 6 });
          if (k === 'createLinearGradient' || k === 'createRadialGradient')
            return () => ({ addColorStop: () => undefined });
          return (...a: unknown[]) => void a;
        },
        set: (t, k: string, v) => {
          (t as Record<string, unknown>)[k] = v;
          return true;
        },
      },
    );
  },
  configurable: true,
});

type WorkbookT = InstanceType<typeof GC.Spread.Sheets.Workbook>;

function makeWorkbook(options?: Record<string, unknown>): {
  workbook: WorkbookT;
  host: HTMLElement;
} {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const workbook = new GC.Spread.Sheets.Workbook(host, options as never);
  return { workbook, host };
}

const editor = (host: HTMLElement): HTMLElement =>
  host.querySelector<HTMLElement>('.gc-cell-editor')!;
const live = (host: HTMLElement): HTMLElement | null =>
  host.querySelector('[aria-live]');
const label = (host: HTMLElement): string | null =>
  editor(host).getAttribute('aria-label');

describe('TASK 130 grid accessibility host', () => {
  let workbook: WorkbookT;
  let host: HTMLElement;

  beforeEach(() => {
    CultureManager.culture('en-us');
  });
  afterEach(() => {
    workbook.destroy();
    host.remove();
    CultureManager.culture('en-us');
  });

  it('the focusable host carries no role/aria-label, as on the official (a11y off and on)', () => {
    for (const enableAccessibility of [false, true]) {
      ({ workbook, host } = makeWorkbook({ enableAccessibility }));
      const root = host.querySelector<HTMLElement>('.gc-spread-sheets')!;
      expect(root.tabIndex).toBe(0);
      expect(root.getAttribute('role')).toBeNull();
      expect(root.getAttribute('aria-label')).toBeNull();
    }
  });

  it('default (enableAccessibility off): no live region, no editor role/label — official parity', () => {
    ({ workbook, host } = makeWorkbook());
    expect(live(host)).toBeNull();
    expect(editor(host).getAttribute('role')).toBeNull();
    expect(editor(host).getAttribute('aria-label')).toBeNull();
  });

  it('enableAccessibility: editor role/label + polite live region announcing address and value', () => {
    ({ workbook, host } = makeWorkbook({ enableAccessibility: true }));
    const sheet = workbook.getActiveSheet();
    sheet.setArray(0, 0, [
      ['Region', 'Q1', 'Q2'],
      ['North', 120, 1.5],
      ['South', 90, 105],
    ]);
    expect(editor(host).getAttribute('role')).toBe('textbox');
    expect(editor(host).getAttribute('aria-multiline')).toBe('false');
    const region = live(host)!;
    expect(region.getAttribute('aria-live')).toBe('polite');
    sheet.setActiveCell(1, 1); // B2 = 120
    expect(label(host)).toBe('cell B2 has value 120, ');
    expect(region.textContent).toBe('cell B2 has value 120, ');
    sheet.setActiveCell(3, 1); // B4 empty
    expect(label(host)).toBe('cell B4 ');
    expect(region.textContent).toBe('cell B4 ');
  });

  it('formula cells append "has formula ={formula}, " (official measured text)', () => {
    ({ workbook, host } = makeWorkbook({ enableAccessibility: true }));
    const sheet = workbook.getActiveSheet();
    sheet.setValue(1, 1, 120);
    sheet.setFormula(1, 2, 'SUM(B2:B2)');
    sheet.setActiveCell(1, 2); // C2
    expect(label(host)).toBe(
      'cell C2 has value 120, has formula =SUM(B2:B2), ',
    );
  });

  it('it-IT culture: words stay English, the value follows the culture (official measured)', () => {
    CultureManager.culture('it-it');
    ({ workbook, host } = makeWorkbook({ enableAccessibility: true }));
    const sheet = workbook.getActiveSheet();
    sheet.setValue(1, 2, 1.5);
    sheet.setActiveCell(1, 2); // C2
    expect(label(host)).toBe('cell C2 has value 1,5, ');
  });

  it('altText replaces the value/formula part; {value} raw, {formatted} culture text', () => {
    CultureManager.culture('it-it');
    ({ workbook, host } = makeWorkbook({ enableAccessibility: true }));
    const sheet = workbook.getActiveSheet();
    sheet.getCell(1, 2).value(1.5).altText('Entrata {formatted} raw {value}');
    sheet.setActiveCell(1, 2);
    expect(label(host)).toBe('cell C2 Entrata 1,5 raw 1.5');
  });

  it('editing commits re-announce the new value of the edited cell (official measured)', () => {
    ({ workbook, host } = makeWorkbook({ enableAccessibility: true }));
    const sheet = workbook.getActiveSheet();
    sheet.setActiveCell(1, 1);
    expect(label(host)).toBe('cell B2 ');
    sheet.startEdit(true, '42');
    sheet.endEdit();
    expect(label(host)).toBe('cell B2 has value 42, ');
    expect(live(host)!.textContent).toBe('cell B2 has value 42, ');
  });

  it('flipping enableAccessibility on at runtime starts announcing on the next navigation', () => {
    ({ workbook, host } = makeWorkbook());
    const sheet = workbook.getActiveSheet();
    sheet.setValue(1, 1, 7);
    sheet.setActiveCell(0, 0);
    expect(live(host)).toBeNull();
    (
      workbook.options as unknown as Record<string, unknown>
    ).enableAccessibility = true;
    sheet.setActiveCell(1, 1);
    expect(editor(host).getAttribute('role')).toBe('textbox');
    expect(label(host)).toBe('cell B2 has value 7, ');
    expect(live(host)!.getAttribute('aria-live')).toBe('polite');
  });
});
