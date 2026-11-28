/*
 * Browser print pipeline: paints the paginated sheets from `PrintInfo` into a
 * hidden iframe and triggers the native print dialog. One canvas per page in a
 * `div.gc-printPage` wrapper, the page-break style and the `.grayscale` filter
 * for black-and-white all mirror the observable print document of the
 * reference component (structure observed at runtime, code authored here).
 */
import { GC } from './generated/enums.js';
import { CultureManager, type CultureInfo } from './culture.js';
import { Style, LineBorder } from './primitives.js';
import { resolveColor } from './colors.js';
import { parsePageRange, expandHeaderFooter, paperSizePx, printPageStarts, printCellHasContent, printTextAlign, WorksheetPaginator, type PageModel, type PageSectionOptions, type PrintInfo } from './print.js';
import type { PdfLinearGradient, PdfPattern } from './pdf/pdf-resources.js';
import type { Workbook } from './workbook.js';
import type { Worksheet } from './worksheet.js';

const Print = GC.Spread.Sheets.Print;

/** Paint style accepted by the print target: a DOM context or the PDF recorder. */
export type PrintPaintStyle = string | CanvasGradient | CanvasPattern | PdfLinearGradient | PdfPattern;

/**
 * The 2D drawing surface of the print painter, as a typed structural contract:
 * a real `CanvasRenderingContext2D` (browser print) and `PdfCanvasContext`
 * (savePDF) both satisfy it, so the PDF path needs no cast.
 */
