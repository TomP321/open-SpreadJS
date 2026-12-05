// @vitest-environment jsdom
/*
 * TASK 138 — Windows keyboard parity in the grid: the fixes the paired battery measured
 * (`apps/designer-compare/.probe/t138`: the same script on `?side=official` and `?side=ours`,
 * `?platform=win`, real Playwright key presses on the focused canvas). One test per fix; each
 * cites the battery key it reproduces and the live probe that explains it.
 *  - `e-type-group-commit` / `e-type-sci-commit`: the automatic number format the trial caches on
 *    a typed value follows the CURRENT culture's separators (`1,234` → `#,##0`), and a scientific
 *    text needs no fraction (`1E+05` → `0.00E+00`).
 *  - `f-ctrl-b` / `e-type-*-commit`: the trial's style serializer writes the `name` and
 *    `fontForColumnWidth` members of every style record it emits — own keys whose value is
 *    `undefined` (`.probe/t138/probe3.cjs`).
 *  - `e-ctrl-d` / `e-ctrl-r` / `e-ctrl-d-bold`: the fill copies the source cell's RESOLVED style
 *    onto the target, so an inherited row/column style under the target is overwritten.
 *  - `n-ctrl-page-down` / `n-ctrl-page-up`: the sheet-switch KEYS fire no ActiveSheet pair.
 *  - `n-page-down` / `n-page-up-moves` / `n-frz-page-down` (+ `.probe/t138/probe5.cjs`): the page
 *    is counted in VISIBLE rows but travelled in ROW INDICES (unfrozen).
 *  - `.probe/t138/probe6.cjs`: `showCell(row, col)` without positions top-left-aligns.
 *  - `e-type-formula-commit`: a formula commit announces the evaluation (`RangeChanged` action=6)
 *    BEFORE the write's `CellChanged` (the trial flushes per cell; only the VALUE commit batches
 *    the queue around the write).
 *  - `e-ctrl-d-formula`: a fill of formula cells announces `CellChanged → RangeChanged(1×1)`
 *    TWICE per target — a per-cell evaluation flush plus a second evaluation round.
 *  - `n-ctrl-page-down`: the area `defaultDataNode` records materialize in `toJSON()` only when
 *    the sheet's view first renders, and they keep the style record's `name`/`fontForColumnWidth`
 *    members (like every style record the trial emits).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

interface CellJson {
  value?: unknown;
  style?: Record<string, unknown>;
}
interface SheetJson {
  data?: { dataTable?: Record<string, Record<string, CellJson>> };
}
type AnySheet = {
  name(): string;
  toJSON(): SheetJson;
  getText(row: number, col: number): string;
  setValue(row: number, col: number, value: unknown): void;
  setFormula(row: number, col: number, formula: string | null): void;
  setStyle(row: number, col: number, style: unknown, area?: number): void;
  getStyle(row: number, col: number): { fontWeight?: string };
  getActualStyle(
    row: number,
    col: number,
  ): { hAlign?: number; vAlign?: number; imeMode?: number; themeFont?: string };
  getActiveRowIndex(): number;
  setActiveCell(row: number, col: number): void;
  setSelection(
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
  ): void;
  setRowVisible(row: number, visible: boolean, area?: number): void;
  setRowCount(rows: number): void;
  setColumnCount(cols: number): void;
  showRow(row: number, position?: number): void;
  showCell(row: number, col: number): void;
  getViewportTopRow(area: number): number;
  getViewportLeftColumn(area: number): number;
  bind(event: unknown, handler: (_sender: unknown, e: unknown) => void): void;
};
type AnyWorkbook = {
  addSheet(index: number): void;
  getSheet(index: number): AnySheet;
  getActiveSheetIndex(): number;
  setActiveSheetIndex(index: number): void;
  toJSON(): unknown;
  commandManager(): { execute(options: unknown): unknown };
  bind(event: unknown, handler: () => void): void;
};
type View = {
  workbook: AnyWorkbook;
  sheet: AnySheet;
  view: {
    root: HTMLElement;
    layout(): void;
    computeSlots(): void;
    viewHeight: number;
    headerHeight: number;
  };
};

const { Workbook, Style, Events, SheetArea } = GC.Spread.Sheets;
const proto = Element.prototype as unknown as Record<string, unknown>;
proto.setPointerCapture ??= () => {};
proto.releasePointerCapture ??= () => {};
proto.hasPointerCapture ??= () => false;

function host(rows = 100, cols = 20, height = 400): View {
  stubCanvas2d();
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: height },
  });
  const workbook = new Workbook(element) as unknown as AnyWorkbook;
  const sheet = workbook.getSheet(0) as unknown as AnySheet;
  sheet.setRowCount(rows);
  sheet.setColumnCount(cols);
  const view = (
    workbook as unknown as { _renderer(): View['view'] | null }
  )._renderer()!;
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: height },
  });
  view.layout();
  view.computeSlots();
  return { workbook, sheet, view };
}

/** A real keydown/keyup on the focused sheet (the battery presses real keys through Playwright). */
function key(
  h: View,
  name: string,
  modifiers: { ctrlKey?: boolean; shiftKey?: boolean } = {},
): void {
  const codes: Record<string, number> = {
    PageDown: 34,
    PageUp: 33,
    Enter: 13,
    Escape: 27,
  };
  const code = codes[name] ?? name.toUpperCase().charCodeAt(0);
  h.view.root.focus();
  for (const type of ['keydown', 'keyup']) {
    const event = new KeyboardEvent(type, {
      bubbles: true,
      cancelable: true,
      key: name,
      code: name,
      shiftKey: !!modifiers.shiftKey,
      ctrlKey: !!modifiers.ctrlKey,
    });
    Object.defineProperty(event, 'keyCode', { get: () => code });
    Object.defineProperty(event, 'which', { get: () => code });
    h.view.root.dispatchEvent(event);
  }
}
const styleOf = (h: View, row: number, col: number): Record<string, unknown> =>
  (h.sheet.toJSON().data?.dataTable?.[String(row)]?.[String(col)]?.style ??
    {}) as Record<string, unknown>;
