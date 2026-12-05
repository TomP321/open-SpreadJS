// @vitest-environment jsdom
/* Unit tests for the printing model: PaperSize, PrintInfo, page splitting,
 * background images, page breaks and the print document builder. Default and
 * paper-size values were verified against the trial through its public API. */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { GC } from '../lib/main.ts';
import type { Worksheet } from '../lib/model.ts';
import {
  PaperSize,
  PrintInfo,
  parsePageRange,
  expandHeaderFooter,
} from '../lib/print.ts';
import {
  printWorkbookAsync,
  collectPrintPages,
  cultureDateTimeText,
  paintPrintPage,
  collectPrintImages,
  pdfGeneralNumber,
} from '../lib/print-doc.ts';

const { Workbook, Worksheet: WorksheetClass } = GC.Spread.Sheets;
const Print = GC.Spread.Sheets.Print;

/** Records nothing but keeps the painting code exercised. */
function installCanvas(): void {
  const noop = () => undefined;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement) {
    return new Proxy(
      {},
      {
        get: (_t, key: string) => {
          if (key === 'canvas') return this;
          if (key === 'measureText') return () => ({ width: 8 });
          if (key === 'createPattern') return () => ({});
          if (key === 'getTransform') return () => ({ a: 1, d: 1 });
          return noop;
        },
        set: () => true,
      },
    ) as unknown as CanvasRenderingContext2D;
  } as unknown as HTMLCanvasElement['getContext'];
}

beforeAll(installCanvas);

function sheetWith(rows: unknown[][]): Worksheet {
  const wb = new Workbook();
  const sheet = wb.getSheet(0) as Worksheet;
  sheet.setArray(0, 0, rows);
  return sheet;
}
function book(sheet: Worksheet): InstanceType<typeof Workbook> {
  return (sheet as unknown as { parent: InstanceType<typeof Workbook> }).parent;
}

describe('PaperSize', () => {
  it('defaults to Letter with the culture sizes', () => {
    const size = new PaperSize();
    expect(size.kind()).toBe(Print.PaperKind.letter);
    expect(size.width()).toBe(850);
    expect(size.height()).toBe(1100);
  });
  it('expands kinds and honours custom (w, h) construction', () => {
    const a4 = new PaperSize(Print.PaperKind.a4);
    expect(a4.kind()).toBe(9);
    expect(a4.width()).toBeCloseTo(826.7716535433073, 6);
    expect(a4.height()).toBeCloseTo(1169.2913385826773, 6);
    const custom = new PaperSize(300, 400);
    expect(custom.kind()).toBe(Print.PaperKind.custom);
    expect([custom.width(), custom.height()]).toEqual([300, 400]);
  });
  it('getPageSize returns the table sizes', () => {
    const size = new PaperSize();
    expect(size.getPageSize(Print.PaperKind.tabloid)).toEqual({
      width: 1100,
      height: 1700,
    });
    expect(size.getPageSize(Print.PaperKind.a3).width).toBeCloseTo(
      1169.2913385826773,
      6,
    );
    expect(size.getPageSize(Print.PaperKind.custom)).toEqual({
      width: 0,
      height: 0,
    });
  });
  it('kind() re-expands dimensions; width()/height() override them', () => {
    const size = new PaperSize();
    size.kind(Print.PaperKind.legal);
    expect([size.width(), size.height()]).toEqual([850, 1400]);
    size.width(500);
    expect(size.width()).toBe(500);
  });
});

