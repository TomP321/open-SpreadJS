/** TASK 149 (probe7/probe8-page, official): the trial's Header:/Footer: preset list. A preset's
 *  display label is the comma-joined human text ("Confidential,12/1/2026,Page 1"); picking it
 *  writes the print tokens — 1 segment -> center, 2 -> center+right, 3 -> left+center+right.
 *  "Page 1" -> `Page &P`, "Page 1 of ?" -> `Page &P of &N`, the active sheet name -> `&A`,
 *  "Workbook" -> `&F`, today (M/D/YYYY) -> `&D`. */
export function hfPresets(
  sheetName: string,
  dateLabel: string,
): { label: string; left: string; center: string; right: string }[] {
  return [
    { label: '(none)', left: '', center: '', right: '' },
    { label: 'Page 1', left: '', center: 'Page &P', right: '' },
    { label: 'Page 1 of ?', left: '', center: 'Page &P of &N', right: '' },
    { label: sheetName, left: '', center: '&A', right: '' },
    {
      label: `Confidential,${dateLabel},Page 1`,
      left: 'Confidential',
      center: '&D',
      right: 'Page &P',
    },
    { label: 'Workbook', left: '', center: '&F', right: '' },
    { label: `${sheetName},Page 1`, left: '', center: '&A', right: 'Page &P' },
    {
      label: `${sheetName},Confidential,Page 1`,
      left: '&A',
      center: 'Confidential',
      right: 'Page &P',
    },
    { label: 'Workbook,Page 1', left: '', center: '&F', right: 'Page &P' },
    { label: `Page 1,${sheetName}`, left: '', center: 'Page &P', right: '&A' },
    { label: `Page 1,${dateLabel}`, left: '', center: 'Page &P', right: '&D' },
    {
      label: `Prepared by ${dateLabel},Page 1`,
      left: '',
      center: 'Prepared by &D',
      right: 'Page &P',
    },
  ];
}

/** TASK 149 (ex/page-hf crash probe): the &F workbook name read must tolerate both shapes —
 *  the official exposes no `Workbook.name()` (it comes from `options().name`), ours a `name` property. */
export function workbookName(wb: unknown): string {
  // The injected workbook may expose either of the two compatible name APIs.
  const w = wb as { name?: unknown; options?: () => { name?: string } };
  if (typeof w?.options === 'function') {
    const n = w.options()?.name;
    if (typeof n === 'string' && n) return n;
  }
  if (typeof w?.name === 'string') return w.name;
  if (typeof w?.name === 'function') {
    try {
      return String(w.name());
    } catch {
      return '';
    }
  }
  return '';
}
