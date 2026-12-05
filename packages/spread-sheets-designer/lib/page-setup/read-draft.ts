import type { Worksheet } from '../core-internals.ts';
import type { PageSetupDraft } from './types.ts';
import { printInfoOf, printInfoInternals } from '../core-internals.ts';
import { PAPER_ITEMS } from './presets.ts';
import { printAreaText, addressFrom } from './addresses.ts';

/** Snapshot the sheet's print settings into the dialog draft. */
export function pageSetupDraft(sheet: Worksheet): PageSetupDraft {
  const pi = printInfoOf(sheet);
  const margin = printInfoInternals(pi)._marginEffective();
  const hf = pi.pageHeaderFooter();
  const normal = hf?.normal ?? {
    header: { left: '', center: '', right: '' },
    footer: { left: '', center: '', right: '' },
  };
  const first = pi.differentFirstPage() ? hf?.first : undefined;
  const odd = pi.differentOddAndEvenPages() ? hf?.odd : undefined;
  const scope = first ?? odd ?? normal;
  const paperName =
    PAPER_ITEMS.find((item) => item.kind === pi.paperSize().kind())?.text ??
    'Letter';
  const centering = Number(pi.centering());
  return {
    orientation: Number(pi.orientation()),
    scaling: pi.fitPagesWide() > 0 || pi.fitPagesTall() > 0 ? 'fit' : 'adjust',
    adjust: Math.round(Number(pi.zoomFactor()) * 100),
    fitWide: pi.fitPagesWide() > 0 ? String(pi.fitPagesWide()) : '',
    fitTall: pi.fitPagesTall() > 0 ? String(pi.fitPagesTall()) : '',
    paperName,
    quality: Number(pi.qualityFactor()),
    firstPage:
      Number(pi.firstPageNumber()) > 1 ? String(pi.firstPageNumber()) : 'Auto',
    margins: {
      top: margin.top / 100,
      bottom: margin.bottom / 100,
      left: margin.left / 100,
      right: margin.right / 100,
      header: margin.header / 100,
      footer: margin.footer / 100,
    },
    centerH: centering === 1 || centering === 3,
    centerV: centering === 2 || centering === 3,
    differentFirstPage: !!pi.differentFirstPage(),
    differentOddAndEvenPages: !!pi.differentOddAndEvenPages(),
    header: {
      left: scope?.header?.left ?? '',
      center: scope?.header?.center ?? '',
      right: scope?.header?.right ?? '',
    },
    footer: {
      left: scope?.footer?.left ?? '',
      center: scope?.footer?.center ?? '',
      right: scope?.footer?.right ?? '',
    },
    printArea: printAreaText(pi),
    repeatRows: addressFrom(pi, 'row', pi.repeatRowStart(), pi.repeatRowEnd()),
    repeatColumns: addressFrom(
      pi,
      'column',
      pi.repeatColumnStart(),
      pi.repeatColumnEnd(),
    ),
    printGridlines: !!pi.showGridLine(),
    showBorder: pi.showBorder() !== false,
    blackAndWhite: !!pi.blackAndWhite(),
    headings:
      Number(pi.showRowHeader()) !== 1 && Number(pi.showColumnHeader()) !== 1,
    pageOrder: Number(pi.pageOrder()),
  };
}
