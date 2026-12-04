/** Official collapse order and 1px thresholds re-measured from the v19 trial (smooth 1px resizes, 2026-11-17). */
export const ribbonCollapseThresholds: Record<
  string,
  { label: string; width: number }[]
> = {
  home: [
    { label: "Editing", width: 1565 },
    { label: "Cells", width: 1407 },
    { label: "Styles", width: 1295 },
    { label: "Number", width: 982 },
    { label: "Alignment", width: 913 },
    { label: "Font", width: 693 },
    { label: "Clipboard", width: 530 },
    { label: "Undo", width: 504 },
  ],
  insert: [
    { label: "Controls", width: 896 },
    { label: "Illustrations", width: 824 },
    { label: "Charts", width: 673 },
  ],
  pageLayout: [
    { label: "Sheet Options", width: 1177 },
    { label: "Scale to Fit", width: 988 },
    { label: "Background", width: 893 },
    { label: "Page Setup", width: 782 },
  ],
  formulas: [
    { label: "Calculation", width: 1088 },
    { label: "Formula Auditing", width: 954 },
    { label: "Functions Library", width: 872 },
  ],
  data: [
    { label: "Outline", width: 896 },
    { label: "Data Tools", width: 821 },
    { label: "Sort & Filter", width: 671 },
    { label: "Queries & Connections", width: 520 },
  ],
  review: [],
  view: [
    { label: "Viewport", width: 997 },
    { label: "Zoom", width: 908 },
    { label: "Show/Hide", width: 787 },
  ],
  settings: [],
};