const topRow = (h: View): number => h.sheet.getViewportTopRow(1);
const place = (h: View, row: number): void => {
  h.sheet.showRow(row, 0);
  h.sheet.setActiveCell(row, 2);
  h.sheet.setSelection(row, 2, 1, 1);
};

describe("TASK 138: the typed value's automatic number format", () => {
  const commit = (
    h: View,
    row: number,
    col: number,
    value: unknown,
    text: string,
  ): void => {
    h.workbook.commandManager().execute({
      cmd: 'editCell',
      sheetName: h.sheet.name(),
      row,
      col,
      newValue: value,
      editText: text,
    });
  };

  it('`e-type-group-commit`: `1,234` caches `#,##0` (grouping, no fraction) and paints with it', () => {
    const h = host();
    commit(h, 18, 7, 1234, '1,234');
    expect(styleOf(h, 18, 7).autoFormatter).toEqual({ formatCached: '#,##0' });
    expect(h.sheet.getText(18, 7)).toBe('1,234');
  });

  it('`e-type-sci-commit`: `1E+05` caches `0.00E+00` (the text needs no fraction)', () => {
    const h = host();
    commit(h, 18, 10, 100000, '1E+05');
    expect(styleOf(h, 18, 10).autoFormatter).toEqual({
      formatCached: '0.00E+00',
    });
    expect(h.sheet.getText(18, 10)).toBe('1.00E+05');
  });
});

describe("TASK 138: the trial's style record members", () => {
  it('`f-ctrl-b`: a written style carries the `name`/`fontForColumnWidth` members', () => {
    const h = host();
    h.sheet.setStyle(1, 1, new Style({ fontWeight: 'bold' }));
    expect(Object.keys(styleOf(h, 1, 1)).sort()).toEqual([
      'font',
      'fontForColumnWidth',
      'fontWeight',
      'name',
    ]);
    // Both are value-less members: the serialised tree is unchanged for a JSON consumer.
    expect(JSON.parse(JSON.stringify(styleOf(h, 1, 1)))).toEqual({
      font: 'bold',
      fontWeight: 'bold',
    });
  });

  it('a style with no content writes no record at all', () => {
    const h = host();
    h.sheet.setStyle(4, 4, new Style());
    expect(styleOf(h, 4, 4)).toEqual({});
  });
});

