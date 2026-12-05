/*
 * TASK 155 item 10 — the font the trial reports on an imported .xlsx cell.
 * Probe `.probe/t155/o2.json` (battery `__runO2`, designer-compare `?side=official`, export →
 * import read back through the public API): the trial answers with the RESOLVED long-hands —
 *   `bold 11pt Calibri`             -> font "normal bold 14.6667px Calibri", fontSize "14.6667px",
 *                                     fontWeight "bold", fontStyle "normal", family "Calibri"
 *   `20px Arial`                    -> "normal normal 20px Arial"
 *   `italic 12pt "Times New Roman"` -> "italic normal 16px 'Times New Roman'"
 *   `bold` (no size or family)      -> "normal bold 14.6667px Calibri"
 *   `14pt` (no family)              -> "normal normal 18.6667px Calibri"
 * so points become CSS pixels (×4/3) and whatever the file leaves open is filled from the
 * workbook's Normal font (11pt Calibri = 14.6667px, weight and style `normal`).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../../spread-sheets/lib/main.ts';
import { readXlsx, writeXlsx } from '../lib/xlsx.ts';
import { Workbook } from '../../spread-sheets/lib/model.ts';

const { Style } = GC.Spread.Sheets;

const WRITTEN: [string, Record<string, unknown>][] = [
  ['bold 11pt Calibri', { font: 'bold 11pt Calibri' }],
  ['20px Arial', { font: '20px Arial' }],
  ['italic 12pt "Times New Roman"', { font: 'italic 12pt "Times New Roman"' }],
  ['bold', { font: 'bold' }],
  ['14pt', { fontSize: '14pt' }],
  ['Georgia', { fontFamily: 'Georgia' }],
  ['normal normal 11pt Calibri', { font: 'normal normal 11pt Calibri' }],
];

const EXPECTED: Record<string, [string, string, string, string, string]> = {
  'bold 11pt Calibri': [
    'normal bold 14.6667px Calibri',
    '14.6667px',
    'bold',
    'normal',
    'Calibri',
  ],
  '20px Arial': [
    'normal normal 20px Arial',
    '20px',
    'normal',
    'normal',
    'Arial',
  ],
  'italic 12pt "Times New Roman"': [
    "italic normal 16px 'Times New Roman'",
    '16px',
    'normal',
    'italic',
    "'Times New Roman'",
  ],
  bold: [
    'normal bold 14.6667px Calibri',
    '14.6667px',
    'bold',
    'normal',
    'Calibri',
  ],
  '14pt': [
    'normal normal 18.6667px Calibri',
    '18.6667px',
    'normal',
    'normal',
    'Calibri',
  ],
  Georgia: [
    'normal normal 14.6667px Georgia',
    '14.6667px',
    'normal',
    'normal',
    'Georgia',
  ],
  'normal normal 11pt Calibri': [
    'normal normal 14.6667px Calibri',
    '14.6667px',
    'normal',
    'normal',
    'Calibri',
  ],
};

describe('TASK 155 item 10: the imported XLSX font', () => {
  it("reads back the trial's resolved long-hands (px sizes, defaults filled in)", async () => {
    const source = new Workbook();
    const sheet = source.getActiveSheet();
    WRITTEN.forEach(([label, members], row) => {
      sheet.setValue(row, 0, label);
      const style = new Style();
      Object.assign(style, members);
      sheet.setStyle(row, 0, style);
    });
    const json = readXlsx(writeXlsx(source.toJSON()).bytes).json;
    const wb = new Workbook();
    await wb.fromJSON(json);
    const imported = wb.getActiveSheet();
    for (const [row, [label]] of WRITTEN.entries()) {
      const cell = imported.getCell(row, 0);
      const [font, size, weight, style, family] = EXPECTED[label];
      expect(cell.font(), label).toBe(font);
      expect(cell.fontSize(), label).toBe(size);
      expect(cell.fontWeight(), label).toBe(weight);
      expect(cell.fontStyle(), label).toBe(style);
      expect(cell.fontFamily(), label).toBe(family);
    }
    wb.destroy();
    source.destroy();
  });
});
