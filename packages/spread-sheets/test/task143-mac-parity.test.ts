// @vitest-environment jsdom
/* TASK 143 — macOS keyboard and mouse parity. The TASK 138 keyboard battery re-run with
 * `?platform=mac` (metaKey chords) and the Mac mouse battery run on both sides of
 * apps/designer-compare (dumps `.probe/t143/{k138,iso138,mouse,mouse2,keys}-*.json`); every
 * fix below has one test citing its battery key. Windows behavior stays pinned in the
 * TASK 121/138 suites — the guard tests here re-confirm the unchanged Windows answers. */
import { afterEach, describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
const {
  SelectionChanged,
  SelectionChanging,
  ActiveCellChanged,
  LeaveCell,
  EnterCell,
  ClipboardChanged,
} = GC.Spread.Sheets.Events;
stubCanvas2d();

// jsdom lacks the pointer-capture API the grid uses (same stub as task103-header-selection).
const proto = Element.prototype as Element & {
  setPointerCapture?: () => void;
  releasePointerCapture?: () => void;
  hasPointerCapture?: () => boolean;
};
proto.setPointerCapture ??= () => {};
proto.releasePointerCapture ??= () => {};
proto.hasPointerCapture ??= () => false;

const realPlatform = Object.getOwnPropertyDescriptor(
  Navigator.prototype,
  'platform',
);
function setPlatform(value: string): void {
  Object.defineProperty(navigator, 'platform', {
    configurable: true,
    get: () => value,
  });
}
afterEach(() => {
  delete (navigator as unknown as Record<string, unknown>).platform;
  if (realPlatform)
    Object.defineProperty(Navigator.prototype, 'platform', realPlatform);
});

function host() {
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 700 },
    clientHeight: { configurable: true, value: 480 },
  });
  const workbook = new Workbook(element);
  const sheet = workbook.getSheet(0);
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 5; c++) sheet.setValue(r, c, r * 10 + c);
  const view = workbook._renderer()!;
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: 700 },
    clientHeight: { configurable: true, value: 480 },
  });
  view.layout();
  view.computeSlots();
  const rowHeaderW =
    sheet.getColumnWidth(0, GC.Spread.Sheets.SheetArea.rowHeader) ?? 0;
  const colHeaderH =
    sheet.getRowHeight(0, GC.Spread.Sheets.SheetArea.colHeader) ?? 0;
  const colW = () => sheet.getColumnWidth(0) ?? 0;
  const rowH = (row: number) => sheet.getRowHeight(row) ?? 0;
  const log: string[] = [];
  for (const [name, ev] of [
    ['LeaveCell', LeaveCell],
    ['ActiveCellChanged', ActiveCellChanged],
    ['EnterCell', EnterCell],
    ['SelectionChanging', SelectionChanging],
    ['SelectionChanged', SelectionChanged],
    ['ClipboardChanged', ClipboardChanged],
  ] as const)
    sheet.bind(ev, () => {
      if (log.length < 40) log.push(name);
    });
  return {
    sheet,
    workbook,
    view,
    log,
    cellPoint: (row: number, col: number) => ({
      x: rowHeaderW + col * colW() + colW() / 2,
      y: colHeaderH + row * rowH(row) + rowH(row) / 2,
    }),
    ranges: () =>
      sheet
        .getSelections()
        .map(
          (r: {
            row: number;
            col: number;
            rowCount: number;
            colCount: number;
          }) => [r.row, r.col, r.rowCount, r.colCount],
        ),
    active: () => [sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()],
  };
}

type H = ReturnType<typeof host>;

function pressKey(root: HTMLElement, init: Record<string, unknown>): void {
  root.dispatchEvent(
    new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }),
  );
}
function click(
  h: H,
  row: number,
  col: number,
  mods: { shift?: boolean; ctrl?: boolean; meta?: boolean } = {},
): void {
  const p = h.cellPoint(row, col);
  for (const type of ['pointerdown', 'pointerup']) {
    const event = new Event(type, {
      bubbles: true,
      cancelable: true,
    }) as Event & Record<string, unknown>;
    Object.assign(event, {
      clientX: p.x,
      clientY: p.y,
      pointerId: 1,
      button: 0,
      buttons: type === 'pointerdown' ? 1 : 0,
      shiftKey: !!mods.shift,
      ctrlKey: !!mods.ctrl,
      metaKey: !!mods.meta,
      pointerType: 'mouse',
    });
    h.view.overlay.dispatchEvent(event);
  }
}

