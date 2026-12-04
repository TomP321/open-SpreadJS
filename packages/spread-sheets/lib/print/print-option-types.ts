export interface PrintMargins {
  top: number;
  bottom: number;
  left: number;
  right: number;
  header: number;
  footer: number;
}

export interface PageSectionOptions {
  left: string;
  center: string;
  right: string;
  leftImage: string;
  centerImage: string;
  rightImage: string;
}

export interface PageHeaderFooterOptions {
  header: PageSectionOptions;
  footer: PageSectionOptions;
}

export interface PageCustomHeaderFooterOptions {
  normal?: PageHeaderFooterOptions;
  first?: PageHeaderFooterOptions;
  odd?: PageHeaderFooterOptions;
  even?: PageHeaderFooterOptions;
}

export interface WatermarkItem {
  x: number;
  y: number;
  width: number;
  height: number;
  imageSrc: string;
  page: string;
}

/** Types of the scalar fields kept in `PrintInfo._plain`. */
export interface PrintInfoPlain {
  bestFitColumns: boolean;
  bestFitRows: boolean;
  blackAndWhite: boolean;
  centering: number;
  differentFirstPage: boolean;
  differentOddAndEvenPages: boolean;
  firstPageNumber: number;
  fitPagesTall: number;
  fitPagesWide: number;
  orientation: number;
  pageOrder: number;
  pageRange: string;
  qualityFactor: number;
  repeatColumnEnd: number;
  repeatColumnStart: number;
  repeatRowEnd: number;
  repeatRowStart: number;
  showBorder: boolean;
  showColumnHeader: number;
  showGridLine: boolean;
  showRowHeader: number;
  useMax: boolean;
  zoomFactor: number;
  watermark: WatermarkItem[];
}

/** Header/footer scope objects accepted by `pageHeaderFooter()` (partial sections allowed). */
export interface PageHeaderFooterInput {
  header?: Partial<PageSectionOptions>;
  footer?: Partial<PageSectionOptions>;
}