export interface PrintTargetContext {
  fillStyle: PrintPaintStyle;
  strokeStyle: PrintPaintStyle;
  lineWidth: number;
  font: string;
  textAlign: string;
  textBaseline: string;
  save(): void;
  restore(): void;
  beginPath(): void;
  closePath(): void;
  rect(x: number, y: number, w: number, h: number): void;
  clip(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  stroke(): void;
  setLineDash(segments: number[]): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  drawImage(source: CanvasImageSource, dx: number, dy: number): void;
  drawImage(source: CanvasImageSource, dx: number, dy: number, dw: number, dh: number): void;
  createPattern(source: CanvasImageSource, repetition: string | null): CanvasPattern | PdfPattern | null;
  fillText(text: string, x: number, y: number): void;
  measureText(text: string): { width: number };
}

/** A1 column letters for a zero-based index. */
export function colLetters(index: number): string {
  let letters = '', n = index;
  for (; n >= 0; n = Math.floor(n / 26) - 1) letters = String.fromCharCode(65 + (n % 26)) + letters;
  return letters;
}

function borderStyleOf(border: unknown): number {
  if (border instanceof LineBorder) return Number(border.style) || 0;
  if (border && typeof border === 'object') return Number((border as LineBorder).style) || 0;
  return 0;
}
function borderColorOf(border: unknown, fallback: string): string {
  if (border instanceof LineBorder) return resolveColor(String(border.color ?? fallback));
  if (border && typeof border === 'object') return resolveColor(String((border as LineBorder).color ?? fallback));
  return fallback;
}
function borderWidth(style: number): number {
  return style === 6 ? 4 : [2, 8, 10, 12, 13].includes(style) ? 3 : [5, 9, 11].includes(style) ? 2 : 1;
}

const DASH_PATTERNS: Record<number, number[]> = {
  3: [3, 1], 4: [2, 2], 7: [1, 1], 8: [9, 3], 9: [8, 2, 2, 2], 10: [9, 3, 3, 3],
  11: [9, 3, 3, 3, 3, 3], 12: [9, 3, 3, 3, 3, 3], 13: [11, 1, 5, 1],
};

/** Image sources referenced by a sheet's print setup (background, watermark, header/footer). */
export function collectPrintImages(sheet: Worksheet): string[] {
  const sources: string[] = [];
  const bg = sheet.getBackgroundImageInfo();
  if (bg.backgroundImage) sources.push(bg.backgroundImage);
  const pi = sheet.printInfo();
  for (const item of pi.watermark()) if (item.imageSrc) sources.push(item.imageSrc);
  // Printed pictures are embedded too (TASK 117: the trial's PDF carries one
  // image XObject per page for every anchored picture).
  for (const pic of sheet.pictures.all()) {
    const src = (pic as unknown as { src?: () => unknown }).src?.();
    if (typeof src === 'string' && src) sources.push(src);
  }
  for (const scope of Object.values(pi.pageHeaderFooter())) {
    if (!scope) continue;
    for (const part of [scope.header, scope.footer])
      for (const key of ['leftImage', 'centerImage', 'rightImage'] as const)
        if (part?.[key]) sources.push(part[key]);
  }
  return [...new Set(sources)];
}

/** Preloaded print images keyed by their source. */
export type PageImageMap = Record<string, HTMLImageElement>;

/** Preload images with a bounded wait so printing never hangs on broken srcs. */
export function loadPrintImages(sources: string[]): Promise<PageImageMap> {
  const done: PageImageMap = {};
  if (typeof Image === 'undefined' || !sources.length) return Promise.resolve(done);
  return new Promise((resolve) => {
    let pending = sources.length;
    let settled = false;
    const finish = (): void => {
      if (settled) return;
      settled = true;
      resolve(done);
    };
    const timer = setTimeout(finish, 1500);
    for (const src of sources) {
      const image = new Image();
      const settle = (ok: boolean): void => {
        if (ok) done[src] = image;
        if (--pending <= 0) {
          clearTimeout(timer);
          finish();
        }
      };
      image.onload = () => settle(true);
      image.onerror = () => settle(false);
      image.src = src;
    }
  });
}

interface RectXYWH {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * The trial's PDF add-on prints `General`-formatted numbers shortened to the
 * column width (TASK 117 probes `g7b`/`g7c`): a float whose JS string carries
 * noise (`25.009999999999998`) prints as its 7-significant-digit form
 * (`25,01000`); anything wider than the column falls back to shorter
 * `toPrecision` forms and finally to Excel-style scientific notation
 * (`1,23E+07` for `12345678.9` in a 62 px column, unchanged in a 200 px one).
 * The rule is PDF-only: `getText()` on the trial answers the full string.
 */
export function pdfGeneralNumber(value: unknown, rawText: string, style: object, availableWidth: number, measure: (text: string) => number, decimalSeparator = '.'): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return rawText;
  const fmt = (style as { formatter?: unknown }).formatter;
  if (fmt != null && String(fmt).trim() !== '' && String(fmt).trim().toLowerCase() !== 'general') return rawText;
  const loc = (s: string): string => (decimalSeparator === '.' ? s : s.replace(/\./g, decimalSeparator));
  const raw = String(value);
  const digits = (raw.replace(/[-+]/g, '').match(/\d/g) ?? []).join('').replace(/^0+/, '').length;
  const e = (v: number, _exp: number): string => {
    const sign = v < 0 ? '-' : '';
    const a = Math.abs(v);
    const m = a.toExponential(2);
    const [mant, eRaw] = m.split('e');
    const expNum = Math.abs(Number(eRaw));
    return sign + mant.replace('.', decimalSeparator) + 'E' + (Number(eRaw) < 0 ? '−' : '+') + String(expNum).padStart(2, '0');
  };
  let s = digits > 15 ? value.toPrecision(7) : raw;
  if (/[eE]/.test(s)) s = e(value, Number(s.split(/[eE]/)[1]));
  else s = loc(s);
  if (measure(s) <= availableWidth) return s;
  for (let k = 6; k >= 3; k--) {
    let t = value.toPrecision(k);
    if (/[eE]/.test(t)) t = e(value, Number(t.split(/[eE]/)[1]));
    else t = loc(t);
    if (measure(t) <= availableWidth) return t;
  }
  return e(value, 0);
}

/** Paint one page of one sheet (paper-space CSS pixels, 96 dpi). */
export function paintPrintPage(
  ctx: PrintTargetContext,
  sheet: Worksheet,
  page: PageModel,
  images: PageImageMap,
  pageCount: number,
  opts?: { pdfGeneralNumbers?: boolean },
): void {
  const pi = sheet.printInfo();
  const area = page.pageImageableArea;
  const scale = page.scale;
  const margin = pi._marginEffective();
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, page.paperSize.width, page.paperSize.height);
  const bgInfo = sheet.getBackgroundImageInfo?.();
  const bgImage = bgInfo?.backgroundImage ? images[bgInfo.backgroundImage] : undefined;
  if (bgImage && bgInfo?.option && bgInfo.option.paintOrder !== 'over-content') drawBackgroundImage(ctx, bgImage, bgInfo.option, area);
  // Centering within the printable area.
  const centering = Number(pi.centering());
  let offsetX = 0, offsetY = 0;
  if (centering === Print.PrintCentering.horizontal || centering === Print.PrintCentering.both)
    offsetX = Math.max(0, (area.width - page.columnPage.contentSize - page.columnPage.headerSize) / 2);
  if (centering === Print.PrintCentering.vertical || centering === Print.PrintCentering.both)
    offsetY = Math.max(0, (area.height - page.rowPage.contentSize - page.rowPage.headerSize) / 2);
  const rowLayout = sheet._rowLayout();
  const colLayout = sheet._columnLayout();
  // Official (TASK 117 probe `v2-official-inv.pdf` word boxes): the row-header
  // band (left) and column-header band (top) sit INSIDE the printable area,
  // and the first data row/column starts behind them.
  const columns: { index: number; x: number; width: number }[] = [];
  let x = area.x + offsetX + page.columnPage.headerSize * scale;
  const pushColumn = (index: number): void => {
    if (index < 0 || !colLayout.isVisible(index) || columns.some((c) => c.index === index)) return;
    const width = colLayout.getSize(index) * scale;
    columns.push({ index, x, width });
    x += width;
  };
  if (page.columnPage.repeatItemStart >= 0)
    for (let c = page.columnPage.repeatItemStart; c <= page.columnPage.repeatItemEnd; c++) pushColumn(c);
  for (let c = page.columnPage.itemStart; c <= page.columnPage.itemEnd; c++) pushColumn(c);
  const rows: { index: number; y: number; height: number }[] = [];
  let y = area.y + offsetY + page.rowPage.headerSize * scale;
  const pushRow = (index: number): void => {
    if (index < 0 || !rowLayout.isVisible(index) || rows.some((r) => r.index === index)) return;
    const height = rowLayout.getSize(index) * scale;
    rows.push({ index, y, height });
    y += height;
  };
  if (page.rowPage.repeatItemStart >= 0)
    for (let r = page.rowPage.repeatItemStart; r <= page.rowPage.repeatItemEnd; r++) pushRow(r);
  for (let r = page.rowPage.itemStart; r <= page.rowPage.itemEnd; r++) pushRow(r);
  const contentRight = x, contentBottom = y;
  // `General` number shortening (PDF export only, see `pdfGeneralNumber`).
  const decSep = String(((CultureManager.getCultureInfo(CultureManager.culture()) as CultureInfo | undefined)?.NumberFormat as { numberDecimalSeparator?: string } | undefined)?.numberDecimalSeparator ?? '.');
  const cellFont = (style: Style): string => {
    let font = typeof style.font === 'string' && style.font ? style.font : '';
    if (!font) {
      const fonts = sheet._themeFonts?.() ?? ['Calibri', 'Calibri'];
      font = `11pt ${style.themeFont === 'Heading' ? fonts[0] : fonts[1]}`;
    }
    return scaleFont(font, scale);
  };
  const pdfText = (text: string, value: unknown, style: Style, availWidth: number): string =>
    opts?.pdfGeneralNumbers && typeof value === 'number'
      ? pdfGeneralNumber(value, text, style, availWidth, (t) => { ctx.font = cellFont(style); return ctx.measureText(t).width; }, decSep)
      : text;
  if (pi.showGridLine() && rows.length && columns.length) {
    ctx.fillStyle = resolveColor(sheet.options.gridline.color);
    const top = rows[0].y, left = columns[0].x;
    for (const col of columns) ctx.fillRect(Math.round(col.x + col.width) - 1, top, 1, contentBottom - top);
    for (const row of rows) ctx.fillRect(left, Math.round(row.y + row.height) - 1, contentRight - left, 1);
  }
  for (const row of rows)
    for (const col of columns) {
      const style = sheet.getStyle(row.index, col.index);
      const back = style?.backColor ? resolveColor(String(style.backColor)) : '';
      if (back && back !== 'transparent') {
        ctx.fillStyle = back;
        ctx.fillRect(col.x, row.y, col.width, row.height);
      }
    }
  for (const row of rows) {
    for (const col of columns) {
      const style = sheet.getStyle(row.index, col.index) ?? new Style();
      const span = sheet.getSpan(row.index, col.index);
      if (span && (span.row !== row.index || span.col !== col.index)) continue;
      const rect: RectXYWH = {
        x: col.x,
        y: row.y,
        width: span ? spanColumnsWidth(columns, span) : col.width,
        height: span ? spanRowsHeight(rows, span) : row.height,
      };
      const text = pdfText(sheet.getText(row.index, col.index), sheet.getValue(row.index, col.index), style, rect.width);
      if (text)
        drawCellText(ctx, text, sheet.getValue(row.index, col.index), style, rect, sheet, scale,
          { row: row.index, col: col.index, colCount: span ? span.colCount : 1 }, undefined, area);
      if (pi.showBorder()) drawBorders(ctx, style, rect, scale);
    }
  }
  // Overflow continuations printed from anchor cells outside this page's
  // column band (TASK 117 probe `v2-official-inv.pdf` page 4: `TOTALE …` is
  // painted at a negative offset on the band page its spill reaches, clipped
  // to the printable area).
  if (rows.length && columns.length) {
    const base = columns[0];
    const lastCol = columns[columns.length - 1];
    const xOf = (c: number): number =>
      base.x + (colLayout.prefixSum(c) - colLayout.prefixSum(base.index)) * scale;
    const areaRight = area.x + area.width;
    // A neighbouring cell contributes to this band only when its text is
    // wider than the cell itself (a real spill); plain cells fully outside
    // the band must NOT be painted here (probe `v2-official-center.pdf`: the
    // band page carries nothing but the spill tail).
    const spillWidth = (row: number, col: number): { text: string; w: number; align: string } | null => {
      const style = (sheet.getStyle(row, col) ?? new Style()) as Style;
      if ((style as { wordWrap?: boolean }).wordWrap) return null;
      const value = sheet.getValue(row, col);
      const text = pdfText(sheet.getText(row, col), value, style, colLayout.getSize(col) * scale);
      if (!text) return null;
      ctx.font = cellFont(style);
      return { text, w: ctx.measureText(text).width, align: printTextAlign(style, value) };
    };
    for (const row of rows) {
      for (let c = base.index - 1; c >= 0; c--) {
        const width = colLayout.getSize(c) * scale;
        const x = xOf(c);
        if (!printCellHasContent(sheet, row.index, c)) {
          if (x + width < area.x - 3000) break;
          continue;
        }
        const info = spillWidth(row.index, c);
        if (info && info.align !== 'right' && info.w + 4 * scale > width && Math.max(x + width, x + 2 * scale + info.w) >= area.x)
          drawCellText(ctx, info.text, sheet.getValue(row.index, c), sheet.getStyle(row.index, c) ?? new Style(),
            { x, y: row.y, width, height: row.height }, sheet, scale,
            { row: row.index, col: c, colCount: 1 }, { left: 0, right: 1 }, area);
        break;
      }
      for (let c = lastCol.index + 1; c < colLayout.count; c++) {
        const x = xOf(c);
        if (x > areaRight + 3000) break;
        if (!printCellHasContent(sheet, row.index, c)) continue;
        const width = colLayout.getSize(c) * scale;
        const info = spillWidth(row.index, c);
        if (info && info.align !== 'left' && info.w + 4 * scale > width && Math.min(x, x + width - 2 * scale - info.w) <= areaRight)
          drawCellText(ctx, info.text, sheet.getValue(row.index, c), sheet.getStyle(row.index, c) ?? new Style(),
            { x, y: row.y, width, height: row.height }, sheet, scale,
            { row: row.index, col: c, colCount: 1 }, { left: 1, right: 0 }, area);
        break;
      }
    }
  }
  // Row/column headers. The trial prints them with the same 11pt default font
  // as cells (TASK 117 probe: `Tf 11.000025` = 14.6667px on a letter page).
  const showRowHeader = resolvePrint(pi.showRowHeader(), sheet.options.rowHeaderVisible !== false, page);
  const showColHeader = resolvePrint(pi.showColumnHeader(), sheet.options.colHeaderVisible !== false, page);
  ctx.font = `${Math.max(6, 14.666666666666666 * scale)}px Calibri`;
  ctx.fillStyle = '#444444';
  if (showColHeader && rows.length) {
    // Centred in the header band inside the area (official: the 11pt line box
    // fills the 15pt band exactly, i.e. vertically centred).
    const bandTop = area.y + offsetY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const col of columns) ctx.fillText(colLetters(col.index), col.x + col.width / 2, (bandTop + rows[0].y) / 2);
  }
  if (showRowHeader && columns.length) {
    // Official: row numbers are horizontally CENTRED in the row-header band.
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const bandCenter = area.x + offsetX + page.columnPage.headerSize * scale / 2;
    for (const row of rows) ctx.fillText(String(row.index + 1), bandCenter, row.y + row.height / 2);
  }
  // Anchored pictures (TASK 117 probe `off-pics.pdf`): each picture prints on
  // the page(s) carrying its anchor row/column, at the anchor's page position
  // plus its offset within the anchor cell, scaled with the page.
  if (rows.length && columns.length) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(area.x, area.y, area.width, area.height);
    ctx.clip();
    for (const pic of sheet.pictures.all()) {
      if (pic.isVisible() === false) continue;
      const src = (pic as unknown as { src?: () => unknown }).src?.();
      const image = typeof src === 'string' ? images[src] : undefined;
      if (!image) continue;
      const px = Number(pic.x()), py = Number(pic.y());
      const anchorRow = Math.max(0, Math.min(rowLayout.indexAtOffset(py), rowLayout.count - 1));
      const anchorCol = Math.max(0, Math.min(colLayout.indexAtOffset(px), colLayout.count - 1));
      const at = rows.find((r) => r.index === anchorRow);
      const left = columns.find((c) => c.index === anchorCol);
      if (!at || !left) continue;
      ctx.drawImage(image,
        left.x + (px - colLayout.prefixSum(anchorCol)) * scale,
        at.y + (py - rowLayout.prefixSum(anchorRow)) * scale,
        Number(pic.width()) * scale, Number(pic.height()) * scale);
    }
    ctx.restore();
  }
  if (bgImage && bgInfo?.option?.paintOrder === 'over-content') drawBackgroundImage(ctx, bgImage, bgInfo.option, area);
  paintPageHeaderFooter(ctx, pi, page, { pageNumber: page.pageNumber, pageCount }, images, area, margin);
  for (const item of pi.watermark()) {
    const image = images[item.imageSrc];
    if (!image || !watermarkMatchesPage(item.page, page.pageNumber)) continue;
    ctx.drawImage(image, area.x + item.x, area.y + item.y, item.width, item.height);
  }
  ctx.restore();
}