describe('TASK 143: percent chord Ctrl+Shift+5 on the Mac battery (`f-nf-percent`, `f-nf-percent-twice`)', () => {
  it('Mac: Cmd+Shift+5 is inert, the LITERAL Ctrl+Shift+5 writes 0% (official chord probes `meta-shift-5`/`ctrl-shift-5`)', () => {
    setPlatform('MacIntel');
    const h = host();
    h.sheet.setActiveCell(2, 1);
    h.sheet.setSelection(2, 1, 1, 1);
    pressKey(h.view.root, {
      key: '%',
      code: 'Digit5',
      keyCode: 53,
      metaKey: true,
      shiftKey: true,
    });
    expect(h.sheet.getFormatter(2, 1)).toBeUndefined();
    pressKey(h.view.root, {
      key: '%',
      code: 'Digit5',
      keyCode: 53,
      ctrlKey: true,
      shiftKey: true,
    });
    expect(h.sheet.getFormatter(2, 1)).toBe('0%');
  });
  it('Windows keeps its TASK 138 mapping: Ctrl+Shift+5 writes 0%, Cmd+Shift+5 is inert', () => {
    setPlatform('Win32');
    const h = host();
    h.sheet.setActiveCell(2, 1);
    h.sheet.setSelection(2, 1, 1, 1);
    pressKey(h.view.root, {
      key: '%',
      code: 'Digit5',
      keyCode: 53,
      metaKey: true,
      shiftKey: true,
    });
    expect(h.sheet.getFormatter(2, 1)).toBeUndefined();
    pressKey(h.view.root, {
      key: '%',
      code: 'Digit5',
      keyCode: 53,
      ctrlKey: true,
      shiftKey: true,
    });
    expect(h.sheet.getFormatter(2, 1)).toBe('0%');
  });
});

describe('TASK 143: Home/End chord family on the Mac battery (`s-ctrl-shift-home`, `s-ctrl-shift-end`, `n-ctrl-home`, `n-ctrl-end`)', () => {
  it('Mac: Ctrl+Shift+Home/End extend the selection; Cmd+Shift+Home/End are inert', () => {
    setPlatform('MacIntel');
    const h = host();
    h.sheet.setActiveCell(3, 5 - 1);
    h.sheet.setSelection(3, 4, 1, 1);
    pressKey(h.view.root, {
      key: 'Home',
      code: 'Home',
      keyCode: 36,
      metaKey: true,
      shiftKey: true,
    });
    pressKey(h.view.root, {
      key: 'End',
      code: 'End',
      keyCode: 35,
      metaKey: true,
      shiftKey: true,
    });
    expect(h.ranges()).toEqual([[3, 4, 1, 1]]);
    pressKey(h.view.root, {
      key: 'Home',
      code: 'Home',
      keyCode: 36,
      ctrlKey: true,
      shiftKey: true,
    });
    expect(h.ranges()).toEqual([[0, 0, 4, 5]]);
    expect(h.active()).toEqual([3, 4]);
    h.sheet.setSelection(3, 4, 1, 1);
    h.log.length = 0;
    pressKey(h.view.root, {
      key: 'End',
      code: 'End',
      keyCode: 35,
      ctrlKey: true,
      shiftKey: true,
    });
    expect(h.ranges()).toEqual([
      [3, 4, h.sheet.getRowCount() - 3, h.sheet.getColumnCount() - 4],
    ]);
    expect(h.log).toContain('SelectionChanging'); // the announced pair measured for Ctrl+Shift+End
  });
  it('Mac: Ctrl+Home jumps to A1 and Ctrl+End to the sheet last cell (probes `ctrl-home`/`ctrl-end`); Cmd+Home/End keep the platform mapping', () => {
    setPlatform('MacIntel');
    const h = host();
    h.sheet.setActiveCell(3, 4);
    h.sheet.setSelection(3, 4, 1, 1);
    pressKey(h.view.root, {
      key: 'Home',
      code: 'Home',
      keyCode: 36,
      ctrlKey: true,
    });
    expect(h.active()).toEqual([0, 0]);
    pressKey(h.view.root, {
      key: 'End',
      code: 'End',
      keyCode: 35,
      ctrlKey: true,
    });
    expect(h.active()).toEqual([
      h.sheet.getRowCount() - 1,
      h.sheet.getColumnCount() - 1,
    ]); // NOT the used range
    pressKey(h.view.root, {
      key: 'Home',
      code: 'Home',
      keyCode: 36,
      metaKey: true,
    });
    expect(h.active()).toEqual([0, 0]);
    pressKey(h.view.root, {
      key: 'End',
      code: 'End',
      keyCode: 35,
      metaKey: true,
    });
    expect(h.active()).toEqual([5, 4]); // Cmd+End -> used range end (battery `n-ctrl-end`)
  });
  it('Windows keeps its TASK 138 mapping: Ctrl+Shift+Home/End extend, Ctrl+End lands on the used range, Cmd variants inert', () => {
    setPlatform('Win32');
    const h = host();
    h.sheet.setActiveCell(3, 4);
    h.sheet.setSelection(3, 4, 1, 1);
    pressKey(h.view.root, {
      key: 'Home',
      code: 'Home',
      keyCode: 36,
      metaKey: true,
      shiftKey: true,
    });
    expect(h.ranges()).toEqual([[3, 4, 1, 1]]);
    pressKey(h.view.root, {
      key: 'Home',
      code: 'Home',
      keyCode: 36,
      ctrlKey: true,
      shiftKey: true,
    });
    expect(h.ranges()).toEqual([[0, 0, 4, 5]]);
    pressKey(h.view.root, {
      key: 'End',
      code: 'End',
      keyCode: 35,
      ctrlKey: true,
    });
    expect(h.active()).toEqual([5, 4]); // used range end on Windows (TASK 106/138)
  });
});

