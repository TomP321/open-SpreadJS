import type { Workbook } from '../workbook.ts';
import type { TouchContext } from './context.ts';
import { TouchToolStripItem } from './item.ts';
import { TouchToolStripSeparator } from './separator.ts';
import type { TouchToolStripEntry } from './entry.ts';

/** Our own 24x24 outline glyphs (SVG paths, clean-room), keyed by built-in item. */
function defaultGlyph(name: string): string {
  const paths: Record<string, string> = {
    paste: 'M8 4h8v4H8zM5 8h14v12H5z',
    cut: 'M6 4l12 12M18 4L6 16M8 16v4M16 16v4M8 20h8',
    copy: 'M9 9h10v11H9zM5 4h10v11',
    autofill: 'M5 5h14v14H5zM5 12h14M12 5v14M16 16h4M16 19h4',
  };
  for (const key of Object.keys(paths)) {
    if (name.toLowerCase().includes(key)) {
      return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" ' +
        'stroke="#444444" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
        `<path d="${paths[key]}"/></svg>`
      );
    }
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><rect x="4" y="4" width="16" height="16" fill="none" stroke="#444444" stroke-width="1.6"/></svg>';
}

function glyphDataUri(name: string): string {
  return (
    'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(defaultGlyph(name))
  );
}

/**
 * Default item set, with trial names and texts (probe `touch5:standalone-sep`):
 * the workbook strip builds `wijspread_toolstrip_<op>0` + `separator0`; the
 * first standalone strip builds `<op>1` items and takes the next separator index.
 */
export function defaultItems(
  workbook: Workbook,
  context: TouchContext,
  stripIndex: number,
): TouchToolStripEntry[] {
  const run = (command: string) => () => {
    const sheet = workbook.getActiveSheet();
    try {
      workbook
        .commandManager()
        .execute({ cmd: command, sheetName: sheet.name() });
    } catch {
      /* headless: no clipboard UI */
    }
  };
  const suffix = String(stripIndex);
  const items: TouchToolStripEntry[] = [
    new TouchToolStripItem(
      `wijspread_toolstrip_paste${suffix}`,
      'Paste',
      glyphDataUri('paste'),
      run('paste'),
    ),
    new TouchToolStripItem(
      `wijspread_toolstrip_cut${suffix}`,
      'Cut',
      glyphDataUri('cut'),
      run('cut'),
    ),
    new TouchToolStripItem(
      `wijspread_toolstrip_copy${suffix}`,
      'Copy',
      glyphDataUri('copy'),
      run('copy'),
    ),
  ];
  const separator = new TouchToolStripSeparator();
  separator._name = `separator${context.separators++}`;
  items.push(separator);
  items.push(
    new TouchToolStripItem(
      `wijspread_toolstrip_autofill${suffix}`,
      'AutoFill',
      glyphDataUri('autofill'),
      run('fill'),
    ),
  );
  return items;
}