function resolvePrint(value: number, optionVisible: boolean, page: PageModel): boolean {
  switch (Number(value)) {
    case Print.PrintVisibilityType.hide: return false;
    case Print.PrintVisibilityType.show: return true;
    case Print.PrintVisibilityType.showOnce: return page.pageNumberInSheet === 1;
    default: return optionVisible;
  }
}

function watermarkMatchesPage(spec: string, pageNumber: number): boolean {
  const text = String(spec ?? 'all').trim().toLowerCase();
  if (!text || text === 'all') return true;
  if (text === 'odd') return pageNumber % 2 === 1;
  if (text === 'even') return pageNumber % 2 === 0;
  return text.split(',').some((part) => {
    const chunk = part.trim();
    if (!chunk) return false;
    const dash = chunk.split('-');
    const start = Number.parseInt(dash[0], 10);
    const end = dash.length > 1 ? Number.parseInt(dash[1], 10) : start;
    return Number.isFinite(start) && pageNumber >= start && pageNumber <= (Number.isFinite(end) ? end : start);
  });
}

function drawBackgroundImage(
  ctx: PrintTargetContext,
  image: HTMLImageElement,
  option: { layout?: unknown },
  area: RectXYWH,
): void {
  if (option.layout === 'repeat') {
    const pattern = ctx.createPattern(image, 'repeat');
    if (pattern) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(area.x, area.y, area.width, area.height);
      ctx.clip();
      ctx.fillStyle = pattern;
      ctx.fillRect(area.x, area.y, area.width, area.height);
      ctx.restore();
      return;
    }
  }
  ctx.drawImage(image, area.x, area.y, area.width, area.height);
}