describe('PrintInfo accessors', () => {
  it('matches the trial defaults', () => {
    const pi = new PrintInfo();
    expect([pi.bestFitColumns(), pi.bestFitRows(), pi.blackAndWhite()]).toEqual(
      [false, false, false],
    );
    expect(pi.centering()).toBe(0);
    expect(pi.columnEnd()).toBe(-1);
    expect(pi.columnStart()).toBe(-1);
    expect([pi.differentFirstPage(), pi.differentOddAndEvenPages()]).toEqual([
      false,
      false,
    ]);
    expect(pi.firstPageNumber()).toBe(1);
    expect([pi.fitPagesTall(), pi.fitPagesWide()]).toEqual([-1, -1]);
    expect(pi.orientation()).toBe(Print.PrintPageOrientation.portrait);
    expect(pi.pageOrder()).toBe(0);
    expect(pi.pageRange()).toBe('');
    expect(pi.qualityFactor()).toBe(2);
    expect([
      pi.repeatColumnEnd(),
      pi.repeatColumnStart(),
      pi.repeatRowEnd(),
      pi.repeatRowStart(),
    ]).toEqual([-1, -1, -1, -1]);
    expect([pi.rowEnd(), pi.rowStart()]).toEqual([-1, -1]);
    expect(pi.showBorder()).toBe(true);
    expect([
      pi.showColumnHeader(),
      pi.showGridLine(),
      pi.showRowHeader(),
    ]).toEqual([0, false, 0]);
    expect(pi.useMax()).toBe(true);
    expect(pi.zoomFactor()).toBe(1);
    expect(pi.watermark()).toEqual([]);
    expect(pi.margin()).toEqual({
      top: 75,
      bottom: 75,
      left: 70,
      right: 70,
      header: 30,
      footer: 30,
    });
    expect(pi.paperSize().kind()).toBe(Print.PaperKind.letter);
    expect(Object.keys(pi.pageHeaderFooter())).toEqual(['normal']);
  });
  it('setters chain and store values', () => {
    const pi = new PrintInfo();
    expect(pi.orientation(Print.PrintPageOrientation.landscape)).toBe(pi);
    expect(pi.orientation()).toBe(2);
    pi.margin({ top: 10 });
    // Verified against the trial: the getter returns exactly the object last
    // assigned (partial assignments replace, they do not merge).
    expect(pi.margin()).toEqual({ top: 10 });
    pi.pageHeaderFooter({ normal: { header: { center: '&P' }, footer: {} } });
    expect(pi.pageHeaderFooter().normal?.header?.center).toBe('&P');
    // Trial (TASK 117 probe): the getter echoes the assigned object verbatim —
    // unset fields stay absent, there is no empty-string padding.
    expect(pi.pageHeaderFooter().normal?.header).toEqual({ center: '&P' });
    // fitPagesWide/Tall(0) mean "auto": the trial normalises 0 to -1 and drops
    // the field from the serialised JSON again.
    pi.fitPagesWide(1).fitPagesTall(1);
    pi.fitPagesWide(0);
    expect(pi.fitPagesWide()).toBe(-1);
    expect(pi._toJSON().fitPagesWide).toBeUndefined();
    pi.fitPagesTall(0);
    expect(pi.fitPagesTall()).toBe(-1);
    expect(pi._toJSON().fitPagesTall).toBeUndefined();
    // pageHeaderFooter serialises the same verbatim shape it stores.
    expect(pi._toJSON().pageHeaderFooter).toEqual({
      normal: { header: { center: '&P' }, footer: {} },
    });
    pi.watermark([
      { x: 1, y: 2, width: 3, height: 4, imageSrc: 'i', page: 'odd' },
    ]);
    expect(pi.watermark()[0].page).toBe('odd');
  });
  it('serialises the paper size plus explicitly assigned fields', () => {
    const pi = new PrintInfo();
    expect(pi._toJSON()).toEqual({
      paperSize: { width: 850, height: 1100, kind: 1 },
    });
    pi.orientation(2).firstPageNumber(1);
    const json = pi._toJSON();
    expect(json.orientation).toBe(2);
    // Assignment marks the field dirty even when it equals the default.
    expect(json.firstPageNumber).toBe(1);
    expect(json.margin).toBeUndefined();
    pi.margin({ top: 75 });
    expect((pi._toJSON().margin as Record<string, unknown>).top).toBe(75);
  });
  it('round-trips through _fromJSON', () => {
    const pi = new PrintInfo();
    pi._fromJSON({
      orientation: 2,
      fitPagesWide: 2,
      margin: { top: 5 },
      paperSize: { width: 100, height: 200, kind: 0 },
    });
    expect(pi.orientation()).toBe(2);
    expect(pi.fitPagesWide()).toBe(2);
    expect(pi.margin().top).toBe(5);
    expect(pi.margin().left).toBe(70);
    expect(pi.paperSize()._toJSON()).toEqual({
      width: 100,
      height: 200,
      kind: 0,
    });
  });
});