describe("TASK 138: Ctrl+D / Ctrl+R copy the source's resolved style", () => {
  it('`e-ctrl-d`: the fill overwrites an inherited row style with the source alignment', () => {
    const h = host();
    const center = new Style();
    center.vAlign = 1; // VerticalAlign.center
    h.sheet.setStyle(7, -1, center);
    h.sheet.setValue(5, 0, 21);
    h.sheet.setSelection(5, 0, 3, 1);
    key(h, 'D', { ctrlKey: true });
    // `.probe/t138/probe6.cjs`: after the fill `getActualStyle(7,0).vAlign === 0` — the
    // bottom-aligned source won over the row-level center — and the target stores the resolved
    // members `hAlign`/`vAlign`/`imeMode`/`themeFont`.
    expect(h.sheet.getActualStyle(7, 0)).toMatchObject({
      hAlign: 3,
      vAlign: 0,
      imeMode: 1,
      themeFont: 'Body',
    });
    expect(styleOf(h, 7, 0)).toMatchObject({
      hAlign: 3,
      vAlign: 0,
      imeMode: 1,
      themeFont: 'Body',
    });
    expect(h.sheet.getActualStyle(6, 0).vAlign).toBe(0);
  });

  it('`e-ctrl-d-bold`: the fill announces ONE cell change per target and carries the bold over', () => {
    const h = host();
    h.sheet.setValue(5, 0, 21);
    h.sheet.setStyle(5, 0, new Style({ fontWeight: 'bold' }));
    const fired: string[] = [];
    h.sheet.bind(Events.CellChanged, (_s, e) => {
      const ev = e as { row?: number; col?: number };
      fired.push(`${ev.row},${ev.col}`);
    });
    h.sheet.setSelection(5, 0, 3, 1);
    key(h, 'D', { ctrlKey: true });
    // Measured (`.probe/t138/probe6.cjs`, where only the source carries the explicit style): the
    // fill answers `CellChanged` 6,0 then 7,0 — the style travels inside the same write, so no
    // second notification per target. (`e-ctrl-d-bold`'s extra pair belongs to the Ctrl+B over the
    // three-cell selection, not to the fill.)
    expect(fired).toEqual(['6,0', '7,0']);
    expect(h.sheet.getStyle(7, 0).fontWeight).toBe('bold');
    expect(styleOf(h, 7, 0)).toMatchObject({
      font: 'bold',
      fontWeight: 'bold',
      hAlign: 3,
      vAlign: 0,
      imeMode: 1,
      themeFont: 'Body',
    });
  });

  it('`e-ctrl-r`: a horizontal fill copies the resolved style too', () => {
    const h = host();
    const colStyle = new Style();
    colStyle.hAlign = 1; // VerticalAlign/HorizontalAlign.center — an inherited style UNDER the target
    h.sheet.setStyle(-1, 5, colStyle);
    h.sheet.setValue(5, 3, 'z');
    h.sheet.setSelection(5, 3, 1, 3);
    key(h, 'R', { ctrlKey: true });
    // The source (general align) wins over the column's center, exactly like the vertical case.
    expect(h.sheet.getActualStyle(5, 5).hAlign).toBe(3);
    expect(styleOf(h, 5, 5)).toMatchObject({
      hAlign: 3,
      vAlign: 0,
      imeMode: 1,
      themeFont: 'Body',
    });
  });
});

describe('TASK 138: the sheet-switch keys', () => {
  it('`n-ctrl-page-down`: Ctrl+PageDown switches the sheet with no ActiveSheet pair', () => {
    const h = host();
    h.workbook.addSheet(1);
    const fired: string[] = [];
    for (const name of ['ActiveSheetChanging', 'ActiveSheetChanged'] as const)
      h.workbook.bind(
        (Events as unknown as Record<string, unknown>)[name],
        () => fired.push(name),
      );
    key(h, 'PageDown', { ctrlKey: true });
    expect([h.workbook.getActiveSheetIndex(), fired]).toEqual([1, []]);
    key(h, 'PageDown', { ctrlKey: true }); // already the last sheet: nothing moves, nothing fires
    expect([h.workbook.getActiveSheetIndex(), fired]).toEqual([1, []]);
    key(h, 'PageUp', { ctrlKey: true });
    expect([h.workbook.getActiveSheetIndex(), fired]).toEqual([0, []]);
    // The public API keeps announcing the switch (TASK 134, battery `batt6`).
    h.workbook.setActiveSheetIndex(1);
    expect(fired).toEqual(['ActiveSheetChanging', 'ActiveSheetChanged']);
  });
});