describe('TASK 143: Mac clipboard chords ignore the foreign Ctrl key (probe `ctrl-c`, battery `m-clip-*`)', () => {
  it('Mac: a native copy event fired by Ctrl+C announces nothing; Cmd+C copies', () => {
    setPlatform('MacIntel');
    const h = host();
    h.sheet.setActiveCell(1, 1);
    h.sheet.setSelection(1, 1, 1, 1);
    const foreign = new Event('copy', {
      bubbles: true,
      cancelable: true,
    }) as ClipboardEvent;
    Object.assign(foreign, {
      ctrlKey: true,
      metaKey: false,
      clipboardData: { setData: () => undefined, getData: () => '', types: [] },
    });
    h.view.root.dispatchEvent(foreign);
    expect(h.log.filter((e) => e === 'ClipboardChanged').length).toBe(0);
    const native = new Event('copy', {
      bubbles: true,
      cancelable: true,
    }) as ClipboardEvent;
    Object.assign(native, {
      ctrlKey: false,
      metaKey: true,
      clipboardData: { setData: () => undefined, getData: () => '', types: [] },
    });
    h.view.root.dispatchEvent(native);
    expect(h.log.filter((e) => e === 'ClipboardChanged').length).toBe(1);
  });
  it('Windows: the plain and Ctrl copy events keep flowing (TASK 110/136 path untouched)', () => {
    setPlatform('Win32');
    const h = host();
    h.sheet.setActiveCell(1, 1);
    h.sheet.setSelection(1, 1, 1, 1);
    const ctrlCopy = new Event('copy', {
      bubbles: true,
      cancelable: true,
    }) as ClipboardEvent;
    Object.assign(ctrlCopy, {
      ctrlKey: true,
      metaKey: false,
      clipboardData: { setData: () => undefined, getData: () => '', types: [] },
    });
    h.view.root.dispatchEvent(ctrlCopy);
    expect(h.log.filter((e) => e === 'ClipboardChanged').length).toBe(1);
  });
});

