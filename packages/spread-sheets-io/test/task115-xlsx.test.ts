/**
 * TASK 115 — XLSX import/export fidelity for files from Italian Windows users.
 * Probes: official trial 19.2.5 in `apps/designer-compare`, 2026-11-25; transcripts in
 * `.probe/t115` (off-fmt/off-frm/off-dv/off-tbl.xlsx + dump-*.json).
 */
import { expect, it } from 'vitest';
import { readXlsx, writeXlsx } from '../lib/xlsx.ts';
import { readZip, writeZip, xmlFile } from '../lib/zip.ts';
import { obj } from '../lib/common.ts';
import {
  defaultTheme,
  readColor,
  readStyles,
  StyleWriter,
  themeXml,
} from '../lib/styles.ts';
import { parseXml } from '../lib/xml.ts';
import { writeConditional, writeValidations } from '../lib/features.ts';
import { Workbook } from '../../spread-sheets/lib/model.ts';
import * as GC from '../../spread-sheets/lib/main.ts';

it('maps built-in numFmtId 40 with the `_` padding like the trial (off-fmt cell E1)', () => {
  // The trial stores `#,##0.00_);[Red](#,##0.00)` as built-in id 40 (styles.xml of
  // off-fmt.xlsx) and reports the code back WITH the `_)` padding.
  const json = {
    sheets: {
      Data: {
        name: 'Data',
        data: {
          dataTable: {
            0: {
              0: {
                value: -4321.5,
                style: { formatter: '#,##0.00_);[Red](#,##0.00)' },
              },
            },
          },
        },
      },
    },
  };
  const xml = xmlFile(readZip(writeXlsx(json).bytes), 'xl/styles.xml');
  expect(xml).toContain('<xf numFmtId="40"');
  const back = readXlsx(writeXlsx(json).bytes).json;
  const cell = obj(obj(obj(obj(obj(back.sheets).Data).data).dataTable)[0])[0];
  expect(obj(obj(cell).style).formatter).toBe('#,##0.00_);[Red](#,##0.00)');
});

it('does not invent a font colour for auto-coloured fonts (trial dump: no foreColor)', () => {
  const files = readZip(
    writeXlsx({ sheets: { Data: { name: 'Data', data: {} } } }).bytes,
  );
  files['xl/styles.xml'] = new TextEncoder().encode(
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="1"><font><sz val="11"/><color auto="1"/><name val="Calibri"/></font></fonts><fills count="1"><fill><patternFill/></fill></fills><borders count="1"><border/></borders><cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellXfs></styleSheet>',
  );
  const { json } = readXlsx(writeZip(files));
  const style = readStyles(xmlFile(files, 'xl/styles.xml'))?.styles[0];
  // TASK 115: `auto` (like a colourless cell font) is stored as the EXPLICIT-AUTO marker `null`
  // — the same value the trial reports for imported cell styles (`getStyle(0,0).foreColor === null`).
  expect(style).toHaveProperty('foreColor', null);
  void json;
  // readColor keeps `auto` undefined so the actual style falls back to the sheet default.
  expect(readColor(parseXml('<color auto="1"/>'))).toBeUndefined();
});

it('stores a colourless cell font as explicit auto, the Normal colour as the default (trial import)', async () => {
  // off-fmt.xlsx: font0 (`<color theme="1"/>`) is the Normal/default font, font1 (no colour) is what
  // the content cells use. The trial then reports getActualStyle(cell).foreColor === null (never
  // inherits the default colour) while an EMPTY cell still resolves the default to #000000.
  const json = {
    sheets: {
      Data: { name: 'Data', data: { dataTable: { 0: { 0: { value: 5 } } } } },
    },
  };
  const files = readZip(writeXlsx(json).bytes);
  files['xl/styles.xml'] = new TextEncoder().encode(
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<fonts count="2"><font><sz val="11"/><color theme="1"/><name val="Calibri"/><scheme val="minor"/></font><font><name val="Calibri"/><scheme val="minor"/></font></fonts>' +
      '<fills count="2"><fill><patternFill/></fill><fill><patternFill/></fill></fills><borders count="1"><border/></borders>' +
      '<cellXfs count="2"><xf numFmtId="4" fontId="0" fillId="0" borderId="0"/><xf numFmtId="4" fontId="1" fillId="0" borderId="0"/></cellXfs></styleSheet>',
  );
  // point A1 at the colourless xf (s=1): the writer keeps the file's styles, so patch the sheet too.
  files['xl/worksheets/sheet1.xml'] = new TextEncoder().encode(
    xmlFile(files, 'xl/worksheets/sheet1.xml').replace(
      /<c r="A1"[^>]*>/,
      '<c r="A1" s="1">',
    ),
  );
  const { json: back } = readXlsx(writeZip(files));
  // A number-format section colour must still win over the explicit-AUTO marker (off-fmt cell E1):
  const sJson = (
    back.sheets as Record<
      string,
      Record<string, Record<string, Record<string, unknown>>>
    >
  )['Data']['data']['dataTable'];
  sJson[1] = {
    0: {
      value: -4321.5,
      style: { formatter: '#,##0.00_);[Red](#,##0.00)', foreColor: null },
    },
  };
  const wb = new Workbook();
  await wb.fromJSON(back);
  const sh = wb.getActiveSheet();
  const SA = GC.Spread.Sheets.SheetArea.viewport;
  expect(sh.getStyle(0, 0, SA)?.foreColor).toBeNull(); // trial raw00: foreColor null
  expect(sh.getActualStyle(0, 0, SA).foreColor).toBeNull(); // trial actual00: foreColor null
  expect(sh.getActualStyle(5, 5, SA).foreColor).toBe('#000000'); // trial actual for empty cell: default Text 1 → black
  expect(sh.getActualStyle(1, 0, SA).foreColor).toBe('Red');
  wb.destroy();
});