describe('worksheet printInfo binding', () => {
  it('is lazy: a fresh sheet JSON has no printInfo', () => {
    const sheet = sheetWith([['a']]);
    expect(sheet.toJSON().printInfo).toBeUndefined();
  });
  it('backs the print-area range with the Print_Area defined name', () => {
    const sheet = sheetWith([['a']]);
    const pi = sheet.printInfo();
    pi.rowStart(1);
    pi.columnStart(1);
    pi.rowEnd(3);
    pi.columnEnd(3);
    expect([
      pi.rowStart(),
      pi.rowEnd(),
      pi.columnStart(),
      pi.columnEnd(),
    ]).toEqual([1, 3, 1, 3]);
    const name = sheet.getCustomName('Print_Area');
    expect(name.getExpression()).toBeInstanceOf(
      GC.Spread.CalcEngine.Expression,
    );
    const json = sheet.toJSON();
    expect(json.names).toEqual([
      {
        name: 'Print_Area',
        formula: 'Sheet1!$B$2:$D$4',
        row: 0,
        col: 0,
        isReadOnly: false,
      },
    ]);
    // The range itself is not duplicated inside printInfo.
    expect(
      (json.printInfo as Record<string, unknown>).rowStart,
    ).toBeUndefined();
    // Negative values clear the print area.
    pi.rowStart(-1);
    expect(sheet.toJSON().names).toBeUndefined();
    expect(pi.rowStart()).toBe(-1);
  });
  it('persists printInfo and restores it through fromJSON', () => {
    const sheet = sheetWith([['a']]);
    sheet.printInfo().orientation(2).fitPagesWide(2).qualityFactor(4);
    const json = sheet.toJSON();
    expect((json.printInfo as Record<string, unknown>).orientation).toBe(2);
    const other = new WorksheetClass();
    other.fromJSON(json);
    expect(other.printInfo().orientation()).toBe(2);
    expect(other.printInfo().fitPagesWide()).toBe(2);
    expect(other.printInfo().qualityFactor()).toBe(4);
  });
  it('replaces all settings when a PrintInfo is assigned', () => {
    const sheet = sheetWith([['a']]);
    const incoming = new PrintInfo();
    incoming.orientation(2).margin({
      top: 100,
      bottom: 100,
      left: 100,
      right: 100,
      header: 50,
      footer: 50,
    });
    sheet.printInfo(incoming);
    expect(sheet.printInfo().orientation()).toBe(2);
    expect(sheet.printInfo().margin().left).toBe(100);
    // Replacing keeps the sheet-scoped print area separate.
    expect(sheet.toJSON().names).toBeUndefined();
  });
});

describe('page breaks, print line and background', () => {
  it('persists manual page breaks on the rows/columns arrays', () => {
    const sheet = sheetWith([['a']]);
    sheet.setRowPageBreak(2, true);
    sheet.setColumnPageBreak(1, true);
    expect(sheet.getRowPageBreak(2)).toBe(true);
    expect(sheet.getColumnPageBreak(1)).toBe(true);
    const json = sheet.toJSON();
    const rows = json.rows as Record<string, unknown>[];
    const columns = json.columns as Record<string, unknown>[];
    expect(rows[2].pageBreak).toBe(true);
    expect(columns[1].pageBreak).toBe(true);
    const other = new WorksheetClass();
    other.fromJSON(json);
    expect(other.getRowPageBreak(2)).toBe(true);
    expect(other.getColumnPageBreak(1)).toBe(true);
    sheet.setRowPageBreak(2, false);
    expect(sheet.getRowPageBreak(2)).toBe(false);
  });
  it('isPrintLineVisible toggles the runtime view state (view-only, not serialised)', () => {
    const sheet = sheetWith([['a']]);
    expect(sheet.isPrintLineVisible()).toBe(false);
    sheet.isPrintLineVisible(true);
    expect(sheet.isPrintLineVisible()).toBe(true);
    // Trial (TASK 75 sweep): the runtime toggle drives the on-screen page-break lines
    // but is not written to the JSON; only the sheet option persists (next test).
    expect(sheet.toJSON().printLineVisible).toBeUndefined();
  });
  it('honours the sheet option printLineVisible and round-trips it', () => {
    const sheet = sheetWith([['a']]);
    sheet.options.printLineVisible = true;
    expect(sheet.isPrintLineVisible()).toBe(true);
    expect(sheet.toJSON().printLineVisible).toBe(true);
    const other = new WorksheetClass();
    other.fromJSON(sheet.toJSON());
    expect(other.isPrintLineVisible()).toBe(true);
  });
  it('stores the background image with its layout options', () => {
    const sheet = sheetWith([['a']]);
    const src = 'data:image/png;base64,AAAA';
    expect(sheet.backgroundImage(src)).toBe(src);
    expect(sheet.getBackgroundImageInfo()).toEqual({
      backgroundImage: src,
      option: {},
    });
    sheet.backgroundImage(src, {
      layout: 'repeat',
      paintOrder: 'over-content',
    });
    expect(sheet.getBackgroundImageInfo().option).toEqual({
      layout: 'repeat',
      paintOrder: 'over-content',
    });
    const json = sheet.toJSON();
    expect(json.backgroundImage).toEqual({
      src,
      layout: 'repeat',
      paintOrder: 'over-content',
    });
    const other = new WorksheetClass();
    other.fromJSON(json);
    expect(other.backgroundImage()).toBe(src);
    expect(other.getBackgroundImageInfo().option.layout).toBe('repeat');
    other.backgroundImage(null);
    expect(other.backgroundImage()).toBeNull();
    expect(other.toJSON().backgroundImage).toBeUndefined();
  });
  it('gets and sets the sheet theme name', () => {
    const sheet = sheetWith([['a']]);
    expect(sheet.currentTheme().name()).toBe('Office');
    sheet.currentTheme('Apex');
    expect(sheet.toJSON().theme).toBe('Apex');
    const other = new WorksheetClass();
    other.fromJSON(sheet.toJSON());
    expect(other.currentTheme().name()).toBe('Apex');
    expect(other._themeFonts()).toEqual(['Lucida Sans', 'Book Antiqua']);
  });
});