describe('TASK 143: Mac mouse gestures (`m-ctrlclick-menu`, `m-ctrl-drag`, `m-cmdclick-add-p2`, `m-cmdclick-deselect`, `m-rightclick`)', () => {
  it('Mac: Ctrl+click is completely inert — no selection change, no events, no menu', () => {
    setPlatform('MacIntel');
    const h = host();
    click(h, 0, 0);
    h.log.length = 0;
    click(h, 3, 3, { ctrl: true });
    expect(h.ranges()).toEqual([[0, 0, 1, 1]]);
    expect(h.active()).toEqual([0, 0]);
    expect(h.log).toEqual([]);
    expect(document.querySelector('.gc-contextmenu')).toBe(null);
  });
  it('Mac: Cmd+click adds an independent range and announces the click trio BEFORE the selection pair', () => {
    setPlatform('MacIntel');
    const h = host();
    click(h, 0, 0);
    h.log.length = 0;
    click(h, 3, 3, { meta: true });
    expect(h.ranges()).toEqual([
      [0, 0, 1, 1],
      [3, 3, 1, 1],
    ]);
    expect(h.active()).toEqual([3, 3]);
    expect(h.log).toEqual([
      'LeaveCell',
      'ActiveCellChanged',
      'EnterCell',
      'SelectionChanging',
      'SelectionChanged',
    ]);
  });
  it('Mac: Cmd+click on a picked range deselects it, moves the active cell to the last remaining range, announces ActiveCellChanged + SelectionChanged only', () => {
    setPlatform('MacIntel');
    const h = host();
    click(h, 0, 0);
    click(h, 3, 3, { meta: true });
    h.log.length = 0;
    click(h, 3, 3, { meta: true });
    expect(h.ranges()).toEqual([[0, 0, 1, 1]]);
    expect(h.active()).toEqual([0, 0]);
    expect(h.log).toEqual(['ActiveCellChanged', 'SelectionChanged']);
  });
  it('Windows keeps its Ctrl+click multi behavior (pair only, no trio)', () => {
    setPlatform('Win32');
    const h = host();
    click(h, 0, 0);
    h.log.length = 0;
    click(h, 3, 3, { ctrl: true });
    expect(h.ranges()).toEqual([
      [0, 0, 1, 1],
      [3, 3, 1, 1],
    ]);
    expect(h.log).toEqual(['SelectionChanging', 'SelectionChanged']);
  });
  it('right-click selection change runs EnterCell BEFORE the selection pair on both platforms', () => {
    for (const platform of ['MacIntel', 'Win32']) {
      setPlatform(platform);
      const h = host();
      click(h, 0, 0);
      h.log.length = 0;
      const p = h.cellPoint(3, 3);
      const event = new Event('contextmenu', {
        bubbles: true,
        cancelable: true,
      }) as Event & Record<string, unknown>;
      Object.assign(event, {
        clientX: p.x,
        clientY: p.y,
        button: 2,
        buttons: 2,
        shiftKey: false,
        ctrlKey: false,
        metaKey: false,
      });
      h.view.root.dispatchEvent(event);
      expect(h.log, platform).toEqual([
        'LeaveCell',
        'ActiveCellChanged',
        'EnterCell',
        'SelectionChanging',
        'SelectionChanged',
      ]);
      (
        h.workbook.getSheet(0) as unknown as {
          _view?: { interaction?: { closeMenu?: () => void } };
        }
      )._view?.interaction?.closeMenu?.();
    }
  });
});

