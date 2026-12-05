import type {
  PageSectionOptions,
  PageHeaderFooterInput,
  PageHeaderFooterOptions,
  WatermarkItem,
  PrintMargins,
} from './print-option-types.ts';
export type {
  PrintInfoPlain,
  PageSectionOptions,
  PageHeaderFooterInput,
  PageHeaderFooterOptions,
  PageCustomHeaderFooterOptions,
  WatermarkItem,
  PrintMargins,
} from './print-option-types.ts';
import { GC } from '../generated/enums.ts';

const Print = GC.Spread.Sheets.Print;

const SECTION_KEYS: (keyof PageSectionOptions)[] = [
  'left',
  'center',
  'right',
  'leftImage',
  'centerImage',
  'rightImage',
];
function cloneSection(
  section: Partial<PageSectionOptions> | undefined,
): PageSectionOptions {
  // Every required section key is assigned by the loop below before returning.
  const base = {} as PageSectionOptions;
  for (const key of SECTION_KEYS) base[key] = String(section?.[key] ?? '');
  return base;
}
export function cloneHeaderFooter(
  value: PageHeaderFooterInput | undefined,
): PageHeaderFooterOptions {
  return {
    header: cloneSection(value?.header),
    footer: cloneSection(value?.footer),
  };
}

/** Defaults verified against the trial (fresh sheet, `new PrintInfo()`). */
export const PRINT_INFO_DEFAULTS = {
  bestFitColumns: false,
  bestFitRows: false,
  blackAndWhite: false,
  centering: 0,
  differentFirstPage: false,
  differentOddAndEvenPages: false,
  firstPageNumber: 1,
  fitPagesTall: -1,
  fitPagesWide: -1,
  orientation: Print.PrintPageOrientation.portrait,
  pageOrder: Print.PrintPageOrder.auto,
  pageRange: '',
  qualityFactor: 2,
  repeatColumnEnd: -1,
  repeatColumnStart: -1,
  repeatRowEnd: -1,
  repeatRowStart: -1,
  showBorder: true,
  showColumnHeader: Print.PrintVisibilityType.inherit,
  showGridLine: false,
  showRowHeader: Print.PrintVisibilityType.inherit,
  useMax: true,
  zoomFactor: 1,
  // Preserve the published element type even though the default array is empty.
  watermark: [] as WatermarkItem[],
  // Retain the exported defaults' named PrintMargins type.
  margin: {
    top: 75,
    bottom: 75,
    left: 70,
    right: 70,
    header: 30,
    footer: 30,
  } as PrintMargins,
};

/** The print area persists as this sheet-scoped defined name. */
export const PRINT_AREA_NAME = 'Print_Area';
