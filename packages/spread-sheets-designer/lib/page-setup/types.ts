export type PageSetupTab = 'page' | 'margins' | 'header' | 'print';

export interface PageSetupDraft {
  orientation: number; // 1 portrait, 2 landscape (PrintPageOrientation)
  scaling: 'adjust' | 'fit';
  adjust: number; // percent, 10..400
  fitWide: string; // '' = automatic
  fitTall: string;
  paperName: string;
  quality: number;
  firstPage: string; // 'Auto' or a number
  margins: {
    top: number;
    bottom: number;
    left: number;
    right: number;
    header: number;
    footer: number;
  }; // inches
  centerH: boolean;
  centerV: boolean;
  differentFirstPage: boolean;
  differentOddAndEvenPages: boolean;
  header: { left: string; center: string; right: string };
  footer: { left: string; center: string; right: string };
  printArea: string;
  repeatRows: string;
  repeatColumns: string;
  printGridlines: boolean;
  showBorder: boolean;
  blackAndWhite: boolean;
  headings: boolean;
  pageOrder: number; // 0 auto, 1 downThenOver, 2 overThenDown
}