it('writes the hyperlink font colour theme="10" like the trial (off-obj.xlsx)', async () => {
  // The trial exports a hyperlink cell with `<font><u/><color theme="10"/>…` (off-obj styles.xml);
  // a hyperlink on an auto-coloured cell must export the same colour token.
  const wb = new Workbook();
  const sh = wb.getActiveSheet();
  sh.setValue(2, 11, 'Link esterno');
  sh.setHyperlink(2, 11, {
    url: 'https://example.com/prezzo',
    tooltip: 'Visita il sito',
    display: 'Link esterno',
  });
  const out = writeXlsx(wb.toJSON());
  const files = readZip(out.bytes);
  expect(xmlFile(files, 'xl/worksheets/sheet1.xml')).toContain('<hyperlinks>');
  expect(xmlFile(files, 'xl/styles.xml')).toContain('<color theme="10"/>'); // trial colour token for Hyperlink
  const bytes = out.bytes;
  const wb2 = new Workbook();
  await wb2.fromJSON(readXlsx(bytes).json);
  const back = wb2.getActiveSheet().getHyperlink(2, 11);
  expect(back).toMatchObject({
    url: 'https://example.com/prezzo',
    tooltip: 'Visita il sito',
  });
  wb.destroy();
  wb2.destroy();
});

it('exports the Office-2013 theme palette the trial writes (accent1 5B9BD5)', () => {
  // xl/theme/theme1.xml of off-tbl.xlsx: dk2 44546A, accent1 5B9BD5, hlink 0563C1.
  expect(defaultTheme[4]).toBe('5B9BD5');
  expect(themeXml()).toContain('val="5B9BD5"');
  expect(themeXml()).toContain('val="0563C1"');
});

it('merges one validator across a rectangle into a single sqref span', () => {
  // The trial writes ONE dataValidation `J1:J5` (off-dv.xlsx); the core serialises one
  // record per cell — the writer must merge them again.
  const records = Array.from({ length: 5 }, (_, r) => ({
    type: 3,
    ranges: `J${r + 1}`,
    condition: { conType: 12, expected: 'Sì,No,Forse' },
    ignoreBlank: true,
  }));
  const xml = writeValidations(records);
  expect(xml).toContain('sqref="J1:J5"');
  expect(xml.match(/<dataValidation /g)).toHaveLength(1);
  const twoBlocks = writeValidations([
    ...records,
    {
      type: 3,
      ranges: 'J7',
      condition: { conType: 12, expected: 'Sì,No,Forse' },
      ignoreBlank: true,
    },
  ]);
  expect(twoBlocks.match(/<dataValidation /g)).toHaveLength(1);
  expect(twoBlocks).toContain('sqref="J1:J5 J7"');
  const other = writeValidations([
    ...records,
    {
      type: 3,
      ranges: 'K1',
      condition: { conType: 12, expected: 'Altro' },
      ignoreBlank: true,
    },
  ]);
  expect(other.match(/<dataValidation /g)).toHaveLength(2);
});