describe('pagination', () => {
  it('splits rows and columns of the used range onto pages', () => {
    const rows = Array.from({ length: 60 }, (_, i) => [`r${i}`]);
    const sheet = sheetWith(rows);
    for (let c = 0; c < 20; c++) sheet.setValue(0, c, `c${c}`);
    sheet.printInfo(); // touch, like the designer does
    const wb = book(sheet);
    const runs = collectPrintPages(wb, [0]);
    expect(runs).toHaveLength(1);
    const pages = runs[0].pages;
    // Letter portrait printable: 816x1056px minus 67.2/72 margins.
    const first = pages[0];
    expect(first.paperSize).toEqual({ width: 816, height: 1056 });
    expect(first.pageImageableArea.x).toBeCloseTo(67.2);
    expect(first.pageImageableArea.y).toBeCloseTo(72);
    expect(first.rowPage.headerSize).toBe(20);
    expect(first.columnPage.headerSize).toBe(40);
    expect(first.rowPage.itemStart).toBe(0);
    // 60 rows * 20px = 1200px over ~892px of page height -> at least 2 row pages.
    const rowCount = new Set(pages.map((p) => p.rowPage.itemEnd)).size;
    expect(rowCount).toBeGreaterThan(1);
    // Page numbers are contiguous starting at firstPageNumber.
    expect(pages.map((p) => p.pageNumber)).toEqual(pages.map((_, i) => i + 1));
  });
  it('respects the print area and manual page breaks', () => {
    const sheet = sheetWith(Array.from({ length: 8 }, (_, i) => [i, i]));
    const pi = sheet.printInfo();
    pi.rowStart(0);
    pi.rowEnd(7);
    pi.columnStart(0);
    pi.columnEnd(1);
    sheet.setRowPageBreak(4, true);
    const pages = collectPrintPages(book(sheet), [0])[0].pages;
    expect(pages.some((p) => p.rowPage.itemStart === 4)).toBe(true);
    expect(pages.every((p) => p.columnPage.itemEnd <= 1)).toBe(true);
  });
  it('starts numbering at firstPageNumber and honours the page range', () => {
    const sheet = sheetWith(
      Array.from({ length: 60 }, (_, i) => [`r${i}`, `s${i}`]),
    );
    sheet.printInfo().firstPageNumber(7);
    let pages = collectPrintPages(book(sheet), [0])[0].pages;
    expect(pages[0].pageNumber).toBe(7);
    sheet.printInfo().firstPageNumber(1).pageRange('2');
    pages = collectPrintPages(book(sheet), [0])[0].pages;
    expect(pages).toHaveLength(1);
    expect(pages[0].pageNumber).toBe(2);
  });
  it('scales content to fit the requested page counts', () => {
    const sheet = sheetWith(
      Array.from({ length: 100 }, (_, i) =>
        Array.from({ length: 12 }, (_, c) => `${i}:${c}`),
      ),
    );
    sheet.printInfo().fitPagesWide(1).fitPagesTall(1);
    const pages = collectPrintPages(book(sheet), [0])[0].pages;
    expect(pages).toHaveLength(1);
    expect(pages[0].scale).toBeLessThan(1);
  });
  it('orders pages down-then-over by default and over-then-down on request', () => {
    const sheet = sheetWith(
      Array.from({ length: 100 }, (_, i) =>
        Array.from({ length: 12 }, (_, c) => `${i}:${c}`),
      ),
    );
    const pi = sheet.printInfo();
    let pages = collectPrintPages(book(sheet), [0])[0].pages;
    const downFirst = pages[1];
    expect(downFirst.rowPageIndexInSheet).toBe(1);
    expect(downFirst.columnPageIndexInSheet).toBe(0);
    pi.pageOrder(Print.PrintPageOrder.overThenDown);
    pages = collectPrintPages(book(sheet), [0])[0].pages;
    expect(pages[1].columnPageIndexInSheet).toBe(1);
    expect(pages[1].rowPageIndexInSheet).toBe(0);
  });
  // Trial parity (TASK 117 probes a-y on the live official): the printed area
  // is the union of values/formulas, styled cells, spans, pictures and shapes,
  // clamped to the sheet's row/column count; comments, row/column styles and
  // DOM floating objects do not extend it; a sheet with no printable content
  // has zero pages (not one blank page).
  it('print bounds match the trial: styling, spans, pictures and shapes extend them', () => {
    const Shapes = GC.Spread.Sheets.Shapes;
    const pages = (sheet: Worksheet): number => {
      const p = new Print.WorksheetPaginator(sheet);
      p.paginate();
      return p.pageCount();
    };
    expect(pages(sheetWith([]))).toBe(0);
    expect(pages(sheetWith([['x']]))).toBe(1);
    const styled = sheetWith([['x']]);
    styled.setStyle(60, 0, new GC.Spread.Sheets.Style({ backColor: '#ff0' }));
    expect(pages(styled)).toBe(2);
    const styledOnly = sheetWith([]);
    styledOnly.setStyle(
      60,
      0,
      new GC.Spread.Sheets.Style({ backColor: '#ff0' }),
    );
    expect(pages(styledOnly)).toBe(2);
    // Out-of-sheet-range content is ignored (probe s/n: a value at row 250 of a
    // 200-row sheet prints nothing — TASK 137 re-measured: the write is dropped there too).
    const beyond = sheetWith([['x']]);
    beyond.setStyle(300, 0, new GC.Spread.Sheets.Style({ backColor: '#f0f' }));
    expect(pages(beyond)).toBe(1);
    const farValue = sheetWith([]);
    farValue.setValue(250, 0, 'x');
    expect(pages(farValue)).toBe(0);
    // TASK 137 (measured on the official trial, probe `t137.A_oobImmediate`/`A_oobAfterResize`):
    // an out-of-grid write is DROPPED there — growing the sheet afterwards does not resurrect
    // it (`getValue(250, 0)` stays null), so the print bounds stay empty (0 pages, not 6).
    farValue.setRowCount(300);
    expect(farValue.getValue(250, 0)).toBeNull();
    expect(pages(farValue)).toBe(0);
    const span = sheetWith([]);
    span.addSpan(60, 0, 2, 2);
    expect(pages(span)).toBe(2);
    const picture = sheetWith([]);
    picture.pictures.add(
      'p',
      'data:image/gif;base64,R0lGODlhAQABAAABAP8AAA==',
      0,
      1400,
      40,
      40,
    );
    expect(pages(picture)).toBe(2);
    const shapeSheet = sheetWith([['x']]);
    shapeSheet.shapes.add(
      's',
      Shapes.AutoShapeType.rectangle,
      2000,
      1500,
      100,
      100,
    );
    expect(pages(shapeSheet)).toBe(4);
    // Not printable content: comment, row/column style, DOM floating object.
    const commented = sheetWith([]);
    commented
      .getCell(60, 0)
      .comment(new GC.Spread.Sheets.Comments.Comment('ciao'));
    expect(pages(commented)).toBe(0);
    const colStyled = sheetWith([]);
    colStyled.setStyle(
      -1,
      12,
      new GC.Spread.Sheets.Style({ backColor: '#0f0' }),
    );
    colStyled.setStyle(
      60,
      -1,
      new GC.Spread.Sheets.Style({ backColor: '#0f0' }),
    );
    expect(pages(colStyled)).toBe(0);
    const domFloat = sheetWith([]);
    domFloat.floatingObjects.add(
      new GC.Spread.Sheets.FloatingObjects.FloatingObject('f', 0, 1400, 60, 40),
    );
    expect(pages(domFloat)).toBe(0);
    // Row heights alone do not extend the printed area (probe p6).
    const taller = sheetWith([['x']]);
    taller.setRowHeight(60, 30);
    expect(pages(taller)).toBe(1);
  });
});

