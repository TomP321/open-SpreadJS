/* TASK 115 probe tool (not a product test): regenerates the ours-side artifacts
   (inputs: ours-X.xlsx / off-X.xlsx; writes dump-ours-off-X.json,
   dump-ours-ours-X.json, dump-ours-re-X.json and offreexport-X.xlsx for
   X in fmt,frm,tbl,cf1,cf2,dv,obj) head-lessly through
   the real IO add-in (Workbook.import/export), so browser contention cannot corrupt the
   ours side of the comparison and the node run is fully deterministic.
   Run with: T115DUMP=1 npx vitest run test/task115-dumper-tool.test.ts */
/* eslint-disable @typescript-eslint/no-explicit-any -- probe tool over the dynamic public API */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { GC } from '../lib/main.ts';
import { install } from '../../spread-sheets-io/lib/install.ts';

const dir = path.resolve(__dirname, '../../../.probe/t115');
const SA = GC.Spread.Sheets.SheetArea.viewport;

function tryGet(obj2: any, names: string[]) {
  const out: Record<string, unknown> = {};
  for (const n of names) {
    try {
      if (typeof obj2?.[n] === 'function') {
        const v = obj2[n]();
        if (v !== undefined && typeof v !== 'function')
          out[n] = JSON.parse(JSON.stringify(v));
      }
    } catch {
      /* not available */
    }
  }
  return out;
}
function dumpCell(s: any, r: number, c: number) {
  const d: Record<string, unknown> = {};
  const v = s.getValue(r, c);
  if (v !== null && v !== undefined)
    d.v = v instanceof Date ? 'D:' + v.toISOString() : v;
  const t = s.getText(r, c);
  if (t !== '' && t !== null && t !== undefined) d.t = t;
  const fm = s.getFormula(r, c);
  if (fm) d.f = fm;
  try {
    const fmt = s.getFormatter(r, c, SA);
    if (fmt && fmt !== 'General') d.fmt = fmt;
  } catch {
    /* ignore */
  }
  try {
    const raw = s.getStyle(r, c, SA);
    if (raw && raw.wordWrap) d.wrap = true;
  } catch {
    /* ignore */
  }
  const h = s.getHyperlink ? s.getHyperlink(r, c, SA) : null;
  if (h && h.url)
    d.link = { url: h.url, tooltip: h.tooltip || '', display: h.display || '' };
  try {
    const dv = s.getCell(r, c).validator();
    if (dv) {
      d.dv = tryGet(dv, [
        'errorStyle',
        'ignoreBlank',
        'inCellDropdown',
        'errorTitle',
        'errorMessage',
        'inputTitle',
        'inputMessage',
      ]);
      try {
        (d.dv as Record<string, unknown>).cond = JSON.parse(
          JSON.stringify(dv.condition()),
        );
      } catch {
        /* ignore */
      }
    }
  } catch {
    /* ignore */
  }
  let st;
  try {
    st = s.getActualStyle(r, c);
  } catch {
    return Object.keys(d).length ? d : null;
  }
  if (st) {
    const pick: Record<string, unknown> = {};
    for (const k of ['foreColor', 'backColor', 'font', 'hAlign', 'vAlign'])
      if (st[k]) pick[k] = st[k];
    if (st.borders) {
      const b: Record<string, unknown> = {};
      for (const k of ['left', 'right', 'top', 'bottom'])
        if (st.borders[k]) b[k] = st.borders[k].color || 'set';
      if (Object.keys(b).length) pick.borders = b;
    }
    if (Object.keys(pick).length) d.s = pick;
  }
  return Object.keys(d).length ? d : null;
}
function dump(book: any) {
  const out: Record<string, any> = {
    side: 'ours',
    culture: '',
    langPack: '',
    names: [],
    sheets: [],
  };
  try {
    out.culture = GC.Spread.Common.CultureManager.culture();
  } catch {
    /* ignore */
  }
  try {
    out.langPack = GC.Spread.CalcEngine.LanguagePackages.languagePackages();
  } catch {
    /* ignore */
  }
  try {
    out.names = (book.getCustomNames() || []).map((n: any) => ({
      name: n.name,
      formula: n.formula,
    }));
  } catch {
    /* ignore */
  }
  for (let i = 0; i < book.getSheetCount(); i++) {
    const s = book.getSheet(i);
    const name = s.name();
    if (/^Evaluation Version$/i.test(name)) continue;
    const sd: any = {
      name,
      index: out.sheets.length,
      cells: {},
      rows: [],
      cols: {},
    };
    for (let r = 0; r < 26; r++) {
      sd.rows.push({
        h: Math.round(s.getRowHeight(r) * 100) / 100,
        v: s.getRowVisible(r) ? 1 : 0,
      });
      for (let c = 0; c < 16; c++) {
        const cd = dumpCell(s, r, c);
        if (cd) sd.cells[r + ',' + c] = cd;
      }
    }
    for (let c = 0; c < 16; c++)
      sd.cols[c] = {
        w: Math.round(s.getColumnWidth(c) * 100) / 100,
        v: s.getColumnVisible(c) ? 1 : 0,
      };
    sd.spans = s.getSpans();
    sd.frozen = { r: s.frozenRowCount(), c: s.frozenColumnCount() };
    try {
      const gg = (o: any, n: string) => {
        try {
          return typeof o[n] === 'function' ? o[n]() : undefined;
        } catch (e) {
          return '#ERR:' + (e as Error).message;
        }
      };
      sd.tables = s.tables.all().map((t: any) => {
        const rg = t.range ? t.range() : null;
        return {
          name: t.name(),
          range: rg ? [rg.row, rg.col, rg.rowCount, rg.colCount] : null,
          style: t.style(),
          showHeader: t.showHeader(),
          showFooter: t.showFooter(),
          bandRows: t.bandRows(),
          bandCols: gg(t, 'bandCols'),
          headerRowCount: gg(t, 'headerRowCount'),
          footerIndex: gg(t, 'footerIndex'),
          showRowStripes: gg(t, 'showRowStripes'),
          showColumnStripes: gg(t, 'showColumnStripes'),
        };
      });
    } catch (e) {
      sd.tablesErr = (e as Error).message;
    }
    try {
      const cf = s.conditionalFormats;
      const rules = cf.getRules ? cf.getRules() : [];
      sd.cf = rules.map((rule: any) => {
        const rd = tryGet(rule, [
          'ruleType',
          'stopIfTrue',
          'priority',
          'minType',
          'minValue',
          'minColor',
          'midType',
          'midValue',
          'midColor',
          'maxType',
          'maxValue',
          'maxColor',
          'color',
          'iconSetType',
          'showBarOnly',
          'showIconOnly',
          'reverseIconOrder',
          'operator',
          'formula',
          'text',
        ]);
        try {
          rd.ranges = (
            rule.ranges
              ? rule.ranges()
              : rule.getCellRange
                ? [rule.getCellRange()]
                : []
          ).map((x: any) =>
            x ? [x.row, x.col, x.rowCount, x.colCount] : null,
          );
        } catch {
          /* ignore */
        }
        try {
          if (rule.condition) {
            const c3 = rule.condition();
            rd.condition = c3 ? JSON.parse(JSON.stringify(c3)) : null;
          }
        } catch {
          /* ignore */
        }
        return rd;
      });
    } catch (e) {
      sd.cfErr = (e as Error).message;
    }
    try {
      sd.comments = [];
      for (let r = 0; r < 10; r++)
        for (let c = 0; c < 16; c++) {
          const cm = s.comments.get(r, c);
          if (cm)
            sd.comments.push({
              r,
              c,
              text: cm.text(),
              title: cm.title ? cm.title() : '',
            });
        }
    } catch (e) {
      sd.commentsErr = (e as Error).message;
    }
    try {
      const tcs = s.threadedComments;
      const all = tcs.all ? tcs.all() : tcs.getAll ? tcs.getAll() : [];
      sd.threaded = all.map((t: any) =>
        tryGet(t, ['row', 'column', 'resolved', 'texts', 'replies']),
      );
    } catch (e) {
      sd.threadedErr = (e as Error).message;
    }
    try {
      sd.charts = s.charts.all().map((ch: any) => {
        const cd = tryGet(ch, [
          'name',
          'chartsType',
          'title',
          'legendPos',
          'series',
        ]);
        const geo = tryGet(ch, ['x', 'y', 'width', 'height']);
        if (Object.keys(geo).length === 4)
          cd.pos = [
            Math.round(geo.x as number),
            Math.round(geo.y as number),
            Math.round(geo.width as number),
            Math.round(geo.height as number),
          ];
        if (Array.isArray(cd.series))
          cd.series = cd.series.map((se: any) =>
            tryGet(se, [
              'name',
              'value',
              'valueformula',
              'valueFormula',
              'categories',
              'categoriesFormula',
            ]),
          );
        else delete cd.series;
        return cd;
      });
    } catch (e) {
      sd.chartsErr = (e as Error).message;
    }
    try {
      sd.images = (s.pictures || s.images)
        .all()
        .map((im: any) => tryGet(im, ['name', 'x', 'y', 'width', 'height']));
    } catch (e) {
      sd.imagesErr = (e as Error).message;
    }
    try {
      sd.names = (s.getCustomNames() || []).map((n: any) => ({
        name: n.name,
        formula: n.formula,
      }));
    } catch {
      /* ignore */
    }
    out.sheets.push(sd);
  }
  return out;
}
describe('TASK 115 node dumper (tool)', () => {
  it.skipIf(!process.env.T115DUMP)(
    'regenerates ours-side dumps through the real IO add-in path',
    async () => {
      install(GC as never);
      GC.Spread.Common.CultureManager.culture('en-us');
      const book: any = new GC.Spread.Sheets.Workbook(undefined, {
        sheetCount: 1,
        allowUndo: false,
      });
      // Build the fixture workbook exactly like .probe/t115/harness.js does on the pages.
      const PNG8 =
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mPZXw4AAgAB+gGJiQAAAAAJRUlEQVR4nGO4wQAEGBgA+wEB+gEBnQAAAAZAU9W4lQ4AAAAASUVORK5CYII=';
      const build = (which: string) => {
        if (which === 'obj') which = '3';
        const has = (n: string) =>
          which === 'all' || which.split(',').includes(n);
        const errs: string[] = [];
        const call = (label: string, fn: () => void) => {
          try {
            fn();
          } catch (e) {
            errs.push(label + ': ' + (e as Error).message);
          }
        };
        book.fromJSON({ sheets: { Sheet0: { name: 'Sheet0' } } });
        const f = book.getSheetFromName('Sheet0');
        f.name('Formati');
        book.addSheet(1, new GC.Spread.Sheets.Worksheet('Formule'));
        book.addSheet(2, new GC.Spread.Sheets.Worksheet('Oggetti'));
        const Style = GC.Spread.Sheets.Style,
          Range = GC.Spread.Sheets.Range;
        if (has('1') || has('fmt')) {
          f.setValue(0, 0, 1234.5678);
          f.setFormatter(0, 0, '#,##0.00', SA);
          f.setValue(0, 1, 0.2567);
          f.setFormatter(0, 1, '0.00%', SA);
          f.setValue(0, 2, 1234.5);
          f.setFormatter(0, 2, '\u20ac #.##0,00', SA);
          f.setValue(0, 3, 1234.5);
          f.setFormatter(0, 3, '[$it-IT]\u20ac #,##0.00', SA);
          f.setValue(0, 4, -4321.5);
          f.setFormatter(0, 4, '#,##0.00_);[Red](#,##0.00)', SA);
          f.setValue(1, 0, new Date(2024, 2, 5));
          f.setFormatter(1, 0, 'dd/mm/yyyy', SA);
          f.setValue(1, 1, new Date(2024, 2, 5));
          f.setFormatter(1, 1, 'd mmmm yyyy', SA);
          f.setValue(1, 2, 0.6041666666666666);
          f.setFormatter(1, 2, 'hh:mm:ss', SA);
          f.setValue(1, 3, new Date(2024, 2, 5, 14, 30));
          f.setFormatter(1, 3, 'dd/mm/yyyy hh:mm', SA);
          f.setValue(
            2,
            0,
            'Testo lungo con accenti \u00e0\u00e8\u00ec\u00f2\u00f9 \ud83d\ude00 che deve andare a capo automatico su pi\u00f9 righe',
          );
          const wrapStyle = new Style();
          wrapStyle.wordWrap = true;
          f.setStyle(2, 0, wrapStyle, SA);
          f.setValue(3, 0, 'Uniti');
          f.addSpan(3, 0, 1, 2);
          f.setValue(4, 0, true);
          f.setValue(4, 1, '00123');
          f.setFormatter(4, 1, '@', SA);
          f.setRowVisible(5, false);
          f.setColumnVisible(5, false);
          f.setRowHeight(0, 30);
          f.setColumnWidth(0, 24);
          call('frozenRowCount', () => f.frozenRowCount(1));
          call('frozenColumnCount', () => f.frozenColumnCount(2));
        }
        if (has('2') || has('frm')) {
          const g = book.getSheetFromName('Formule');
          for (let r = 0; r < 5; r++) {
            g.setValue(r, 0, r + 1);
            g.setValue(r, 2, (r + 1) * 10);
          }
          g.setFormula(0, 1, '=SUM(A1:A5)');
          g.setFormula(1, 1, '=IF(A1>2,"s\u00ec","no")');
          g.setFormula(2, 1, '=VLOOKUP(2,A1:C5,2,FALSE)');
          g.setFormula(3, 1, '=SUMIF(A1:A5,">2",A1:A5)');
          g.setFormula(4, 1, '=COUNTIF(A1:A5,">2")');
          g.setFormula(5, 1, '=TODAY()');
          g.setFormula(6, 1, '=Formati!A1+$B$1');
          g.setFormula(7, 1, '=SUM(Formati!A1,Formule!A1)');
          call('setArrayFormula', () =>
            g.setArrayFormula(8, 1, 3, 1, '=UNIQUE(A1:A5)', SA),
          );
          call('wb.addCustomName', () =>
            book.addCustomName('TotaleGenerale', 'Formule!$B$1', -1, -1),
          );
          call('sheet.addCustomName', () =>
            g.addCustomName('NomeLocale', 'A1', 0, 0),
          );
        }
        if (
          has('3') ||
          has('tbl') ||
          has('cf') ||
          has('cf1') ||
          has('cf2') ||
          has('dv') ||
          has('cm') ||
          has('tc') ||
          has('hl') ||
          has('ch') ||
          has('img')
        ) {
          const o = book.getSheetFromName('Oggetti');
          o.setArray(0, 0, [
            ['Prodotto', 'Qta', 'Importo'],
            ['Pane', 2, 1.5],
            ['Latte', 3, 2.25],
            ['Vino', 1, 8.9],
            ['Formaggio', 4, 12.5],
          ]);
          if (has('tbl') || has('3'))
            call('tables.add', () => {
              const t = o.tables.add(
                'TabellaVendite',
                0,
                0,
                6,
                3,
                GC.Spread.Sheets.Tables.TableThemes.medium2,
              );
              t.showFooter(true);
              o.setValue(5, 0, 'Totale');
              o.setValue(5, 2, '=SUBTOTAL(109,C2:C5)');
            });
          if (has('cf') || has('cf1') || has('cf2') || has('3'))
            call('cf', () => {
              const cf = o.conditionalFormats;
              for (let r = 0; r < 5; r++) o.setValue(r, 7, r + 1);
              for (let r = 5; r < 10; r++) o.setValue(r, 7, (r - 4) * 3);
              for (let r = 10; r < 15; r++) o.setValue(r, 7, r % 3);
              const rng = (r: number, c: number, n: number) => [
                new Range(r, c, n, 1),
              ];
              if (has('cf3') || has('cf') || has('cf1') || has('3'))
                call('3scale', () =>
                  cf.add3ScaleRule(
                    0,
                    1,
                    '#fc5c5a',
                    2,
                    8,
                    '#ffeb84',
                    3,
                    25,
                    '#63be7b',
                    rng(0, 7, 5),
                  ),
                );
              if (has('cfbar') || has('cf') || has('cf1') || has('3'))
                call('databar', () =>
                  cf.addDataBarRule(0, 1, 3, 27, '#638ec6', rng(5, 7, 5)),
                );
              if (
                (has('cficon') || has('cf') || has('cf2') || has('3')) &&
                process.env.T115_ICON
              )
                call(
                  /* official-trial export hangs on iconSet rules; iconSet import is covered by the Excel-style excf fixture */ 'iconset',
                  () => cf.addIconSetRule('3TrafficLights1', rng(10, 7, 5)),
                );
              if (has('cfcell') || has('cf') || has('cf2') || has('3'))
                call('cellis', () => {
                  const st = new Style();
                  st.backColor = '#ffc7ce';
                  st.foreColor = '#9c0006';
                  cf.addCellValueRule(
                    GC.Spread.Sheets.ConditionalFormatting.ComparisonOperators
                      .greaterThan,
                    3,
                    0,
                    st,
                    rng(0, 8, 5),
                  );
                });
            });
          if (has('dv') || has('3'))
            call('dv', () => {
              const dv =
                GC.Spread.Sheets.DataValidation.createListValidator(
                  'S\u00ec,No,Forse',
                );
              dv.errorTitle('Valore non valido');
              dv.errorMessage('Scegliere uno dei valori indicati');
              dv.inputTitle('Scelta');
              dv.inputMessage('Selezionare dal elenco');
              o.getRange(0, 9, 5, 1).validator(dv);
            });
          if (has('cm') || has('3'))
            call('comment', () =>
              o.comments.add(0, 11, 'Nota semplice \u00e0', 'Revisore'),
            );
          if (has('tc') || has('3'))
            call('threaded', () => {
              const tc = o.threadedComments.add(1, 11);
              if (tc.addReply) tc.addReply({ text: 'Risposta alla nota' });
              else
                tc.add({
                  message: [
                    {
                      type: GC.Spread.Sheets.ThreadedComments.ContentType.text,
                      value: 'Risposta alla nota',
                    },
                  ],
                });
            });
          if (has('hl') || has('3'))
            call('hyperlink', () =>
              o.setHyperlink(2, 11, {
                url: 'https://example.com/prezzo',
                tooltip: 'Visita il sito',
                display: 'Link esterno',
              }),
            );
          if (has('ch') || has('3'))
            call('charts', () => {
              const CT = GC.Spread.Sheets.Charts.ChartType;
              o.charts.add(
                'Colonne',
                CT.columnClustered,
                20,
                250,
                300,
                200,
                'A1:B5',
              );
              o.charts.add('Linea', CT.line, 340, 250, 300, 200, 'A1:B5');
            });
          if (has('img') || has('3'))
            call('image', () =>
              (o.pictures || o.images).add(
                'Logo',
                'data:image/png;base64,' + PNG8,
                20,
                480,
                120,
                80,
              ),
            );
        }
        if (errs.length) throw new Error('build errors: ' + errs.join('; '));
      };
      const exports: Array<[string, string]> = [
        ['fmt', 'fmt'],
        ['frm', 'frm'],
        ['tbl', 'tbl'],
        ['cf1', 'cf1'],
        ['cf2', 'cf2'],
        ['dv', 'dv'],
        ['obj', '3'],
      ];
      for (const [x, which] of exports) {
        build(which);
        await new Promise((r) => setTimeout(r, 300));
        const blob = await new Promise<Blob>((res, rej) =>
          book.export(
            (b: Blob) => res(b),
            (e: unknown) => rej(e),
            { fileType: 0 },
          ),
        );
        fs.writeFileSync(
          path.join(dir, `ours-${x}.xlsx`),
          Buffer.from(await blob.arrayBuffer()),
        );
      }
      for (const kind of ['off', 'ours', '']) {
        for (const x of [
          'fmt',
          'frm',
          'tbl',
          'cf1',
          'cf2',
          'dv',
          'obj',
          'excf',
        ]) {
          let fname = kind ? `${kind}-${x}.xlsx` : `${x}.xlsx`;
          // offV2-*: current-generation official fixtures (full CF + chart/image layers)
          if (
            kind === 'off' &&
            fs.existsSync(path.join(dir, `offV2-${x}.xlsx`))
          )
            fname = `offV2-${x}.xlsx`;
          if (!fs.existsSync(path.join(dir, fname))) continue;
          const bytes = fs.readFileSync(path.join(dir, fname));
          const file = new File([bytes], fname, {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          });
          await new Promise<void>((res, rej) =>
            book.import(
              file,
              () => res(),
              (e: unknown) => rej(e),
              { fileType: 0 },
            ),
          );
          for (let i = book.getSheetCount() - 1; i >= 0; i--)
            if (/^Evaluation Version$/i.test(book.getSheet(i).name()))
              book.removeSheet(i);
          await new Promise((r) => setTimeout(r, 300));
          fs.writeFileSync(
            path.join(dir, `dump-ours-${kind ? kind + '-' : ''}${x}.json`),
            JSON.stringify(dump(book)),
          );
          if (kind === 'off') {
            const blob = await new Promise<Blob>((res, rej) =>
              book.export(
                (b: Blob) => res(b),
                (e: unknown) => rej(e),
                { fileType: 0 },
              ),
            );
            fs.writeFileSync(
              path.join(dir, `offreexport-${x}.xlsx`),
              Buffer.from(await blob.arrayBuffer()),
            );
            fs.writeFileSync(
              path.join(dir, `dump-ours-re-${x}.json`),
              JSON.stringify(dump(book)),
            );
          }
        }
      }
      expect(fs.existsSync(path.join(dir, 'dump-ours-ours-obj.json'))).toBe(
        true,
      );
    },
    900_000,
  );
});
