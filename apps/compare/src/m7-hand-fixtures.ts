/** Independently authored files. No reference-export bytes are used here. */
import {
  readZip,
  writeZip,
} from '../../../packages/spread-sheets-io/lib/zip.ts';
import { writeXlsx } from '../../../packages/spread-sheets-io/lib/xlsx.ts';
export const handFixtureNames = [
  'm7-hand-cell-types',
  'm7-hand-shared-arrays',
  'm7-hand-print-filter',
] as const;
export function handFixture(name: string): Uint8Array {
  if (name === 'm7-hand-print-filter')
    return writeXlsx({
      names: [{ name: 'Total', formula: 'Data!$B$2:$B$4' }],
      sheets: {
        Data: {
          name: 'Data',
          rowCount: 30,
          columnCount: 8,
          data: {
            dataTable: {
              0: { 0: { value: 'Item' }, 1: { value: 'Total' } },
              1: { 0: { value: 'A' }, 1: { value: 10 } },
              2: { 0: { value: 'B' }, 1: { value: 20 } },
              3: { 0: { value: 'C' }, 1: { value: 30 } },
            },
          },
          rowFilter: { range: { row: 1, col: 0, rowCount: 3, colCount: 2 } },
          isProtected: true,
          protectionOptions: {
            allowEditObjects: false,
            allowEditScenarios: false,
            allowSelectLockedCells: true,
          },
          printInfo: {
            printArea: "'Data'!$A$1:$B$4",
            printOptions: { horizontalCentered: '1', headings: '1' },
            pageMargins: {
              left: '0.5',
              right: '0.5',
              top: '0.75',
              bottom: '0.75',
              header: '0.3',
              footer: '0.3',
            },
            pageSetup: {
              orientation: 'landscape',
              paperSize: '9',
              fitToWidth: '1',
              fitToHeight: '0',
            },
            headerFooter: { oddHeader: '&CReport', oddFooter: '&R&P' },
          },
        },
      },
    }).bytes;
  const array = name === 'm7-hand-shared-arrays';
  const files = readZip(
    writeXlsx({
      sheets: {
        Data: {
          name: 'Data',
          rowCount: 20,
          columnCount: 8,
          data: {
            dataTable: array
              ? {
                  8: {
                    0: {
                      value: 1,
                      formula: 'SEQUENCE(2,2)',
                      arrayInfo: {
                        row: 8,
                        col: 0,
                        rowCount: 2,
                        colCount: 2,
                        isDynamicArray: true,
                      },
                    },
                  },
                }
              : {},
          },
        },
      },
    }).bytes,
  );
  const data = array
    ? '<row r="1"><c r="A1"><v>2</v></c><c r="B1"><v>3</v></c><c r="C1"><f t="shared" si="4" ref="C1:C3">A1+B1</f><v>5</v></c></row><row r="2"><c r="A2"><v>4</v></c><c r="B2"><v>5</v></c><c r="C2"><f t="shared" si="4"/><v>9</v></c></row><row r="3"><c r="A3"><v>6</v></c><c r="B3"><v>7</v></c><c r="C3"><f t="shared" si="4"/><v>13</v></c></row><row r="5"><c r="A5"><f t="array" ref="A5:A6">A1:A2*2</f><v>4</v></c></row><row r="6"><c r="A6"><v>8</v></c></row><row r="9"><c r="A9" cm="1"><f t="array" ref="A9:B10" aca="1">_xlfn.SEQUENCE(2,2)</f><v>1</v></c><c r="B9"><v>2</v></c></row><row r="10"><c r="A10"><v>3</v></c><c r="B10"><v>4</v></c></row>'
    : '<row r="1"><c r="A1" t="inlineStr"><is><r><t xml:space="preserve">White </t></r><r><t>space &amp; 😀</t></r></is></c><c r="B1"><v>42.25</v></c><c r="C1" t="b"><v>1</v></c><c r="D1" t="e"><v>#N/A</v></c><c r="E1" t="d"><v>2024-01-02T12:00:00Z</v></c></row>';
  files['xl/worksheets/sheet1.xml'] = new TextEncoder().encode(
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:H20"/><sheetViews><sheetView workbookViewId="0" tabSelected="1"><selection activeCell="A1" sqref="A1"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15" defaultColWidth="8.8515625"/><sheetData>${data}</sheetData></worksheet>`,
  );
  return writeZip(files);
}