function spanColumnsWidth(columns: { index: number; x: number; width: number }[], span: { col: number; colCount: number }): number {
  const first = columns.find((c) => c.index === span.col);
  if (!first) return 0;
  let end = first.x + first.width;
  for (let i = 1; i < span.colCount; i++) {
    const next = columns.find((c) => c.index === span.col + i);
    if (next) end = Math.max(end, next.x + next.width);
  }
  return end - first.x;
}
function spanRowsHeight(rows: { index: number; y: number; height: number }[], span: { row: number; rowCount: number }): number {
  const first = rows.find((r) => r.index === span.row);
  if (!first) return 0;
  let end = first.y + first.height;
  for (let i = 1; i < span.rowCount; i++) {
    const next = rows.find((r) => r.index === span.row + i);
    if (next) end = Math.max(end, next.y + next.height);
  }
  return end - first.y;
}

function drawCellText(
  ctx: PrintTargetContext,
  text: string,
  value: unknown,
  style: Style,
  rect: RectXYWH,
  sheet: Worksheet,
  scale: number,
  anchor?: { row: number; col: number; colCount: number },
  forcedSpill?: { left: number; right: number },
  pageArea?: RectXYWH,
): void {
  let font = typeof style.font === 'string' && style.font ? style.font : '';
  if (!font) {
    const fonts = sheet._themeFonts?.() ?? ['Calibri', 'Calibri'];
    font = `11pt ${style.themeFont === 'Heading' ? fonts[0] : fonts[1]}`;
  }
  ctx.font = scaleFont(font, scale);
  ctx.fillStyle = resolveColor(String(style.foreColor ?? 'black'));
  const align = printTextAlign(style, value);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const inset = 2 * scale;
  const lines = style.wordWrap ? wrapText(ctx, text, rect.width - inset * 2) : [text];
  const lineHeight = measureLineHeight(ctx);
  const total = lines.length * lineHeight;
  const vAlign = Number(style.vAlign ?? 2);
  // Wrapped text that does not fit the row prints TOP-anchored with the rest
  // clipped (TASK 117 probe `v2-official-inv.pdf`: `Articolo numero …` wraps
  // to three lines in a one-line row and only the first line appears, its box
  // starting at the cell's top edge; any other vAlign is ignored then).
  let ty = style.wordWrap && total > rect.height
    ? rect.y + lineHeight / 2
    : vAlign === 0 ? rect.y + inset + lineHeight / 2 : vAlign === 1 ? rect.y + rect.height / 2 - total / 2 + lineHeight / 2 : rect.y + rect.height - inset - total + lineHeight / 2;
  const tx = ctx.textAlign === 'center' ? rect.x + rect.width / 2 : ctx.textAlign === 'right' ? rect.x + rect.width - inset : rect.x + inset;
  // Clip box: the cell, extended by whatever overflow the neighbouring cells
  // allow (TASK 117 probe `v2-official-inv.pdf`: the reference prints the
  // spill and never clips it at the cell edge; a cell with a value blocks the
  // spill at its left edge), and always limited to the printable page area.
  let clipX = rect.x;
  let clipRight = rect.x + rect.width;
  if (!style.wordWrap && lines.length === 1) {
    const w = Math.max(...lines.map((line) => ctx.measureText(line).width));
    const boxL = ctx.textAlign === 'center' ? tx - w / 2 : ctx.textAlign === 'right' ? tx - w : tx;
    const boxR = ctx.textAlign === 'center' ? tx + w / 2 : ctx.textAlign === 'right' ? tx : tx + w;
    const leftFree = !anchor || !printCellHasContent(sheet, anchor.row, anchor.col - 1);
    const rightFree = !anchor || !printCellHasContent(sheet, anchor.row, anchor.col + anchor.colCount);
    let freeL = false;
    let freeR = false;
    if (forcedSpill) { freeL = forcedSpill.left !== 0; freeR = forcedSpill.right !== 0; }
    else if (align === 'right') freeL = leftFree;
    else if (align === 'left') freeR = rightFree;
    else if (leftFree && rightFree) { freeL = true; freeR = true; }
    if (boxL < clipX && freeL) clipX = boxL - inset;
    if (boxR > clipRight && freeR) clipRight = boxR + inset;
  }
  if (pageArea) {
    clipX = Math.max(clipX, pageArea.x);
    clipRight = Math.min(clipRight, pageArea.x + pageArea.width);
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(clipX, rect.y, Math.max(0, clipRight - clipX), rect.height);
  ctx.clip();
  for (const line of lines) {
    // The reference writer DROPS the glyphs that fall outside the printable
    // window instead of clipping them mid-glyph (probes `v2-official-inv.pdf`
    // p4 shows only the visible tail `12,44` of the spilled `TOTALE …`, and
    // `v2-official-zoom150.pdf` p1 cuts `Cliente…` at the page edge). Paint
    // the same visible substring.
    const fullW = ctx.measureText(line).width;
    const boxStart = ctx.textAlign === 'center' ? tx - fullW / 2 : ctx.textAlign === 'right' ? tx - fullW : tx;
    let shown = line;
    let shownX = tx;
    let shownW = fullW;
    if (line && (boxStart < clipX - 0.01 || boxStart + fullW > clipRight + 0.01)) {
      const xs: number[] = [0];
      for (let i = 0; i < line.length; i++) xs.push(ctx.measureText(line.slice(0, i + 1)).width);
      let i0 = -1;
      let i1 = line.length;
      for (let i = 0; i < line.length; i++) {
        if (i0 < 0 && boxStart + xs[i + 1] > clipX) i0 = i;
        if (i0 >= 0 && boxStart + xs[i] >= clipRight) { i1 = i; break; }
      }
      if (i0 < 0) continue;
      shown = line.slice(i0, i1);
      shownX = boxStart + xs[i0];
      shownW = xs[i1] - xs[i0];
      ctx.textAlign = 'left';
    }
    ctx.fillText(shown, shownX, ty);
    if (String(style.textDecoration ?? '').includes('underline')) {
      const w = Math.min(shownW, Math.max(0, clipRight - clipX) - inset * 2);
      const sx = ctx.textAlign === 'center' ? shownX - w / 2 : ctx.textAlign === 'right' ? shownX - w : shownX;
      ctx.fillRect(sx, ty + lineHeight / 2 - 1, w, 1);
    }
    ty += lineHeight;
  }
  ctx.restore();
}

function measureLineHeight(ctx: PrintTargetContext): number {
  const match = /([\d.]+)px/.exec(ctx.font);
  return Math.ceil((match ? Number(match[1]) : 14) * 1.2);
}

function scaleFont(font: string, scale: number): string {
  return font.replace(/([\d.]+)(px|pt)/, (_, size: string, unit: string) => `${(Number(size) * (unit === 'pt' ? 4 / 3 : 1) * scale).toFixed(4)}px`);
}

function wrapText(ctx: PrintTargetContext, text: string, width: number): string[] {
  const result: string[] = [];
  for (const paragraph of String(text).split('\n')) {
    let line = '';
    for (const token of paragraph.match(/\S+\s*|\s+/g) ?? ['']) {
      const trimmed = token.trimEnd();
      const spaces = token.slice(trimmed.length);
      if (line && ctx.measureText(line + trimmed).width > width) {
        result.push(line.trimEnd());
        line = '';
      }
      if (!line && trimmed && ctx.measureText(trimmed).width > width) {
        // A single word wider than the line breaks mid-word, per character
        // (TASK 117 probe `g7e.pdf`: 60 `W` print as 8-character lines).
        let part = '';
        for (const ch of trimmed) {
          if (part && ctx.measureText(part + ch).width > width) {
            result.push(part);
            part = '';
          }
          part += ch;
        }
        line = part + spaces;
        continue;
      }
      line += token;
    }
    result.push(line.trimEnd());
  }
  return result;
}

function drawBorders(ctx: PrintTargetContext, style: Style, rect: RectXYWH, scale: number): void {
  const sides: [unknown, number, number, number, number][] = [
    [style.borderTop, rect.x, rect.y, rect.x + rect.width, rect.y],
    [style.borderBottom, rect.x, rect.y + rect.height, rect.x + rect.width, rect.y + rect.height],
    [style.borderLeft, rect.x, rect.y, rect.x, rect.y + rect.height],
    [style.borderRight, rect.x + rect.width, rect.y, rect.x + rect.width, rect.y + rect.height],
  ];
  for (const [border, x1, y1, x2, y2] of sides) {
    const kind = borderStyleOf(border);
    if (!kind) continue;
    ctx.strokeStyle = borderColorOf(border, '#000000');
    ctx.lineWidth = Math.max(1, borderWidth(kind) * scale);
    const dash = DASH_PATTERNS[kind];
    ctx.setLineDash(dash ? dash.map((v) => v * scale) : []);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

/** Format a Date with the current culture's short date/short time pattern
 *  (`DateTimeFormat.shortDatePattern` / `shortTimePattern`, .NET-style tokens).
 *  Header/footer `&D`/`&T` follow the workbook culture, not the browser locale
 *  (TASK 117: an Italian user sees `27/11/2026`, not `11/27/2026`). Trial
 *  probes `cx2-*`/`cx3-*`/`cx4-*`: only `shortDatePattern`/`shortTimePattern`
 *  are consulted (`longDatePattern`, `fullDateTimePattern` and
 *  `defaultDatePattern` are ignored); a registered culture with an empty
 *  `CultureInfo` formats with its constructor defaults `MM/dd/yyyy`/`HH:mm`;
 *  an unregistered culture name falls back to that same built-in base (no
 *  `en-gb`→`en` or `it-it`→`it` prefix chain). */
export function cultureDateTimeText(date: Date, patternKey: string, fallback: string): string {
  const culture = CultureManager.getCultureInfo(CultureManager.culture()) as CultureInfo | undefined;
  const tf = culture?.DateTimeFormat as Record<string, unknown> | undefined;
  const pattern = (tf?.[patternKey] as string | undefined) ?? fallback;
  const months = (tf?.monthNames as string[] | undefined) ?? [];
  const abbrMonths = (tf?.abbreviatedMonthNames as string[] | undefined) ?? [];
  const days = (tf?.dayNames as string[] | undefined) ?? [];
  const abbrDays = (tf?.abbreviatedDayNames as string[] | undefined) ?? [];
  const pad = (n: number) => String(n).padStart(2, '0');
  const hours12 = date.getHours() % 12 || 12;
  return pattern.replace(/yyyy|yy|MMMM|MMM|MM|M|dddd|ddd|dd|d|HH|H|hh|h|mm|m|ss|s|tt/g, (token) => {
    switch (token) {
      case 'yyyy': return String(date.getFullYear());
      case 'yy': return pad(date.getFullYear() % 100);
      case 'MMMM': return months[date.getMonth()] ?? '';
      case 'MMM': return abbrMonths[date.getMonth()] ?? '';
      case 'MM': return pad(date.getMonth() + 1);
      case 'M': return String(date.getMonth() + 1);
      case 'dddd': return days[date.getDay()] ?? '';
      case 'ddd': return abbrDays[date.getDay()] ?? '';
      case 'dd': return pad(date.getDate());
      case 'd': return String(date.getDate());
      case 'HH': return pad(date.getHours());
      case 'H': return String(date.getHours());
      case 'hh': return pad(hours12);
      case 'h': return String(hours12);
      case 'mm': return pad(date.getMinutes());
      case 'm': return String(date.getMinutes());
      case 'ss': return pad(date.getSeconds());
      case 's': return String(date.getSeconds());
      default: {
        const pm = date.getHours() >= 12;
        const designator = (pm ? tf?.pmDesignator : tf?.amDesignator) as string | undefined;
        return designator ?? (pm ? 'PM' : 'AM');
      }
    }
  });
}

/** Paint the custom header/footer text and images into the margin bands. */
function paintPageHeaderFooter(
  ctx: PrintTargetContext,
  pi: PrintInfo,
  page: PageModel,
  label: { pageNumber: number; pageCount: number },
  images: PageImageMap,
  area: RectXYWH,
  margin: { top: number; bottom: number; left: number; right: number; header: number; footer: number },
): void {
  const options = pi.pageHeaderFooter();
  const scope =
    (page.pageNumberInSheet === 1 && pi.differentFirstPage() ? options.first : undefined) ??
    (pi.differentOddAndEvenPages() ? (label.pageNumber % 2 === 1 ? options.odd : options.even) : undefined) ??
    options.normal;
  if (!scope) return;
  const now = new Date();
  const context = {
    sheetName: page.worksheetName,
    workbookName: page.workbookName,
    pageNumber: label.pageNumber,
    pageCount: label.pageCount,
    date: cultureDateTimeText(now, 'shortDatePattern', 'MM/dd/yyyy'),
    time: cultureDateTimeText(now, 'shortTimePattern', 'HH:mm'),
  };
  const bands: [PageSectionOptions | undefined, number][] = [
    [scope.header, area.y - paperSizePx(margin.header)],
    [scope.footer, area.y + area.height + paperSizePx(margin.footer)],
  ];
  // Official probes `v2-official-mar-narrow.pdf` (top 0.25 < header 0.3: no
  // header/footer printed) vs `v2-official-mar-wide.pdf` (top 1 > header 0.5:
  // printed): the reference drops the bands exactly when the page margin is
  // smaller than the header/footer margin.
  const fits = [margin.top >= margin.header, margin.bottom >= margin.footer];
  ctx.fillStyle = '#000000';
  ctx.textBaseline = 'alphabetic';
  for (let b = 0; b < bands.length; b++) {
    const [section, bandY] = bands[b];
    if (!section || !fits[b]) continue;
    for (const key of ['left', 'center', 'right'] as const) {
      const text = String(section[key] ?? '');
      const image = images[String(section[`${key}Image`] ?? '')];
      const segments = expandHeaderFooter(text, context);
      ctx.font = '11pt Calibri';
      const width = segments.reduce((n, s) => n + ctx.measureText(s.text).width, 0);
      const anchor = key === 'left' ? area.x : key === 'center' ? area.x + area.width / 2 - width / 2 : area.x + area.width - width;
      if (image) ctx.drawImage(image, anchor, bandY - 2);
      if (segments.length) {
        // Footer baseline sits ABOVE its band line (probe: footer text box
        // top = printable bottom + footer margin − ~19 px; header + 10 px).
        const baseline = bandY + (b === 0 ? 10 : -4);
        let cursor = anchor;
        ctx.textAlign = 'left';
        for (const segment of segments) {
          ctx.font = `${segment.bold ? 'bold ' : ''}${segment.italic ? 'italic ' : ''}11pt Calibri`;
          ctx.fillText(segment.text, cursor, baseline);
          cursor += ctx.measureText(segment.text).width;
        }
      }
    }
  }
}

/** Page descriptors per sheet, with the sheet's `pageRange` filter applied. */
export interface PrintSheetPages {
  sheetIndex: number;
  sheet: Worksheet;
  pages: PageModel[];
}

export function collectPrintPages(workbook: Workbook, sheetIndexes: number[]): PrintSheetPages[] {
  const result: PrintSheetPages[] = [];
  for (const index of sheetIndexes) {
    const sheet = workbook.getSheet(index) as Worksheet | null;
    if (!sheet) continue;
    const models = sheetPrintModels(sheet);
    const pageRange = String(sheet.printInfo().pageRange() ?? '');
    const keep = pageRange.trim() ? new Set(parsePageRange(pageRange, models.length)) : null;
    const pages = keep ? models.filter((_, i) => keep.has(i + 1)) : models;
    result.push({ sheetIndex: index, sheet, pages });
  }
  return result;
}

/**
 * Page models of one sheet. A `ReportSheet` in a paginated preview contributes every report
 * page it wants printed (`options.printAllPages`, `printPageIndexes`): the sheet is re-rendered
 * page by page and each page paginates like an ordinary worksheet (TASK 48 hook).
 */
export function sheetPrintModels(sheet: Worksheet): PageModel[] {
  const paginate = () => {
    const paginator = new WorksheetPaginator(sheet);
    paginator.paginate();
    return paginator._models();
  };
  const report = sheet as unknown as { _printPageIndices?: () => number[] | undefined; currentPage?: (value?: number) => number };
  const indexes = report._printPageIndices?.();
  if (!indexes?.length) return paginate();
  const restore = report.currentPage?.();
  const models: PageModel[] = [];
  try {
    for (const page of indexes) { report.currentPage?.(page); models.push(...paginate()); }
  } finally {
    if (restore !== undefined) report.currentPage?.(restore);
  }
  return models;
}

let activePrintFrame: HTMLIFrameElement | null = null;

/**
 * Build the print document and call the browser print dialog. Resolves with
 * the number of printed pages; failures inside `window.print()` (unsupported
 * in headless browsers) are swallowed like the reference component's fire and
 * forget behaviour.
 */
export async function printWorkbookAsync(workbook: Workbook, sheetIndex?: number): Promise<number> {
  const indexes = sheetIndex === undefined || sheetIndex === null
    ? workbook.sheets.map((_, i) => i).filter((i) => workbook.getSheet(i).visible() !== 0)
    : [sheetIndex];
  const runs = collectPrintPages(workbook, indexes);
  const total = runs.reduce((n, run) => n + run.pages.length, 0);
  const sources = [...new Set(runs.flatMap((run) => collectPrintImages(run.sheet)))];
  const images = await loadPrintImages(sources);
  if (typeof document === 'undefined') return total;
  const host = workbook.el;
  if (typeof window !== 'undefined') {
    try { window.dispatchEvent(new Event('beforeprint')); } catch { /* ignore */ }
  }
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  Object.assign(frame.style, { position: 'fixed', right: '0', bottom: '0', width: '4px', height: '4px', border: '0', visibility: 'hidden' });
  (host ?? document.body).appendChild(frame);
  activePrintFrame?.remove();
  activePrintFrame = frame;
  const doc = frame.contentDocument!;
  doc.open();
  doc.write(
    '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' +
    'body{margin:0} .gc-printPage{page-break-after: always;position:relative;overflow:hidden}' +
    '.grayscale{filter: grayscale(100%)} canvas{display:block}' +
    '</style></head><body></body></html>',
  );
  doc.close();
  for (const run of runs) {
    const pi = run.sheet.printInfo();
    const quality = Math.max(1, Math.min(4, Math.round(Number(pi.qualityFactor()) || 2)));
    run.pages.forEach((page) => {
      const wrapper = doc.createElement('div');
      wrapper.className = 'gc-printPage' + (pi.blackAndWhite() ? ' grayscale' : '');
      wrapper.style.width = `${page.paperSize.width}px`;
      wrapper.style.height = `${page.paperSize.height}px`;
      const canvas = doc.createElement('canvas');
      canvas.width = Math.round(page.paperSize.width * quality);
      canvas.height = Math.round(page.paperSize.height * quality);
      canvas.style.width = `${page.paperSize.width}px`;
      canvas.style.height = `${page.paperSize.height}px`;
      let ctx: CanvasRenderingContext2D | null = canvas.getContext('2d');
      if (!ctx) {
        // jsdom (test) canvases have no 2d context: paint through a detached
        // canvas from the main document so the print pipeline still runs.
        const detached = document.createElement('canvas');
        detached.width = canvas.width;
        detached.height = canvas.height;
        ctx = detached.getContext('2d');
      }
      if (!ctx) throw new Error('No 2d context available for printing');
      ctx.scale(quality, quality);
      paintPrintPage(ctx, run.sheet, page, images, run.pages.length);
      wrapper.appendChild(canvas);
      doc.body.appendChild(wrapper);
    });
  }
  const contentWindow = frame.contentWindow as (Window & { print?(): void }) | null;
  try {
    contentWindow?.focus?.();
    contentWindow?.print?.();
  } catch { /* headless environments may not implement print() */ }
  if (typeof window !== 'undefined') {
    try { window.dispatchEvent(new Event('afterprint')); } catch { /* ignore */ }
  }
  return total;
}

/** Synchronous entry point used by `Workbook.print()`. */
export function printWorkbook(workbook: Workbook, sheetIndex?: number): void {
  const valid = sheetIndex === undefined ||
    (typeof sheetIndex === 'number' && Number.isInteger(sheetIndex) && sheetIndex >= 0 && sheetIndex < workbook.getSheetCount());
  if (!valid) throw new Error('Invalid  sheet index.');
  void printWorkbookAsync(workbook, sheetIndex);
}

/* ------------------------------------------------------- print-line cache */

const printLineCache = new WeakMap<Worksheet, { rows: number[]; cols: number[] }>();

/** Row/column indices starting a new page, for the on-screen print line. */
export function getPrintLines(sheet: Worksheet): { rows: number[]; cols: number[] } {
  const cached = printLineCache.get(sheet);
  if (cached) return cached;
  const value = printPageStarts(sheet);
  printLineCache.set(sheet, value);
  return value;
}

export function invalidatePrintLines(sheet?: Worksheet): void {
  if (sheet) printLineCache.delete(sheet);
}

/* ------------------------------------------------------- print preview hook --- */

/**
 * Symbol key under which the core exposes the print-preview page geometry and
 * painting primitives on the `GC.Spread.Sheets.Print` namespace (TASK 108, the
 * Designer backstage preview pane). Hidden from `Object.keys`, the same
 * internal-hook style as the IO file-parser hook.
 */
export const PRINT_PREVIEW_HOOK = Symbol.for('@opensheets/print-preview-api');

/** @internal Value installed at `GC.Spread.Sheets.Print[PRINT_PREVIEW_HOOK]`. */
export const printPreviewApi = {
  collectPrintPages,
  collectPrintImages,
  sheetPrintModels,
  loadPrintImages,
  paintPrintPage,
};