describe('print document', () => {
  it('renders one canvas page per printed page into a hidden iframe', async () => {
    const sheet = sheetWith(Array.from({ length: 10 }, (_, i) => [`v${i}`]));
    const wb = book(sheet);
    const count = await printWorkbookAsync(wb);
    expect(count).toBe(1);
    const frame = [
      ...document.querySelectorAll('iframe'),
    ].pop() as HTMLIFrameElement;
    const doc = frame.contentDocument!;
    expect(doc.querySelectorAll('div.gc-printPage')).toHaveLength(1);
    expect(doc.querySelectorAll('canvas')).toHaveLength(1);
    expect(doc.querySelector('style')!.textContent).toContain('gc-printPage');
  });
  it('marks black-and-white output with the grayscale class', async () => {
    const sheet = sheetWith([['x']]);
    sheet.printInfo().blackAndWhite(true);
    const count = await printWorkbookAsync(book(sheet));
    expect(count).toBe(1);
    const frame = [
      ...document.querySelectorAll('iframe'),
    ].pop() as HTMLIFrameElement;
    expect(
      frame.contentDocument!.querySelector('.gc-printPage')!.className,
    ).toContain('grayscale');
  });
  it('rejects invalid sheet indexes like the reference', () => {
    const sheet = sheetWith([['x']]);
    const wb = book(sheet);
    expect(() => wb.print(9)).toThrow('Invalid  sheet index.');
    expect(() => wb.print('1' as unknown as number)).toThrow(
      'Invalid  sheet index.',
    );
  });
  // Trial parity (TASK 117 probe `off-pics.pdf`): each picture prints once, on
  // the page that carries its anchor row, at the anchor's page position plus
  // its offset within the anchor cell; pages without the anchor stay clear.
  it('prints anchored pictures on the page carrying their anchor cell', () => {
    const sheet = sheetWith(Array.from({ length: 100 }, (_, i) => [`r${i}`]));
    sheet.pictures.add(
      'p',
      'data:image/gif;base64,R0lGODdhAAABAPeA/wAAAP//ywAAACwAAAAAAAABAAAAC0yPkAUAIfDwECgKq7fKCQAAOw==',
      300,
      1400,
      30,
      30,
    );
    const pages = collectPrintPages(book(sheet), [0])[0].pages;
    expect(pages.length).toBeGreaterThan(1);
    const image = { width: 1, height: 1 } as unknown as HTMLImageElement;
    const drawn: [number, number, number, number][] = [];
    const noop = () => undefined;
    const ctx = new Proxy({} as Record<string, unknown>, {
      get: (target, key) =>
        key === 'drawImage'
          ? (_s: unknown, dx: number, dy: number, dw: number, dh: number) =>
              drawn.push([dx, dy, dw, dh])
          : key === 'measureText'
            ? () => ({ width: 8 })
            : (target[key as string] ?? noop),
      set: (target, key, value) => {
        target[key as string] = value;
        return true;
      },
    }) as unknown as Parameters<typeof paintPrintPage>[0];
    pages.forEach((page) =>
      paintPrintPage(
        ctx,
        sheet,
        page,
        {
          'data:image/gif;base64,R0lGODdhAAABAPeA/wAAAP//ywAAACwAAAAAAAABAAAAC0yPkAUAIfDwECgKq7fKCQAAOw==':
            image,
        },
        pages.length,
      ),
    );
    expect(drawn).toHaveLength(1);
    const [dx, , dw] = drawn[0];
    expect(dx).toBeGreaterThan(0);
    expect(dw).toBeCloseTo(30);
  });
  it('collects anchored picture sources for the print image preload', () => {
    const sheet = sheetWith([['x']]);
    sheet.pictures.add(
      'p',
      'data:image/gif;base64,R0lGODdhAAABAPeA/wAAAP//ywAAACwAAAAAAAABAAAAC0yPkAUAIfDwECgKq7fKCQAAOw==',
      10,
      10,
      8,
      8,
    );
    expect(collectPrintImages(sheet)).toContain(
      'data:image/gif;base64,R0lGODdhAAABAPeA/wAAAP//ywAAACwAAAAAAAABAAAAC0yPkAUAIfDwECgKq7fKCQAAOw==',
    );
  });
});

