/**
 * The trial's ten Quick Layout presets — the ABSOLUTE chart state each layout
 * writes, read on the trial cell-by-cell through the public chart getters after
 * clicking every gallery item (`.probe/t74/measure24-official.json`; legend
 * enum 1=top 2=right 3=left 4=bottom, data-label positions 2=center 3=inside
 * base 4=inside end 6=outside end). `title:false` = the trial removes the
 * title object entirely; our core keeps an auto-title getter, so the designer
 * hides it as an empty 0pt text (see STATUS TASK 74 "known gaps").
 */
export interface ChartLayoutPatch {
  key: 'primaryCategory' | 'primaryValue';
  visible?: boolean;
  titleText?: string;
  major?: boolean;
  minor?: boolean;
}
export interface ChartLayoutPreset {
  title: boolean;
  legendVisible: boolean;
  legendPosition: number;
  labelsShow: boolean;
  labelsPosition: number;
  axes: ChartLayoutPatch[];
}
export const quickLayoutPresets: ChartLayoutPreset[] = [
  /* 1 */ {
    title: true,
    legendVisible: true,
    legendPosition: 2,
    labelsShow: false,
    labelsPosition: 6,
    axes: [
      { key: 'primaryCategory', visible: true },
      { key: 'primaryValue', visible: true, major: true, minor: false },
    ],
  },
  /* 2 */ {
    title: true,
    legendVisible: true,
    legendPosition: 1,
    labelsShow: true,
    labelsPosition: 6,
    axes: [
      { key: 'primaryCategory', visible: true },
      { key: 'primaryValue', visible: false, major: false, minor: false },
    ],
  },
  /* 3 */ {
    title: true,
    legendVisible: true,
    legendPosition: 4,
    labelsShow: false,
    labelsPosition: 6,
    axes: [
      { key: 'primaryCategory', visible: true },
      { key: 'primaryValue', visible: true, major: true, minor: false },
    ],
  },
  /* 4 */ {
    title: false,
    legendVisible: true,
    legendPosition: 4,
    labelsShow: true,
    labelsPosition: 6,
    axes: [
      { key: 'primaryCategory', visible: true },
      { key: 'primaryValue', visible: true, major: false, minor: false },
    ],
  },
  /* 5 */ {
    title: true,
    legendVisible: false,
    legendPosition: 2,
    labelsShow: true,
    labelsPosition: 6,
    axes: [
      { key: 'primaryCategory', visible: true },
      {
        key: 'primaryValue',
        visible: true,
        major: true,
        minor: false,
        titleText: 'Axis Titles',
      },
    ],
  },
  /* 6 */ {
    title: false,
    legendVisible: true,
    legendPosition: 2,
    labelsShow: false,
    labelsPosition: 6,
    axes: [
      { key: 'primaryCategory', visible: true, titleText: 'Axis Titles' },
      {
        key: 'primaryValue',
        visible: true,
        major: true,
        minor: true,
        titleText: 'Axis Titles',
      },
    ],
  },
  /* 7 */ {
    title: true,
    legendVisible: false,
    legendPosition: 2,
    labelsShow: false,
    labelsPosition: 6,
    axes: [
      { key: 'primaryCategory', visible: true, titleText: 'Axis Titles' },
      {
        key: 'primaryValue',
        visible: true,
        major: false,
        minor: false,
        titleText: 'Axis Titles',
      },
    ],
  },
  /* 8 */ {
    title: true,
    legendVisible: true,
    legendPosition: 2,
    labelsShow: false,
    labelsPosition: 6,
    axes: [
      { key: 'primaryCategory', visible: true, titleText: 'Axis Titles' },
      {
        key: 'primaryValue',
        visible: true,
        major: true,
        minor: false,
        titleText: 'Axis Titles',
      },
    ],
  },
  /* 9 */ {
    title: true,
    legendVisible: true,
    legendPosition: 2,
    labelsShow: true,
    labelsPosition: 4,
    axes: [
      { key: 'primaryCategory', visible: true, titleText: '' },
      {
        key: 'primaryValue',
        visible: true,
        major: true,
        minor: false,
        titleText: '',
      },
    ],
  },
  /* 10 */ {
    title: false,
    legendVisible: true,
    legendPosition: 2,
    labelsShow: false,
    labelsPosition: 4,
    axes: [
      { key: 'primaryCategory', visible: true, titleText: '' },
      {
        key: 'primaryValue',
        visible: true,
        major: true,
        minor: false,
        titleText: '',
      },
    ],
  },
];

/** The trial's six Chart Styles — again absolute states from `.probe/t74/measure24-official.json`. */
export const chartStylePresets: {
  pcMajor: boolean;
  pvMajor: boolean;
  legendPosition: number;
  labelsShow: boolean;
  chartBack: string;
  chartInk: string;
}[] = [
  {
    pcMajor: false,
    pvMajor: true,
    legendPosition: 4,
    labelsShow: false,
    chartBack: 'background 1 0',
    chartInk: 'rgb(89,89,89)',
  },
  {
    pcMajor: true,
    pvMajor: true,
    legendPosition: 4,
    labelsShow: false,
    chartBack: 'background 1 0',
    chartInk: 'rgb(89,89,89)',
  },
  {
    pcMajor: false,
    pvMajor: true,
    legendPosition: 4,
    labelsShow: false,
    chartBack: 'rgb(93,93,93)',
    chartInk: 'rgb(255,255,255)',
  },
  {
    pcMajor: false,
    pvMajor: true,
    legendPosition: 1,
    labelsShow: false,
    chartBack: 'background 1 0',
    chartInk: 'rgb(89,89,89)',
  },
  {
    pcMajor: true,
    pvMajor: true,
    legendPosition: 4,
    labelsShow: false,
    chartBack: 'rgb(93,93,93)',
    chartInk: 'rgb(255,255,255)',
  },
  {
    pcMajor: true,
    pvMajor: false,
    legendPosition: 1,
    labelsShow: true,
    chartBack: 'background 1 0',
    chartInk: 'rgb(89,89,89)',
  },
];
