import type { Worksheet } from '../core-internals.ts';
import type { PageSetupDraft } from './types.ts';
import { printInfoInternals, printInfoOf } from '../core-internals.ts';
import { PAPER_ITEMS } from './presets.ts';
import type { GC as Core } from '@mescius/spread-sheets';
import { parseRangeAddress } from './addresses.ts';
import { parseRowRange, parseColumnRange } from './repeat-ranges.ts';

/** Apply a submitted dialog draft to the sheet's printInfo. */
export function applyPageSetupDraft(
  sheet: Worksheet,
  draft: PageSetupDraft,
): void {
  const pi = printInfoOf(sheet);
  pi.orientation(draft.orientation === 2 ? 2 : 1);
  /* TASK 149 (ex/page-page adjust-0/fit-0/quality-0-ok, official): a typed 0 clamps to the control's
   * minimum (zoom 10%, fit 1 page, quality 1) and the clamped value is committed — earlier the `||`
   * fallbacks swallowed 0 and nothing was written. A non-numeric entry keeps the default. */
  if (draft.scaling === 'adjust') {
    const rawAdjust = Number(draft.adjust);
    const percent = Number.isFinite(rawAdjust)
      ? Math.max(10, Math.min(400, rawAdjust))
      : 100;
    pi.zoomFactor(percent / 100);
    pi.fitPagesWide(-1).fitPagesTall(-1);
  } else {
    const wide = Number.parseInt(draft.fitWide, 10);
    const tall = Number.parseInt(draft.fitTall, 10);
    pi.fitPagesWide(Number.isFinite(wide) ? Math.max(1, wide) : -1);
    pi.fitPagesTall(Number.isFinite(tall) ? Math.max(1, tall) : -1);
  }
  const paper = PAPER_ITEMS.find((item) => item.text === draft.paperName);
  if (paper) pi.paperSize().kind(paper.kind);
  const rawQuality = Number(draft.quality);
  const quality = Number.isFinite(rawQuality)
    ? Math.max(1, Math.min(8, Math.round(rawQuality)))
    : 2;
  pi.qualityFactor(quality);
  /* TASK 146 battery (page-setup/__pageSetup ok/ok-cancel, official probe): committing Page Setup
   * with "Auto" writes an EXPLICIT `firstPageNumber: null` into the JSON (the untouched baseline
   * keeps the key out; the committed printInfo carries the null); only a typed number is stored. */
  const first =
    String(draft.firstPage).trim().toLowerCase() === 'auto'
      ? null
      : Number.parseInt(String(draft.firstPage), 10);
  printInfoInternals(pi).firstPageNumber(
    first !== null && Number.isFinite(first) && first > 0 ? first : null,
  );
  const inch = (value: unknown): number =>
    Math.max(0, Math.round(Number(value) * 100));
  pi.margin({
    top: inch(draft.margins.top),
    bottom: inch(draft.margins.bottom),
    left: inch(draft.margins.left),
    right: inch(draft.margins.right),
    header: inch(draft.margins.header),
    footer: inch(draft.margins.footer),
  });
  const centering: Core.Spread.Sheets.Print.PrintCentering =
    (draft.centerH ? 1 : 0) | (draft.centerV ? 2 : 0);
  pi.centering(centering);
  pi.differentFirstPage(!!draft.differentFirstPage);
  pi.differentOddAndEvenPages(!!draft.differentOddAndEvenPages);
  pi.pageHeaderFooter({
    normal: {
      // TASK 146 battery (__pageSetup/ok, official probe): the trial writes the six section keys —
      // the image slots included, empty — into the JSON once Page Setup commits.
      header: {
        left: draft.header.left,
        center: draft.header.center,
        right: draft.header.right,
        leftImage: '',
        centerImage: '',
        rightImage: '',
      },
      footer: {
        left: draft.footer.left,
        center: draft.footer.center,
        right: draft.footer.right,
        leftImage: '',
        centerImage: '',
        rightImage: '',
      },
    },
  });
  // Print area.
  const area = parseRangeAddress(draft.printArea);
  if (area) {
    pi.rowStart(area.row1);
    pi.columnStart(area.col1);
    pi.rowEnd(area.row2);
    pi.columnEnd(area.col2);
  } else {
    pi.rowStart(-1);
    pi.columnStart(-1);
  }
  const rows = parseRowRange(draft.repeatRows);
  pi.repeatRowStart(rows ? rows.start : -1);
  pi.repeatRowEnd(rows ? rows.end : -1);
  const columns = parseColumnRange(draft.repeatColumns);
  pi.repeatColumnStart(columns ? columns.start : -1);
  pi.repeatColumnEnd(columns ? columns.end : -1);
  pi.showGridLine(!!draft.printGridlines);
  pi.showBorder(draft.showBorder !== false);
  pi.blackAndWhite(!!draft.blackAndWhite);
  const headerVisibility = draft.headings ? 2 : 1;
  pi.showRowHeader(headerVisibility);
  pi.showColumnHeader(headerVisibility);
  /* TASK 146 battery (__pageSetup/ok, official probe): the trial's Page Setup footer always commits
   * the radio state — 1 (Down, then over) or 2 — never the untouched 0, so the JSON gains pageOrder. */
  pi.pageOrder(Number(draft.pageOrder) === 2 ? 2 : 1);
}