describe('TASK 117 print-painting parity', () => {
  /** Recording print context: captures fillText calls with the ctx state. */
  const recorder = (textWidth = 8) => {
    const texts: {
      text: string;
      x: number;
      y: number;
      align: string;
      baseline: string;
      font: string;
    }[] = [];
    const noop = () => undefined;
    const state: Record<string, unknown> = {};
    const ctx = new Proxy({} as Record<string, unknown>, {
      get: (target, key) => {
        if (key === 'fillText')
          return (text: string, x: number, y: number) =>
            texts.push({
              text: String(text),
              x,
              y,
              align: String(state.textAlign),
              baseline: String(state.textBaseline),
              font: String(state.font),
            });
        if (key === 'measureText')
          return (t: string) => ({ width: String(t).length * textWidth });
        if (key === 'createPattern') return () => null;
        return target[key as string] ?? noop;
      },
      set: (target, key, value) => {
        target[key as string] = value;
        state[key as string] = value;
        return true;
      },
    }) as unknown as Parameters<typeof paintPrintPage>[0];
    return { ctx, texts };
  };

  // Official probe `v2-official-center.pdf`: the second column band carries
  // ONLY the overflow tail of the wide text (painted at a negative offset),
  // never the plain cells of the first band.
  it('paints only the spill tail on later column bands', () => {
    const rows: (string | number | null)[][] = [
      Array(16).fill(null),
      Array(16).fill(null),
    ];
    for (let c = 0; c < 8; c++) {
      rows[0][c] = `col${c}`;
      rows[1][c] = 'z';
    }
    rows[0][8] = 'L'.repeat(40);
    rows[1][8] = 'z';
    rows[0][15] = 'end';
    rows[1][15] = 'z';
    const sheet = sheetWith(rows);
    const pages = collectPrintPages(book(sheet), [0])[0].pages;
    const band2 = pages.findIndex((p) => p.columnPageIndexInSheet === 1);
    expect(band2).toBeGreaterThan(0);
    const { ctx, texts } = recorder();
    paintPrintPage(ctx, sheet, pages[band2], {}, 1);
    const spilled = texts.filter((t) => t.text.startsWith('LLLL'));
    expect(spilled.length).toBe(1);
    // Only the visible tail is painted, starting inside the printable area.
    expect(spilled[0].text.length).toBeLessThan(40);
    expect(spilled[0].x).toBeGreaterThan(pages[band2].pageImageableArea.x - 8);
    expect(spilled[0].x).toBeLessThan(
      pages[band2].pageImageableArea.x + pages[band2].columnPage.headerSize,
    );
    // Plain cells of the first band must NOT be repainted here.
    expect(texts.some((t) => t.text === 'col5')).toBe(false);
  });

  // Official probe `v2-official-mar-narrow.pdf`: header/footer text is dropped
  // when the page margin is smaller than the header/footer margin.
  it('drops header/footer text when the page margin cannot hold it', () => {
    const sheet = sheetWith([['v']]);
    const pi = sheet.printInfo();
    pi.pageHeaderFooter({
      normal: { header: { center: 'HTXT' }, footer: { center: 'FTXT' } },
    });
    const { ctx: ctxDefault, texts: textsDefault } = recorder();
    const [page] = collectPrintPages(book(sheet), [0])[0].pages;
    paintPrintPage(ctxDefault, sheet, page, {}, 1);
    expect(textsDefault.some((t) => t.text === 'HTXT')).toBe(true);
    expect(textsDefault.some((t) => t.text === 'FTXT')).toBe(true);
    pi.margin({
      top: 0.25,
      bottom: 0.25,
      left: 0.25,
      right: 0.25,
      header: 0.3,
      footer: 0.3,
    });
    const { ctx, texts } = recorder();
    paintPrintPage(
      ctx,
      sheet,
      collectPrintPages(book(sheet), [0])[0].pages[0],
      {},
      1,
    );
    expect(texts.some((t) => t.text === 'HTXT')).toBe(false);
    expect(texts.some((t) => t.text === 'FTXT')).toBe(false);
  });

  // Official probe `v2-official-inv.pdf`: wrapped text taller than its row
  // prints top-anchored (the first line visible at the cell top).
  it('anchors overflowing wrapped text at the cell top', () => {
    const sheet = sheetWith([['a']]);
    sheet.setStyle(
      0,
      0,
      new GC.Spread.Sheets.Style({ wordWrap: true }),
      GC.Spread.Sheets.SheetArea.viewport,
    );
    sheet.setValue(0, 0, 'W'.repeat(24));
    const { ctx, texts } = recorder();
    const [page] = collectPrintPages(book(sheet), [0])[0].pages;
    paintPrintPage(ctx, sheet, page, {}, 1);
    const lines = texts.filter((t) => t.text.includes('W'));
    expect(lines.length).toBeGreaterThan(1);
    const rowTop =
      page.rowPage.headerSize +
      page.pageImageableArea.y +
      page.columnPage.headerSize * 0; // rows begin below the column-header band
    // line 1 sits at the row's TOP (not middle/bottom): its centre is one
    // half-line below the band top, inside the first 20 px row.
    expect(lines[0].y).toBeLessThan(rowTop + 12);
    expect(lines[0].y).toBeGreaterThan(rowTop - 2);
  });

  // General alignment: numbers print right, booleans centred, text left
  // (official `HorizontalAlign.general`).
  it('aligns general values like the reference', () => {
    const sheet = sheetWith([[120, 'txt', true]]);
    const { ctx, texts } = recorder();
    const [page] = collectPrintPages(book(sheet), [0])[0].pages;
    paintPrintPage(ctx, sheet, page, {}, 1);
    expect(texts.find((t) => t.text === '120')?.align).toBe('right');
    expect(texts.find((t) => t.text === 'txt')?.align).toBe('left');
    expect(texts.find((t) => t.text === 'TRUE')?.align).toBe('center');
  });

  // Official word boxes: the header bands live INSIDE the printable area.
  it('prints the header bands inside the printable area', () => {
    const sheet = sheetWith([['cell0']]);
    const { ctx, texts } = recorder();
    const [page] = collectPrintPages(book(sheet), [0])[0].pages;
    paintPrintPage(ctx, sheet, page, {}, 1);
    const area = page.pageImageableArea;
    const scale = page.scale;
    const headerW = page.columnPage.headerSize * scale;
    const headerH = page.rowPage.headerSize * scale;
    const letter = texts.find((t) => t.text === 'A');
    expect(letter).toBeDefined();
    // The column letter sits centred over column A, inside the top band.
    expect(letter!.x).toBeCloseTo(
      area.x + headerW + (Number(sheet.getColumnWidth(0)) * scale) / 2,
      1,
    );
    expect(letter!.y).toBeLessThanOrEqual(area.y + headerH);
    const cell = texts.find((t) => t.text === 'cell0');
    expect(cell!.x).toBeGreaterThanOrEqual(area.x + headerW); // data starts after the row-header band
    const rowNum = texts.find((t) => t.text === '1');
    expect(rowNum!.x).toBeCloseTo(area.x + headerW / 2, 1);
  });
});