it('re-exports a validator whose stored range is already a span (rt-off-dv.xlsx)', () => {
  // On a round trip the reader stores the imported sqref verbatim; the merge parser used to
  // compute colCount without the +1 and wrote the invalid reversed span `J1:I5`, which the
  // trial then refused to import (rt-off-obj.xlsx errorCode 1).
  const xml = writeValidations([
    {
      type: 3,
      ranges: 'J1:J5',
      condition: { conType: 12, expected: 'Sì,No,Forse' },
      ignoreBlank: true,
    },
  ]);
  expect(xml).toContain('sqref="J1:J5"');
  expect(xml).not.toContain('I5');
  const multi = writeValidations([
    {
      type: 0,
      ranges: 'B2:C3 D5',
      condition: { conType: 1, compareType: 0, expected: 1 },
    },
  ]);
  expect(multi).toContain('sqref="B2:C3 D5"');
});

it('round-trips threaded comments + people and drops the legacy mirror comment', async () => {
  const wb = new Workbook();
  const sh = wb.getActiveSheet();
  sh.setValue(0, 0, 'x');
  sh.comments.add(0, 11, 'Nota semplice à');
  const thread = sh.threadedComments.add(1, 11);
  expect(thread).not.toBeNull();
  thread!.add({ message: [{ type: 0, value: 'Risposta alla nota' }] } as never);
  // toJSON -> XLSX -> toJSON -> fromJSON: the thread survives as a thread, not mirror text.
  const json = wb.toJSON();
  const bytes = writeXlsx(json).bytes;
  const files = readZip(bytes);
  const tPath = Object.keys(files).find((p) => /threadedComments\//.test(p));
  expect(tPath, 'threadedComments part written').toBeTruthy();
  expect(xmlFile(files, 'xl/people.xml')).toContain('personId');
  const back = readXlsx(bytes).json;
  const sheetJson = Object.values(obj(back.sheets))[0];
  expect(Object.keys(obj(obj(sheetJson).threadedComments ?? {})).length).toBe(
    1,
  );
  const wb2 = new Workbook();
  await wb2.fromJSON(back);
  const sh2 = wb2.getActiveSheet();
  expect(sh2.threadedComments.get(1, 11)).toBeTruthy();
  expect(String(sh2.comments.get(1, 11))).toBe('null');
  expect(sh2.comments.get(0, 11)?.text()).toBe('Nota semplice à');
  wb.destroy();
  wb2.destroy();
});

it('strips and re-attaches the `_xlfn.` future-function prefix (off-frm.xlsx)', () => {
  // The trial exports `=_xlfn.UNIQUE(A1:A5)` and its own import reads it back without the
  // prefix (normalFormula); our export must add it so Excel and the trial see the same.
  const json = {
    sheets: {
      Data: {
        name: 'Data',
        data: {
          dataTable: {
            8: {
              1: {
                formula: 'UNIQUE(A1:A5)',
                arrayFormula: { rowCount: 3, colCount: 1 },
              },
            },
          },
        },
      },
    },
  };
  const xml = xmlFile(
    readZip(writeXlsx(json).bytes),
    'xl/worksheets/sheet1.xml',
  );
  expect(xml).toContain('<f t="array" ref="B9:B11">_xlfn.UNIQUE(A1:A5)</f>');
  const cell = obj(
    obj(
      obj(obj(obj(readXlsx(writeXlsx(json).bytes).json.sheets).Data).data)
        .dataTable,
    )[8],
  )[1];
  expect(obj(cell).formula).toBe('UNIQUE(A1:A5)');
});

it('round-trips cell hyperlinks through workbook JSON and XLSX', async () => {
  const wb = new Workbook();
  const sh = wb.getActiveSheet();
  sh.setHyperlink(2, 11, {
    url: 'https://example.com/prezzo',
    tooltip: 'Visita il sito',
    display: 'Link esterno',
  });
  const json = wb.toJSON();
  const bytes = writeXlsx(json).bytes;
  const files = readZip(bytes);
  expect(xmlFile(files, 'xl/worksheets/sheet1.xml')).toContain('<hyperlinks>');
  expect(xmlFile(files, 'xl/worksheets/_rels/sheet1.xml.rels')).toContain(
    'https://example.com/prezzo',
  );
  const back = readXlsx(bytes).json;
  const wb2 = new Workbook();
  await wb2.fromJSON(back);
  const link = wb2.getActiveSheet().getHyperlink(2, 11);
  expect(link).toMatchObject({
    url: 'https://example.com/prezzo',
    tooltip: 'Visita il sito',
  });
  wb.destroy();
  wb2.destroy();
});

it('writes unique cfRule priorities (Excel repairs duplicates)', () => {
  // TASK 115 (off-cf1/ours-cf2 probe): with the index fallback the iconSet rule kept its
  // stored priority 2 and the cellIs rule (no stored priority) also got 2 — the trial's
  // re-import then dropped the whole cf set. Priorities must be unique per sheet.
  const xml = writeConditional(
    {
      rules: [
        {
          ruleType: 13,
          priority: 2,
          iconSetType: 5,
          ranges: [{ row: 0, col: 0, rowCount: 3, colCount: 1 }],
        },
        {
          ruleType: 12,
          ranges: [{ row: 5, col: 0, rowCount: 3, colCount: 1 }],
        },
      ],
    },
    new StyleWriter(),
    [],
  );
  expect(xml.match(/priority="\d+"/g)).toEqual([
    'priority="2"',
    'priority="1"',
  ]);
});

it('exports a hyperlink cell that carries no value (ours-obj probe: it was skipped as empty)', () => {
  // setHyperlink without setValue leaves the dataTable entry style-less and value-less; the writer
  // skipped it BEFORE applying the Hyperlink colour, so the trial saw a black link in our file.
  const wb = new Workbook();
  wb.getActiveSheet().setHyperlink(2, 11, {
    url: 'https://example.com/prezzo',
    tooltip: 'Visita il sito',
    display: 'Link esterno',
  });
  const files = readZip(writeXlsx(wb.toJSON()).bytes);
  expect(xmlFile(files, 'xl/styles.xml')).toContain('<color theme="10"/>');
  expect(xmlFile(files, 'xl/worksheets/sheet1.xml')).toMatch(
    /<c r="L3"[^>]*\bs="/,
  );
  wb.destroy();
});

it('resolves cfvo type min/max to the numeric extremes of the range (off-cf1: mid cfvo max → 5)', () => {
  const dataTable: Record<number, Record<number, unknown>> = {};
  for (let r = 0; r < 5; r++) dataTable[r] = { 7: { value: r + 1 } };
  const json = {
    sheets: {
      Data: {
        name: 'Data',
        data: { dataTable },
        conditionalFormats: {
          rules: [
            {
              ruleType: 11,
              ranges: [{ row: 0, col: 7, rowCount: 5, colCount: 1 }],
              minType: 0,
              minValue: 1,
              minColor: '#fc5c5a',
              midType: 2,
              midValue: 8,
              midColor: '#ffeb84',
              maxType: 3,
              maxValue: 25,
              maxColor: '#63be7b',
            },
          ],
        },
      },
    },
  };
  const back = readXlsx(writeXlsx(json).bytes).json;
  const rules = obj(
    obj(obj(obj(back.sheets).Data).conditionalFormats).rules,
  ) as unknown as Array<Record<string, unknown>>;
  // The trial reports the mid slot as the plain NUMBER max(H1:H5)=5 while num/formula slots keep
  // the '=' form (dump-official-off-cf1): min "=1", max "=25".
  expect(rules[0]).toMatchObject({
    midType: 2,
    midValue: 5,
    minValue: '=1',
    maxValue: '=25',
  });
});

it('applies an Excel-style dxf fill whose colour sits in bgColor without patternType (excf probe)', () => {
  // Excel writes CF highlight dxfs as <patternFill><bgColor rgb="FF9C0006"/></patternFill>; the
  // trial applies them (excf: cells I4/I5 get backColor #ffc7ce).
  const xml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dxfs count="1"><dxf><font><color rgb="FF9C0006"/></font><fill><patternFill><bgColor rgb="FFFFC7CE"/></patternFill></fill></dxf></dxfs></styleSheet>';
  expect(readStyles(xml).dxfs[0]).toMatchObject({
    foreColor: '#9c0006',
    backColor: '#ffc7ce',
  });
});

it('falls back to the trial 64px column width when defaultColWidth is absent (excf probe)', () => {
  const json = {
    sheets: {
      Data: { name: 'Data', data: { dataTable: { 0: { 0: { value: 1 } } } } },
    },
  };
  const files = readZip(writeXlsx(json).bytes);
  const sheet = xmlFile(files, 'xl/worksheets/sheet1.xml').replace(
    / defaultColWidth="[^"]*"/,
    '',
  );
  files['xl/worksheets/sheet1.xml'] = new TextEncoder().encode(sheet);
  const back = readXlsx(writeZip(files)).json;
  const defaults = obj(obj(obj(obj(back.sheets).Data).defaults));
  expect(defaults.colWidth).toBe(64); // trial: cells of such a sheet measure 64px (dump-official-excf)
});
