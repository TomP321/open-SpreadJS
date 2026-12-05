/*
 * TASK 155 (round 4) — the items the supervisor's side-by-side sweep measured on the official
 * 19.2.5 Designer and that needed interaction/rendering work:
 *  - item 2: formula building by POINTING — SHIFT+click EXTENDS the reference just pointed
 *    (probe `.probe/t155/ui4.json` `point_after_click`/`point_after_shiftclick`, trial formula bar
 *    `=SUM(C2` then `=SUM(C2:C4`); the same steps are also reproduced in
 *    `.probe/t155/ui-fill.mjs` on both sides).
 *  - item 5: number formats — the scaling commas, the literal head minus plus the sign, the
 *    conditional-section fallback, and the `tt`/`t` meridiem tokens (probes `d-trial.json`
 *    `formats2`, `so4.json` `time_formats`/`condition_sections`, `m-trial.json` `frac_m`,
 *    `g-trial.json` `fraction_matrix`).
 *  - item 6: row-filter buttons of an API-created HideRowFilter whose range starts below row 0 are
 *    painted in SHEET row r-1, the menu is titled with that row's text and `(Blanks)` is listed
 *    last (probe `.probe/t155/shots/probeB-menu-official.png`, trial
 *    `Clear Filter From "Two"` / `Five, Three, (Blanks)`).
 */
// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';
import { filterMenu } from '../lib/features/filter-menu.ts';

const { Workbook, Range, Style } = GC.Spread.Sheets;
const SS = GC.Spread.Sheets;
type Sheet = InstanceType<typeof GC.Spread.Sheets.Worksheet>;

const proto = Element.prototype as unknown as Record<string, unknown>;
proto.setPointerCapture ??= () => {};
proto.releasePointerCapture ??= () => {};
proto.hasPointerCapture ??= () => false;

interface View {
  workbook: InstanceType<typeof Workbook>;
  sheet: Sheet;
  view: {
    root: HTMLElement;
    overlay: HTMLElement;
    editor: HTMLTextAreaElement;
    interaction: {
      startEdit(selectAll?: boolean, defaultText?: string): void;
      endEdit(cancel?: boolean): boolean;
      openFilter(...args: unknown[]): void;
    };
    layout(): void;
    computeSlots(): void;
    rows: { index: number; position: number; size: number }[];
    cols: { index: number; position: number; size: number }[];
    headerHeight: number;
    rowGutter: number;
    cellRect(
      row: number,
      col: number,
    ): { x: number; y: number; width: number; height: number };
    filterButtonHit(x: number, y: number): { kind: string; col: number } | null;
  };
}

function host(width = 600, height = 400): View {
  stubCanvas2d();
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: width },
    clientHeight: { configurable: true, value: height },
  });
  const workbook = new Workbook(element);
  const sheet = workbook.getActiveSheet();
  const view = (
    workbook as unknown as { _renderer(): View['view'] | null }
  )._renderer()!;
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: width },
    clientHeight: { configurable: true, value: height },
  });
  view.layout();
  view.computeSlots();
  return { workbook, sheet, view };
}

/** jsdom has no PointerEvent: build the shape the grid handlers read (TASK 110 recipe). */
function press(
  target: EventTarget,
  x: number,
  y: number,
  shiftKey = false,
): void {
  for (const type of ['pointerdown', 'pointerup']) {
    const event = new Event(type, {
      bubbles: true,
      cancelable: true,
    }) as Event & Record<string, unknown>;
    Object.assign(event, {
      clientX: x,
      clientY: y,
      pointerId: 1,
      button: 0,
      buttons: type === 'pointerdown' ? 1 : 0,
      shiftKey,
      metaKey: false,
      ctrlKey: false,
      pointerType: 'mouse',
    });
    target.dispatchEvent(event);
  }
}
const center = (
  view: View['view'],
  row: number,
  col: number,
): [number, number] => {
  const cell = view.cellRect(row, col);
  return [cell.x + cell.width / 2, cell.y + cell.height / 2];
};

/* ------------------------------------------------------------------ item 2 */