describe('TASK 138: the page model', () => {
  it('`n-page-down`: a hidden row counts in the page distance, the partial row does not', () => {
    const h = host(100, 20, 600);
    h.sheet.setRowVisible(14, false, SheetArea.viewport);
    // The page measured where its span holds NO hidden row (probe5: 27 at 551 px of row area).
    place(h, 60);
    key(h, 'PageDown');
    const page = h.sheet.getActiveRowIndex() - 60;
    expect([h.sheet.getActiveRowIndex(), topRow(h)]).toEqual([
      60 + page,
      60 + page,
    ]);
    // From top 0 the hidden row 14 sits INSIDE the page, so the viewport travels one index more
    // than the rows that fit (probe5: top 0 -> 28, while top 20 -> 47 = +27).
    place(h, 0);
    key(h, 'PageDown');
    expect([h.sheet.getActiveRowIndex(), topRow(h)]).toEqual([
      page + 1,
      page + 1,
    ]);
    // Above the hidden row the page is exactly the rows that fit again, and PageUp mirrors it.
    place(h, page + 1);
    key(h, 'PageDown');
    expect([h.sheet.getActiveRowIndex(), topRow(h)]).toEqual([
      2 * page + 1,
      2 * page + 1,
    ]);
    key(h, 'PageUp');
    expect([h.sheet.getActiveRowIndex(), topRow(h)]).toEqual([
      page + 1,
      page + 1,
    ]);
  });

  it('`n-page-up-moves`: PageUp moves the active cell by the visible rows only', () => {
    const h = host(100, 20, 600);
    h.sheet.setRowVisible(14, false, SheetArea.viewport);
    place(h, 60);
    key(h, 'PageDown');
    const page = h.sheet.getActiveRowIndex() - 60; // 27 at 552 px of row area, like the battery
    // probe5 (top/active 40, 27-row page): the viewport travels one index FURTHER than the active
    // cell, because the hidden row 14 lies inside the page above it — the active crosses only the
    // VISIBLE rows of the page (40 -> viewport 12, active 13).
    place(h, 40);
    key(h, 'PageUp');
    expect([h.sheet.getActiveRowIndex(), topRow(h)]).toEqual([
      40 - page,
      40 - page - 1,
    ]);
  });
});

describe('TASK 138: showCell without positions', () => {
  it('`.probe/t138/probe6.cjs`: the cell goes to the TOP-LEFT of the viewport', () => {
    const h = host();
    h.sheet.showCell(12, 5);
    expect([
      h.sheet.getViewportTopRow(1),
      h.sheet.getViewportLeftColumn(1),
    ]).toEqual([12, 5]);
  });
});