describe('pdf general number text', () => {
  const measure = (t: string) => t.length * 5.2; // ~Times 11pt average glyph
  it('shortens float noise to 7 significant digits and fits the column', () => {
    const g = (v: number, width = 46.5, sep = ',') =>
      pdfGeneralNumber(v, String(v), {}, width, measure, sep);
    expect(g(25.009999999999998, 200)).toBe('25,01000');
    expect(g(1 / 3, 46.5)).toBe('0,333333'); // too wide at 7 digits -> shorter
    expect(g(0.1 + 0.2, 46.5)).toBe('0,300000');
    expect(g(12345678.9, 46.5)).toBe('1,23E+07');
    expect(g(12345678.9, 200)).toBe('12345678,9');
    expect(g(16.5, 46.5)).toBe('16,5');
    expect(g(123456789012345, 46.5)).toBe('1,23E+14');
  });
  it('leaves non-general and non-number values untouched', () => {
    expect(
      pdfGeneralNumber(
        25.009999999999998,
        'x',
        { formatter: '0.000' },
        10,
        measure,
      ),
    ).toBe('x');
    expect(pdfGeneralNumber('25,01', '25,01', {}, 10, measure)).toBe('25,01');
  });
});

describe('helpers', () => {
  it('parses page range strings', () => {
    expect(parsePageRange('1,3,5-7', 10)).toEqual([1, 3, 5, 6, 7]);
    expect(parsePageRange('', 10)).toEqual([]);
    expect(parsePageRange('2-', 3)).toEqual([2, 3]);
  });
  it('expands header/footer codes', () => {
    const out = expandHeaderFooter('&A: page &P of &N', {
      sheetName: 'S',
      workbookName: 'W',
      pageNumber: 2,
      pageCount: 5,
      date: 'd',
      time: 't',
    });
    expect(out.map((s) => s.text).join('')).toBe('S: page 2 of 5');
    const styled = expandHeaderFooter('&Bbold', {
      sheetName: '',
      workbookName: '',
      pageNumber: 1,
      pageCount: 1,
      date: '',
      time: '',
    });
    expect(styled[0].bold).toBe(true);
    expect(styled[0].text).toBe('bold');
  });
  // TASK 117: header/footer `&D`/`&T` follow the workbook culture (Italian
  // user → `27/11/2026`), never the browser locale.
  it('formats &D/&T with the current culture', () => {
    const { CultureManager } = GC.Spread.Common;
    const date = new Date(2026, 10, 27, 9, 5, 0); // 27 Nov 2026 09:05
    try {
      CultureManager.culture('en-us');
      expect(cultureDateTimeText(date, 'shortDatePattern', 'M/d/yyyy')).toBe(
        '11/27/2026',
      );
      expect(cultureDateTimeText(date, 'shortTimePattern', 'h:mm tt')).toBe(
        '9:05 AM',
      );
      CultureManager.culture('it-it');
      expect(cultureDateTimeText(date, 'shortDatePattern', 'MM/dd/yyyy')).toBe(
        '27/11/2026',
      );
      expect(cultureDateTimeText(date, 'shortTimePattern', 'HH:mm')).toBe(
        '09:05',
      );
      expect(
        cultureDateTimeText(date, 'longDatePattern', 'dddd, MMMM dd, yyyy'),
      ).toBe('venerdì 27 novembre 2026');
      // Trial probe `cx4-empty`: a culture registered from an empty `CultureInfo`
      // formats with the constructor defaults `MM/dd/yyyy` / `HH:mm` (the built-in
      // base used for unregistered culture names, probe `cx2-base`).
      CultureManager.addCultureInfo(
        't-empty',
        new GC.Spread.Common.CultureInfo(),
      );
      CultureManager.culture('t-empty');
      expect(cultureDateTimeText(date, 'shortDatePattern', 'MM/dd/yyyy')).toBe(
        '11/27/2026',
      );
      expect(cultureDateTimeText(date, 'shortTimePattern', 'HH:mm')).toBe(
        '09:05',
      );
    } finally {
      CultureManager.culture('en-us');
    }
  });
});

void vi;
