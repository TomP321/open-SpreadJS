/** Margins presets (hundredths of an inch) as shown by the trial's menu. */
export const MARGIN_PRESETS: Record<
  'Normal' | 'Wide' | 'Narrow',
  {
    top: number;
    bottom: number;
    left: number;
    right: number;
    header: number;
    footer: number;
  }
> = {
  Normal: { top: 75, bottom: 75, left: 70, right: 70, header: 30, footer: 30 },
  Wide: {
    top: 100,
    bottom: 100,
    left: 100,
    right: 100,
    header: 50,
    footer: 50,
  },
  Narrow: { top: 75, bottom: 75, left: 25, right: 25, header: 30, footer: 30 },
};

/** Paper sizes offered by the trial's Size menu (display name -> PaperKind). */
export const PAPER_ITEMS: { text: string; size: string; kind: number }[] = [
  { text: 'Letter', size: '8.5"×11"', kind: 1 },
  { text: 'Tabloid', size: '11"×17"', kind: 3 },
  { text: 'Legal', size: '8.5"×14"', kind: 5 },
  { text: 'Statement', size: '5.5"×8.5"', kind: 6 },
  { text: 'Executive', size: '7.25"×10.5"', kind: 7 },
  { text: 'A3', size: '11.69"×16.54"', kind: 8 },
  { text: 'A4', size: '8.27"×11.69"', kind: 9 },
  { text: 'A5', size: '5.83"×8.27"', kind: 11 },
  // TASK 149 (enum/page-setup combo "Paper size:"): the trial's menu also offers the JIS sizes.
  { text: 'B4 (JIS)', size: '9.84"×13.9"', kind: 12 },
  { text: 'B5 (JIS)', size: '6.93"×9.84"', kind: 13 },
];

export function fitPagesLabel(value: number): string {
  if (!(value > 0)) return 'Automatic';
  return value === 1 ? '1 page' : `${value} pages`;
}

export function fitPagesValue(label: string): number {
  if (!label || label === 'Automatic') return -1;
  const n = Number.parseInt(String(label), 10);
  return Number.isFinite(n) && n > 0 ? n : -1;
}
