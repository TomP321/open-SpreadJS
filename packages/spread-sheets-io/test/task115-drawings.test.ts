/**
 * TASK 115 — drawing layer (charts + pictures) in the XLSX reader/writer.
 * Expectations follow the trial's black-box behaviour probed in `.probe/t115`
 * (official fixture `off-obj.xlsx`: charts survive its own export/import; our side
 * must export them so the official can re-import, and must import them too).
 */
import { describe, expect, it } from 'vitest';
import { readXlsx, writeXlsx } from '../lib/xlsx.ts';
import { readZip, validatePackage, xmlFile } from '../lib/zip.ts';
import { obj } from '../lib/common.ts';
import { base64ToBytes, bytesToBase64 } from '../lib/drawings.ts';
import * as GC from '../../spread-sheets/lib/main.ts';

const PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mPZXw4AAgAB+gGJiQAAAAAJRUlEQVR4nGO4wQAEGBgA+wEB+gEBnQAAAAZAU9W4lQ4AAAAASUVORK5CYII=';

function fixtureBook() {
  const dataTable: Record<string, Record<string, unknown>> = {
    0: {
      0: { value: 'Prodotto' },
      1: { value: 'Qta' },
      2: { value: 'Importo' },
    },
    1: { 0: { value: 'Pane' }, 1: { value: 2 }, 2: { value: 1.5 } },
    2: { 0: { value: 'Latte' }, 1: { value: 3 }, 2: { value: 2.25 } },
    3: { 0: { value: 'Vino' }, 1: { value: 1 }, 2: { value: 8.9 } },
    4: { 0: { value: 'Formaggio' }, 1: { value: 4 }, 2: { value: 12.5 } },
  };
  // A chart-space JSON exactly as the core serialises `charts.add('Colonne', column, 20,250,300,200,'A1:B5')`
  // (probe: zz scratch dump of the real core toJSON).
  const space = {
    typeName: 'chartSpace',
    chart: {
      title: {
        txPr: { p: [{ elements: [{ elementType: 0, t: 'Qta' }] }] },
        overlay: false,
      },
      autoTitleDeleted: false,
      plotArea: {
        axes: [
          { axisType: 0, axId: 11000011, delete: false },
          { axisType: 3, axId: 11000012, delete: false },
        ],
        chartGroups: [
          {
            chartType: 6,
            axId: 11000011,
            barDir: 1,
            grouping: 1,
            gapWidth: 150,
            varyColors: false,
            overlap: -27,
            ser: [
              {
                seriesType: 0,
                idx: 0,
                order: 0,
                tx: { strRef: { f: 'Oggetti!$B$1' } },
                cat: { strRef: { f: 'Oggetti!$A$2:$A$5' } },
                val: {
                  numRef: {
                    f: 'Oggetti!$B$2:$B$5',
                    numCache: { formatCode: 'General' },
                  },
                },
              },
            ],
          },
        ],
      },
      legend: { legendPos: 4 },
      plotVisOnly: true,
      dispBlanksAs: 3,
    },
  };
  const sheet = {
    name: 'Oggetti',
    index: 0,
    rowCount: 100,
    columnCount: 20,
    data: { dataTable },
    shapes: [
      {
        isLocked: false,
        canPrint: true,
        dynamicMove: true,
        dynamicSize: true,
        allowResize: true,
        allowRotate: false,
        allowMove: true,
        showHandle: true,
        alt: '',
        shapeData: {
          anchorType: 0,
          startPoint: { row: 12, col: 0, rowOffset: 10, colOffset: 20 },
          endPoint: { row: 22, col: 5, rowOffset: 10, colOffset: 10 },
          editAs: 0,
          graphicFrame: {
            shapeType: 8,
            nvGraphicFramePr: {
              cNvPr: { id: 3, name: 'Colonne', hidden: false, title: '' },
            },
            xfrm: {
              flipH: false,
              flipV: false,
              rot: 0,
              off: { x: 20, y: 250 },
              ext: { cx: 300, cy: 200 },
            },
            graphic: {
              graphicData: {
                chart: { chartSpace: space, useAnimation: false },
              },
            },
          },
        },
        name: 'Colonne',
        shapeType: 8,
      },
    ],
    floatingObjects: [
      {
        typeName: '1',
        name: 'Logo',
        x: 20,
        y: 480,
        width: 120,
        height: 80,
        startRow: 24,
        startColumn: 0,
        endRow: 28,
        endColumn: 2,
        startColumnOffset: 20,
        endColumnOffset: 16,
        src: 'data:image/png;base64,' + PNG,
        isTakeOriginalSize: false,
      },
    ],
  };
  return { sheets: { Oggetti: sheet } };
}