describe('TASK 138: the formula notification order', () => {
  it('`e-type-formula-commit`: the commit announces the evaluation BEFORE the cell change', () => {
    const h = host();
    h.sheet.setValue(0, 0, 'Region');
    const fired: string[] = [];
    h.sheet.bind(Events.CellChanged, (_s, e) => {
      const ev = e as { row?: number; col?: number };
      fired.push(`CC:${ev.row},${ev.col}`);
    });
    h.sheet.bind(Events.RangeChanged, (_s, e) => {
      const ev = e as { row?: number; col?: number; action?: number };
      fired.push(`RC:${ev.row},${ev.col},${ev.action}`);
    });
    h.sheet.bind(Events.ValueChanged, () => fired.push('VC'));
    h.workbook.commandManager().execute({
      cmd: 'editCell',
      sheetName: h.sheet.name(),
      row: 18,
      col: 4,
      newValue: '=A1',
      editText: '=A1',
    });
    // Measured live (the paired battery): `EditEnd → RangeChanged(evaluateFormula) → CellChanged`.
    // Ours used to flush the formula evaluation AFTER the write's notification (the write's own
    // calc-batch suspension swallowed it); with the queue live, the flush's `RangeChanged` lands
    // first and no `ValueChanged` follows — the trial fires none for a formula commit.
    expect(fired).toEqual(['RC:18,4,6', 'CC:18,4']);
  });

  it('`e-type-commit-enter`: a VALUE commit keeps `ValueChanged` BEFORE the dependent evaluation', () => {
    const h = host();
    h.sheet.setValue(1, 1, 120); // B2
    h.sheet.setFormula(0, 4, 'SUM(B2:B5)'); // E1 depends on B2 — the dependent flushes last
    const fired: string[] = [];
    h.sheet.bind(Events.CellChanged, (_s, e) => {
      const ev = e as { row?: number; col?: number };
      fired.push(`CC:${ev.row},${ev.col}`);
    });
    h.sheet.bind(Events.RangeChanged, (_s, e) => {
      const ev = e as { row?: number; col?: number; action?: number };
      fired.push(`RC:${ev.row},${ev.col},${ev.action}`);
    });
    h.sheet.bind(Events.ValueChanged, (_s, e) => {
      const ev = e as { row?: number; col?: number };
      fired.push(`VC:${ev.row},${ev.col}`);
    });
    h.workbook.commandManager().execute({
      cmd: 'editCell',
      sheetName: h.sheet.name(),
      row: 1,
      col: 1,
      newValue: 77,
      editText: '77',
    });
    // Measured live (battery `e-type-commit-tab`/`e-type-commit-enter`, the battery run that first
    // swapped them proves the order is observable): write → `ValueChanged` → the DEPENDENT's
    // evaluation → the typed text's automatic-format record. The formula commit above must NOT
    // grow a `ValueChanged`, and this one must not move the dependent before it.
    expect(fired).toEqual(['CC:1,1', 'VC:1,1', 'RC:0,4,6', 'CC:1,1']);
  });

  it('`e-ctrl-d-formula`: the fill announces TWO evaluation rounds per formula target', () => {
    const h = host();
    h.sheet.setValue(5, 0, 21); // A6
    h.sheet.setFormula(5, 1, 'A6*2'); // B6 -> 42
    const fired: string[] = [];
    h.sheet.bind(Events.CellChanged, (_s, e) => {
      const ev = e as { row?: number; col?: number };
      fired.push(`CC:${ev.row},${ev.col}`);
    });
    h.sheet.bind(Events.RangeChanged, (_s, e) => {
      const ev = e as {
        row?: number;
        col?: number;
        rowCount?: number;
        colCount?: number;
        action?: number;
      };
      fired.push(
        `RC:${ev.row},${ev.col},${ev.rowCount}x${ev.colCount},${ev.action}`,
      );
    });
    h.sheet.setSelection(5, 1, 3, 1);
    key(h, 'D', { ctrlKey: true });
    // Measured live: per target `CellChanged → RangeChanged(evaluateFormula, 1x1) → CellChanged →
    // RangeChanged` — the trial flushes the write's calculation PER CELL (1x1, not the whole
    // column run) and announces a second evaluation round even though the value no longer moves.
    expect(fired).toEqual([
      'CC:6,1',
      'RC:6,1,1x1,6',
      'CC:6,1',
      'RC:6,1,1x1,6',
      'CC:7,1',
      'RC:7,1,1x1,6',
      'CC:7,1',
      'RC:7,1,1x1,6',
    ]);
  });
});

describe('TASK 138: the sheet default-style records materialize when the sheet is opened', () => {
  it('`n-ctrl-page-down`: a never-shown sheet serializes no `defaultDataNode`; activating it adds all three', () => {
    const h = host();
    h.workbook.addSheet(1);
    type AreaJson = { defaultDataNode?: { style?: Record<string, unknown> } };
    const json = () =>
      h.workbook.toJSON() as unknown as {
        sheets: Record<
          string,
          {
            data?: AreaJson;
            rowHeaderData?: AreaJson;
            colHeaderData?: AreaJson;
          }
        >;
      };
    const first = h.workbook.getSheet(0).name();
    const second = h.workbook.getSheet(1).name();
    // The trial (base capture): the active sheet carries its area defaults, the never-opened
    // second sheet carries NONE — the records appear only when the sheet is activated.
    expect(json().sheets[first].data?.defaultDataNode).toBeTruthy();
    expect(json().sheets[second].data?.defaultDataNode).toBeUndefined();
    expect(
      json().sheets[second].rowHeaderData?.defaultDataNode,
    ).toBeUndefined();
    // Activating the sheet materializes the records (battery: the first Ctrl+PageDown).
    h.workbook.setActiveSheetIndex(1);
    const s2 = json().sheets[second];
    for (const key of ['data', 'rowHeaderData', 'colHeaderData'] as const) {
      // The record is a full style record: the value-less `name`/`fontForColumnWidth` members the
      // trial writes on every style it emits (battery `f-ctrl-b`), plus the built-in theme font.
      expect(Object.keys(s2[key]?.defaultDataNode?.style ?? {}).sort()).toEqual(
        ['fontForColumnWidth', 'name', 'themeFont'],
      );
    }
    expect(s2.data?.defaultDataNode?.style?.themeFont).toBe('Body');
    // JSON consumers are unaffected by the value-less members (they stringify away).
    expect(JSON.parse(JSON.stringify(s2.data?.defaultDataNode))).toEqual({
      style: { themeFont: 'Body' },
    });
  });
});