describe('TASK 155 item 2: SHIFT+click extends the pointed formula reference', () => {
  // Trial (`.probe/t155/ui4.json`, real mouse on `?side=official`): type `=SUM(` in J4, click C2 →
  // formula bar `=SUM(C2`; SHIFT+click C4 → `=SUM(C2:C4` (the range extends from the anchor).
  it('extends the reference from the cell just clicked to the SHIFT+clicked cell', () => {
    const { sheet, view } = host();
    sheet.setArray(1, 2, [[3], [4], [5]]);
    sheet.setActiveCell(3, 9);
    sheet.setSelection(3, 9, 1, 1);
    view.root.focus();
    view.interaction.startEdit(false, '=SUM(');
    press(view.overlay, ...center(view, 1, 2));
    expect(view.editor.value, 'the plain click points C2').toBe('=SUM(C2');
    press(view.overlay, ...center(view, 3, 2), true);
    expect(view.editor.value, 'SHIFT+click extends C2 to C2:C4').toBe(
      '=SUM(C2:C4',
    );
    view.editor.value += ')';
    view.interaction.endEdit();
    expect(sheet.getFormula(3, 9)).toBe('SUM(C2:C4)');
    expect(sheet.getValue(3, 9)).toBe(12);
  });

  it('a second plain click REPLACES the reference (the trial keeps them separate)', () => {
    const { sheet, view } = host();
    sheet.setArray(1, 2, [[3], [4], [5]]);
    sheet.setActiveCell(3, 9);
    sheet.setSelection(3, 9, 1, 1);
    view.root.focus();
    view.interaction.startEdit(false, '=SUM(');
    press(view.overlay, ...center(view, 1, 2));
    press(view.overlay, ...center(view, 3, 2));
    expect(view.editor.value).toBe('=SUM(C4');
    view.interaction.endEdit(true);
  });
});

/* ------------------------------------------------------------------ item 5 */