describe('TASK 115: XLSX drawing layer', () => {
  it('base64 round-trips binary payloads', () => {
    const bytes = new Uint8Array(
      Array.from({ length: 517 }, (_, i) => (i * 37 + 11) % 256),
    );
    expect(Array.from(base64ToBytes(bytesToBase64(bytes)))).toEqual(
      Array.from(bytes),
    );
    for (const len of [0, 1, 2, 3]) {
      const small = new Uint8Array([70, 60, 50, 40].slice(0, len));
      expect(Array.from(base64ToBytes(bytesToBase64(small)))).toEqual(
        Array.from(small),
      );
    }
  });

  it('exports chart and picture parts with anchors, rels and content types', () => {
    const { bytes } = writeXlsx(fixtureBook());
    const files = readZip(bytes);
    validatePackage(files);
    const sheetXml = xmlFile(files, 'xl/worksheets/sheet1.xml');
    expect(sheetXml).toMatch(/<drawing r:id="rId\d+"\/>/);
    const drawing = xmlFile(files, 'xl/drawings/drawing1.xml');
    expect(drawing).toContain('<xdr:twoCellAnchor');
    expect(drawing).toContain('name="Colonne"');
    expect(drawing).toContain('<c:chart');
    expect(drawing).toContain('name="Logo"');
    // from col 0 colOff 20px row 12 rowOff 10px for the chart (trial anchor geometry)
    expect(drawing).toContain(
      '<xdr:col>0</xdr:col><xdr:colOff>190500</xdr:colOff><xdr:row>12</xdr:row><xdr:rowOff>95250</xdr:rowOff>',
    );
    const chart = xmlFile(files, 'xl/charts/chart1.xml');
    expect(chart).toContain(
      '<c:barChart><c:barDir val="col"/><c:grouping val="clustered"/>',
    );
    expect(chart).toContain('<c:f>Oggetti!$B$1</c:f>');
    expect(chart).toContain('<c:f>Oggetti!$A$2:$A$5</c:f>');
    expect(chart).toContain('<c:f>Oggetti!$B$2:$B$5</c:f>');
    // cached values so the official can draw the chart without recalculating
    expect(chart).toContain('<c:pt idx="0"><c:v>2</c:v></c:pt>');
    expect(chart).toContain('<c:pt idx="3"><c:v>4</c:v></c:pt>');
    expect(chart).toContain('<c:ptCount val="4"/>');
    expect(chart).toContain('<c:catAx>');
    expect(chart).toContain('<c:valAx>');
    expect(chart).toContain('<c:title>');
    expect(chart).toContain('<a:t>Qta</a:t>');
    expect(chart).toContain('<c:dispBlanksAs val="span"/>');
    const media = files['xl/media/image1.png'];
    expect(Array.from(media)).toEqual(Array.from(base64ToBytes(PNG)));
    const types = xmlFile(files, '[Content_Types].xml');
    expect(types).toContain('PartName="/xl/charts/chart1.xml"');
    expect(types).toContain('PartName="/xl/drawings/drawing1.xml"');
    expect(types).toContain('Extension="png"');
  });

  it('imports chart and picture drawings back into shapes/floatingObjects JSON', () => {
    const { bytes } = writeXlsx(fixtureBook());
    const s = obj(obj(readXlsx(bytes).json.sheets).Oggetti);
    const shape = obj(obj(s.shapes)[0]);
    expect(shape.name).toBe('Colonne');
    expect(shape.shapeType).toBe(8);
    const frame = obj(obj(obj(shape.shapeData).graphicFrame));
    expect(obj(frame.xfrm)).toMatchObject({
      off: { x: 20, y: 250 },
      ext: { cx: 300, cy: 200 },
    });
    const space = obj(
      obj(obj(obj(frame.graphic).graphicData).chart).chartSpace,
    );
    expect(space.__rebuild).toBe(true);
    const group = obj(obj(obj(obj(obj(space).chart).plotArea).chartGroups)[0]);
    expect(group.chartType).toBe(6);
    expect(group.barDir).toBe(1);
    expect(group.grouping).toBe(1);
    const ser = obj(obj(group.ser)[0]);
    expect(obj(obj(ser.tx).strRef).f).toBe('Oggetti!$B$1');
    expect(obj(obj(ser.cat).strRef).f).toBe('Oggetti!$A$2:$A$5');
    expect(obj(obj(ser.val).numRef).f).toBe('Oggetti!$B$2:$B$5');
    const pic = obj(obj(s.floatingObjects)[0]);
    expect(pic).toMatchObject({
      typeName: '1',
      name: 'Logo',
      x: 20,
      y: 480,
      width: 120,
      height: 80,
    });
    expect(String(pic.src)).toBe('data:image/png;base64,' + PNG);
    expect(readXlsx(bytes).state.warnings.join()).not.toContain('drawing');
  });

  it('survives a full export -> import -> export cycle without losing the drawing', () => {
    const first = writeXlsx(fixtureBook()).bytes;
    const imported = readXlsx(first);
    const again = writeXlsx(imported.json, {}, imported.state).bytes;
    const files = readZip(again);
    validatePackage(files);
    const drawing = xmlFile(files, 'xl/drawings/drawing1.xml');
    expect(drawing).toContain('name="Colonne"');
    expect(drawing).toContain('name="Logo"');
    const s = obj(obj(readXlsx(again).json.sheets).Oggetti);
    expect(obj(obj(s.shapes)[0]).name).toBe('Colonne');
    expect(obj(obj(s.floatingObjects)[0]).name).toBe('Logo');
  });

  it('imports an Excel-style chart with numeric categories and keeps the series references', () => {
    // An Excel-authored chart: c:xVal-free category via numRef, percent-stacked bar.
    const base = readZip(
      writeXlsx({
        sheets: {
          Data: {
            name: 'Data',
            data: {
              dataTable: { 0: { 0: { value: 1 } }, 1: { 0: { value: 2 } } },
            },
          },
        },
      }).bytes,
    );
    const chartXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<c:chart><c:plotArea>' +
      '<c:barChart><c:barDir val="col"/><c:grouping val="percentStacked"/><c:varyColors val="0"/>' +
      '<c:ser><c:idx val="0"/><c:order val="0"/><c:tx><c:strRef><c:f>Data!$C$1</c:f></c:strRef></c:tx>' +
      '<c:cat><c:numRef><c:f>Data!$A$1:$A$2</c:f></c:numRef></c:cat>' +
      '<c:val><c:numRef><c:f>Data!$B$1:$B$2</c:f></c:numRef></c:val></c:ser>' +
      '<c:axId val="111"/><c:axId val="222"/></c:barChart>' +
      '<c:catAx><c:axId val="111"/><c:crossAx val="222"/></c:catAx><c:valAx><c:axId val="222"/><c:crossAx val="111"/></c:valAx>' +
      '</c:plotArea></c:chart></c:chartSpace>';
    const drawingXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/spreadsheetml/2006/drawing" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">' +
      '<xdr:twoCellAnchor><xdr:from><xdr:col>1</xdr:col><xdr:colOff>95250</xdr:colOff><xdr:row>2</xdr:row><xdr:rowOff>190500</xdr:rowOff></xdr:from>' +
      '<xdr:to><xdr:col>3</xdr:col><xdr:colOff>95250</xdr:colOff><xdr:row>12</xdr:row><xdr:rowOff>190500</xdr:rowOff></xdr:to>' +
      '<xdr:graphicFrame macro="" id="5" name="istogramma"><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="1905000" cy="1905000"/></a:xfrm></xdr:spPr>' +
      '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart r:id="rId1"/></a:graphicData></a:graphic></xdr:graphicFrame>' +
      '<xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>';
    const enc = new TextEncoder();
    base['xl/charts/chart1.xml'] = enc.encode(chartXml);
    base['xl/drawings/drawing1.xml'] = enc.encode(drawingXml);
    base['xl/drawings/_rels/drawing1.xml.rels'] = enc.encode(
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart1.xml"/></Relationships>',
    );
    base['xl/worksheets/_rels/sheet1.xml.rels'] = enc.encode(
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId9" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/></Relationships>',
    );
    base['[Content_Types].xml'] = enc.encode(
      xmlFile(base, '[Content_Types].xml').replace(
        '</Types>',
        '<Override PartName="/xl/charts/chart1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/><Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>',
      ),
    );
    const imported = readXlsx(writeZipBytes(base));
    const s = obj(obj(imported.json.sheets).Data);
    const shape = obj(obj(s.shapes)[0]);
    expect(shape.name).toBe('istogramma');
    const frame = obj(obj(obj(shape.shapeData).graphicFrame));
    // col 1 + 10px = 62+10 = 72; row 2 + 20px = 40+20 = 60 (defaults colWidth 62, rowHeight 20)
    expect(obj(obj(frame.xfrm).off)).toMatchObject({ x: 72, y: 60 });
    const pa = obj(
      obj(obj(obj(obj(obj(frame.graphic).graphicData).chart).chartSpace).chart)
        .plotArea,
    );
    const group = (pa.chartGroups as Record<string, unknown>[])[0];
    expect(group.grouping).toBe(0); // percentStacked
    expect(group.overlap).toBe(100);
    const ser = obj(obj(group.ser)[0]);
    expect(obj(obj(ser.cat).numRef).f).toBe('Data!$A$1:$A$2');
  });
});

// local writeZip (keeps the Uint8Array parts intact for binary media)
import { writeZip } from '../lib/zip.ts';
function writeZipBytes(files: Record<string, Uint8Array>): Uint8Array {
  return writeZip(files);
}

it('exports a chart created through the public charts.add API (nested graphicFrame shapeType)', () => {
  // charts.add stores the chartSpace under shapeData.graphicFrame (shapeType there, not on the
  // shape root); filtering only on the root shapeType silently dropped API-created charts
  // (probe: ours-obj.xlsx had no chart parts, so the official import showed zero charts).
  const wb = new GC.Spread.Sheets.Workbook();
  const sh = wb.getActiveSheet();
  sh.setArray(0, 0, [
    ['A', 'B'],
    [1, 2],
    [3, 4],
  ]);
  sh.charts.add(
    'Colonne',
    GC.Spread.Sheets.Charts.ChartType.columnClustered,
    20,
    250,
    300,
    200,
    'A1:B3',
  );
  const files = readZip(writeXlsx(wb.toJSON()).bytes);
  expect(files['xl/charts/chart1.xml']).toBeDefined();
  expect(xmlFile(files, 'xl/drawings/drawing1.xml')).toContain(
    '<xdr:graphicFrame>',
  );
  wb.destroy();
});