describe('TASK 143: clipboard/clear announcements (`m-clip-copy-paste`, `m-clip-cut-paste`, `m-undo-delete` — identical on Mac and Windows)', () => {
  function clipLog() {
    const h = host();
    const actions: string[] = [];
    h.sheet.bind(
      GC.Spread.Sheets.Events.RangeChanged,
      (_s, e: { action?: number }) => actions.push('RangeChanged:' + e.action),
    );
    h.sheet.bind(GC.Spread.Sheets.Events.ClipboardPasting, () =>
      actions.push('ClipboardPasting'),
    );
    h.sheet.bind(SelectionChanging, () => actions.push('SelectionChanging'));
    return { h, actions };
  }
  function key(
    root: HTMLElement,
    keyName: string,
    keyCode: number,
    mods: Record<string, boolean> = {},
  ): void {
    root.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: keyName,
        keyCode,
        bubbles: true,
        cancelable: true,
        ...mods,
      }),
    );
  }
  it('copy+paste announces a `RangeChanged` paste action (3) over the pasted block before the selection pair', async () => {
    setPlatform('Win32');
    const { h, actions } = clipLog();
    h.sheet.setActiveCell(1, 1);
    h.sheet.setSelection(1, 1, 2, 2);
    key(h.view.root, 'c', 67, { ctrlKey: true });
    h.sheet.setActiveCell(4, 4);
    key(h.view.root, 'v', 86, { ctrlKey: true });
    await new Promise((r) => setTimeout(r, 60)); // the internal chord paste runs on the next task
    const paste = actions.indexOf('RangeChanged:3');
    expect(paste).toBeGreaterThanOrEqual(0);
    expect(actions.indexOf('ClipboardPasting')).toBeGreaterThanOrEqual(0);
    expect(paste).toBeGreaterThan(actions.indexOf('ClipboardPasting'));
    expect(actions.indexOf('SelectionChanging')).toBeGreaterThan(paste);
  });
  it('cut+paste into the already-selected cell announces the source AND target paste actions and no selection pair (no-op)', async () => {
    setPlatform('Win32');
    const { h, actions } = clipLog();
    h.sheet.setSelection(1, 1, 1, 1);
    h.sheet.setActiveCell(1, 1);
    key(h.view.root, 'x', 88, { ctrlKey: true });
    h.sheet.setActiveCell(4, 3);
    h.sheet.setSelection(4, 3, 1, 1);
    key(h.view.root, 'v', 86, { ctrlKey: true });
    await new Promise((r) => setTimeout(r, 60));
    const pasting = actions.indexOf('ClipboardPasting');
    expect(actions.filter((a) => a === 'RangeChanged:3').length).toBe(2); // source then target
    expect(actions.indexOf('RangeChanged:3')).toBeGreaterThan(pasting);
    expect(actions.filter((a) => a === 'SelectionChanging').length).toBe(0); // the selection is unchanged — silent
  });
  it('Mac Backspace clear + Cmd+Z re-announces the clear action (2) on the undo replay', () => {
    setPlatform('MacIntel');
    const { h, actions } = clipLog();
    h.sheet.setValue(4, 4, 99);
    h.sheet.setActiveCell(4, 4);
    h.sheet.setSelection(4, 4, 1, 1);
    key(h.view.root, 'Backspace', 8);
    expect(actions).toContain('RangeChanged:2');
    key(h.view.root, 'z', 90, { metaKey: true });
    expect(actions.filter((a) => a === 'RangeChanged:2').length).toBe(2);
    expect(h.sheet.getValue(4, 4)).toBe(99);
  });
});

describe('TASK 143: opening a sheet lifts the fromJSON default-node suppression (`n-ctrl-page-down`)', () => {
  it('the data `defaultDataNode` reappears in toJSON after the sheet is activated (official Mac AND Windows run)', () => {
    for (const platform of ['MacIntel', 'Win32']) {
      setPlatform(platform);
      document.body.innerHTML = '<div id="sheet"></div>';
      const element = document.getElementById('sheet')!;
      Object.defineProperties(element, {
        clientWidth: { configurable: true, value: 700 },
        clientHeight: { configurable: true, value: 480 },
      });
      const wb = new Workbook(element);
      wb.fromJSON({
        sheetCount: 2,
        sheets: {
          S0: { name: 'S0' },
          S1: {
            name: 'S1',
            data: { dataTable: { '0': { '0': { value: 5 } } } },
          },
        },
        activeSheetIndex: 0,
      } as never);
      type AreaJson = { defaultDataNode?: { style?: Record<string, unknown> } };
      const jsonOf = () =>
        (wb.toJSON() as { sheets: Record<string, unknown> }).sheets[
          'S1'
        ] as unknown as {
          data?: AreaJson;
          rowHeaderData?: AreaJson;
          colHeaderData?: AreaJson;
        };
      expect(jsonOf().data?.defaultDataNode, platform).toBeUndefined(); // TASK 139 `g4.fromJSON_api` suppression intact
      wb.setActiveSheetIndex(1);
      const opened = jsonOf();
      for (const key of ['data', 'rowHeaderData', 'colHeaderData'] as const)
        expect(
          Object.keys(opened[key]?.defaultDataNode?.style ?? {}).sort(),
          platform + ':' + key,
        ).toEqual(['fontForColumnWidth', 'name', 'themeFont']);
      expect(opened.data?.defaultDataNode?.style?.themeFont, platform).toBe(
        'Body',
      );
    }
  });
});