describe('TASK 155 item 5: scaling commas, literal minus, conditional sections, meridiem', () => {
  const text = (format: string, value: unknown): string => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(0, 0, value);
    sh.setFormatter(0, 0, format);
    return sh.getText(0, 0);
  };

  it('a comma touching the last placeholder scales the value (trial `formats2`/`scaling2`)', () => {
    const cases: [string, number, string][] = [
      ['#,##0,"K"', 1234, '1K'],
      ['#,##0,"K"', 1234.5, '1K'],
      ['#,##0,"K"', 999, '1K'],
      ['#,##0,"K"', 1234567, '1,235K'],
      ['#,##0,"K"', 999999, '1,000K'],
      ['#,##0,"K"', 12345, '12K'],
      ['#,##0,"K"', -1234, '-1K'],
      ['#,##0,"K"', 0.5, '0K'],
      ['#,##0,"K,"', 1234567, '1,235K,'],
      ['#,##0,,"M"', 1234, '0M'],
      ['#,##0,,"M"', 1234567, '1M'],
      ['0.0,,"M"', 1234567, '1.2M'],
      ['0.0,,"M"', 1234, '0.0M'],
      ['#,##0.0,"K"', 1234567, '1,234.6K'],
      ['0.0,"K"', 1234, '1.2K'],
      ['0,"k"', 1234, '1k'],
      ['#,"K"', 1234, '1K'],
      ['#,##0,,,"G"', 1234500000, '1G'],
      ['0.0,,,"G"', 1234, '0.0G'],
      ['#,##0,,,"M"', 12345678901234, '12,346M'],
      ['#,##0.00,,', 1234.5, '0.00'],
      ['#,##0,', 1234.5, '1'],
      ['#,##0.00,', 1234, '1.23'],
      ['#,##0,"K0"', 1234, '1K0'],
      ['"X"#,##0,"K"', 1234, 'X1K'],
      ['#,##0,K', 1234, '1K'],
    ];
    for (const [format, value, expected] of cases)
      expect(text(format, value), `${value} |${format}|`).toBe(expected);
  });

  it('a literal head minus is text: it prints for BOTH signs and the sign adds to it', () => {
    const cases: [string, number, string][] = [
      ['[Red]-#,##0.00', -1234.5, '--1,234.50'],
      ['[Red]-#,##0.00', 1234.5, '-1,234.50'],
      ['-#,##0.00', -1234.5, '--1,234.50'],
      ['-#,##0.00', 1234.5, '-1,234.50'],
      ['[Red]-0', -5, '--5'],
      ['-0', 0, '-0'],
      ['[Red]-#,##0.00;[Blue]0.00', -1234.5, '1234.50'],
      ['"-"#,##0.00', 1234.5, '-1,234.50'],
    ];
    for (const [format, value, expected] of cases)
      expect(text(format, value), `${value} |${format}|`).toBe(expected);
  });

  it('a conditional code that matches nothing falls back like the trial (`so4` `condition_sections`)', () => {
    const cases: [string, number, string][] = [
      ['[=5]"five"', 6, 'five'],
      ['[>1000]-#,##0.00', -1234.5, '--1,234.50'],
      ['[>1000]0;[<0]0', 5, '5'],
      ['[>1000]0;[<0]0', -5, '5'],
      ['[>1000]0;[<0]0', 1500, '1500'],
      ['[>1000]"A";[<0]"B"', 5, '5'],
      ['[>1000]"A";[<0]"B"', -5, 'B'],
      ['[>1000]0;[Red]-0', -1234.5, '--1235'],
    ];
    for (const [format, value, expected] of cases)
      expect(text(format, value), `${value} |${format}|`).toBe(expected);
  });

  it('the `tt`/`t` meridiem follows the hour token it sits next to (`so4` `time_formats`)', () => {
    const at = (h: number, mi = 0, sec = 0) =>
      new Date(1899, 11, 30, h, mi, sec);
    const cases: [string, Date, string][] = [
      ['h:mm tt', at(22, 30), '10:30 PM'],
      ['h:mm tt', at(3, 45), '3:45 AM'],
      ['h:mm tt', at(12, 0), '12:00 PM'],
      ['h:mm tt', at(0, 5), '12:05 AM'],
      ['hh:mm tt', at(22, 30), '10:30 PM'],
      ['h:mm:ss tt', at(22, 30, 7), '10:30:07 PM'],
      ['h:mm t', at(22, 30), '10:30 P'],
      ['tt', at(22, 30), 'tt'],
      ['t', at(22, 30), 't'],
      ['H:mm tt', at(22, 30), '22:30 PM'],
      ['HH:mm tt', at(22, 30), '22:30 PM'],
      ['m:ss tt', at(22, 30, 7), '30:07 PM'],
      ['h:mm tt;h:mm', at(22, 30), '10:30 PM'],
      ['"h:mm tt"', at(22, 30), 'h:mm tt'],
    ];
    for (const [format, value, expected] of cases)
      expect(
        text(format, value),
        `|${format}| @ ${value.getHours()}:${value.getMinutes()}`,
      ).toBe(expected);
  });

  it('the date-time pair keeps the culture date and the 12-hour time (`M/d/yyyy h:mm tt`)', () => {
    expect(text('M/d/yyyy h:mm tt', new Date(2024, 0, 2, 22, 30))).toBe(
      '1/2/2024 10:30 PM',
    );
  });

  it("the `?/?` family renders the trial's fractions and padding (trial `frac_m`/`fraction_matrix`)", () => {
    const cases: [string, number, string][] = [
      ['# ?/?', 0.333333, '1/3'],
      ['?/?', 0.333333, '1/3'],
      ['# ??/??', 0.333333, ' 1/3 '],
      ['??/??', 0.333333, ' 1/3 '],
      ['??/??', 0.5, ' 1/2 '],
      ['??/??', -0.5, ' 1/2 '],
      ['?/?', 0.1, '1/9'],
      ['# ?/?', 1.03, '1    '],
      ['# ??/??', 0.0625, ' 1/16'],
      ['# ?/??', 0.2, '1/5 '],
      ['?? ?/?', 0.5, '   1/2'],
      ['?? ?/?', 2.5, ' 2 1/2'],
      ['# ?/8', 0.1, '1/8'],
      ['# ?/?', 2.06, '2 1/9'],
    ];
    for (const [format, value, expected] of cases)
      expect(text(format, value), `${value} |${format}|`).toBe(expected);
  });
});

/* ------------------------------------------------------------------ item 6 */

describe('TASK 155 item 6: filter buttons of a row filter that starts below row 0', () => {
  const seed = (sheet: Sheet): void => {
    ['HdrA', 'One', 'Two', 'Three', null, 'Five'].forEach((value, row) =>
      sheet.setValue(row, 0, value),
    );
    ['HdrB', 11, 22, 33, 44, 55].forEach((value, row) =>
      sheet.setValue(row, 1, value),
    );
  };

  it('the buttons live in sheet row r-1 and the column header stays clean', () => {
    const { sheet, view } = host();
    seed(sheet);
    sheet.rowFilter(new SS.Filter.HideRowFilter(new Range(3, 0, 3, 2)));
    const slot = view.rows.find((row) => row.index === 2)!;
    const col = view.cols.find((c) => c.index === 0)!;
    const hit = view.filterButtonHit(
      col.position + col.size - 9,
      slot.position + slot.size - 9,
    );
    expect(hit, 'the button box of column A sits in row 2').toMatchObject({
      kind: 'sheet',
      col: 0,
    });
    expect(
      view.filterButtonHit(col.position + col.size - 9, 5),
      'the column header has no button',
    ).toBeNull();
  });

  it('a filter that starts at row 0 keeps its buttons in the column header (the control case)', () => {
    const { sheet, view } = host();
    seed(sheet);
    sheet.rowFilter(new SS.Filter.HideRowFilter(new Range(0, 0, 5, 2)));
    const col = view.cols.find((c) => c.index === 0)!;
    expect(view.filterButtonHit(col.position + col.size - 9, 5)).toMatchObject({
      kind: 'sheet',
      col: 0,
    });
  });

  it("the menu opens under the button row and is titled with that row's text", () => {
    const { sheet, view } = host();
    seed(sheet);
    sheet.rowFilter(new SS.Filter.HideRowFilter(new Range(3, 0, 3, 2)));
    const slot = view.rows.find((row) => row.index === 2)!;
    const col = view.cols.find((c) => c.index === 0)!;
    press(
      view.overlay,
      col.position + col.size - 9,
      slot.position + slot.size - 9,
    );
    const menu = document.querySelector('.sheetsmith-filter-menu');
    expect(menu, 'the click on the row-2 button opened the menu').toBeTruthy();
    expect(menu!.getAttribute('aria-label')).toBe('Filter Two');
    const clear = [...menu!.querySelectorAll('button')].find((b) =>
      /Clear Filter/.test(b.textContent || ''),
    );
    expect(clear?.textContent).toBe('Clear Filter From "Two"');
    menu!.remove();
  });

  it('the value list keeps `(Blanks)` last (trial: Five, Three, (Blanks))', async () => {
    const wb = new Workbook(),
      sheet = wb.getSheet(0);
    ['HdrA', 'One', 'Two', 'Three', null, 'Five'].forEach((value, row) =>
      sheet.setValue(row, 0, value),
    );
    const filter = new SS.Filter.HideRowFilter(new Range(3, 0, 3, 1));
    sheet.rowFilter(filter);
    // Record what the checklist canvas paints, in paint order.
    const painted: string[] = [];
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      id?: string,
    ) {
      if (id !== '2d') return null;
      const target: Record<string, unknown> = { canvas: this };
      return new Proxy(target, {
        get: (t, prop) => {
          if (typeof prop === 'symbol') return undefined;
          if (prop in t) return t[prop as string];
          if (prop === 'measureText')
            return (value: unknown) => ({ width: String(value).length * 7 });
          if (prop === 'fillText')
            return (value: unknown) => {
              painted.push(String(value));
            };
          return (...args: unknown[]) => void args;
        },
        set: (t, prop, value) => {
          (t as Record<string, unknown>)[prop as string] = value;
          return true;
        },
      }) as unknown as CanvasRenderingContext2D;
    } as unknown as HTMLCanvasElement['getContext'];
    const root = filterMenu(
      sheet,
      filter,
      0,
      'Two',
      () => undefined,
      (element) => document.body.append(element),
    );
    document.body.append(root);
    await new Promise((resolve) =>
      requestAnimationFrame(() => resolve(undefined)),
    );
    HTMLCanvasElement.prototype.getContext = original;
    const order = [
      ...new Set(
        painted.filter((value) =>
          ['Three', 'Five', '(Blanks)'].includes(value),
        ),
      ),
    ];
    expect(order).toEqual(['Five', 'Three', '(Blanks)']);
    root.remove();
  });
});

/* keep `Style` referenced for the sheet-level style helpers used above */
void Style;
