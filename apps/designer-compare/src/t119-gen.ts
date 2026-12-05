/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 119 fixture builder — DEV-ONLY, runs on the OFFICIAL compare page only
// (?side=official&lang=it). Black-box: builds a 50,000x20 realistic Italian workbook
// through the public API (accented text, decimals, dates, € formats, 5,000
// SOMMA/SE/CERCA.VERT formulas that all depend on Elenco!B1, a table + total row,
// 3 conditional-format rules, frozen header, HideRowFilter column filters), exports
// .xlsx through the official IO add-in and uploads the bytes to the probe sink so
// BOTH sides later open the identical file. Never imported by the shipped app.

const SINK = 'http://127.0.0.1:5191';
const N = 50000; // data rows
const F_ROWS = 1666; // rows with formulas in cols 15..17 -> 1666*3 + 2 = 5000 formulas

const HEADER = [
  'Codice',
  'Descrizione',
  'Comune',
  'Note',
  'Quantità',
  'Prezzo',
  'Importo',
  'Aliquota',
  'Data',
  'Scadenza',
  'Stato',
  'Costo',
  'Margine',
  'Sconto',
  'Totale',
  'Tassa',
  'Bonus',
  'Check',
  'Riferimento',
  'Flag',
];
const PRODOTTI = [
  "Olio extravergine d'oliva",
  'Vino Chianti Classico DOCG',
  'Pasta integrale biologica',
  'Caffè in grani — tostatura lenta',
  'Prosciutto crudo di Parma',
  'Pecorino romano DOP',
  'Miele di acacia unifloreale',
  'Biscotti integrali senza zucchero',
  'Acqua frizzante naturale',
  'Passata di pomodoro San Marzano',
];
const COMUNI = [
  'Bologna',
  'Firenze',
  'Torino',
  'Napoli',
  'Venezia',
  'Palermo',
  'Bari',
  'Genova',
  'Trieste',
  'Cosenza',
  'Agrigento',
  'Lecce',
  'Cesena',
  'Rieti',
  'Chieti',
];
const NOTE = [
  'consegna entro la fine del mese',
  'residuo solfato nei limiti',
  'qualità superiore — verifica fatta',
  'cliente storico (da oltre 10 anni)',
  'lotto con scadenza ravvicinata',
  'sconto quantità applicato',
  'pagamento a 30 giorni fine mese',
  'imballaggio in cassa di legno',
];
const STATI = ['Pagato', 'Da fatturare', 'In attesa', 'Annullato'];

function sleep(ms = 0): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export function install(): any {
  const W: any = window;
  const G: any = {
    log: [] as string[],
    result: null as any,
    done: false,
    status() {
      return { log: G.log.slice(-6), done: G.done, result: G.result };
    },
    async run() {
      const GC = W.GC;
      const S = GC.Spread.Sheets;
      const wb = W.__designerCompare.spread;
      const t0 = performance.now();
      wb.suspendPaint();
      wb.suspendEvent();
      wb.suspendCalcService(false);
      try {
        const sh = wb.getSheet(0);
        sh.name('Dati');
        // TASK 119 probe: the harness applies its demo data at startup — wipe it.
        for (const st2 of [
          S.StorageType.data,
          S.StorageType.style,
          S.StorageType.formula,
        ]) {
          sh.clear(-1, -1, -1, -1, S.SheetArea.viewport, st2);
        }
        if (wb.getSheetCount() < 2) wb.addSheet(1, new S.Worksheet('Elenco'));
        const el = wb.getSheet(1);
        el.name('Elenco');

        sh.setRowCount(N + 2);
        sh.setArray(0, 0, [HEADER]);
        for (let c = 0; c < N; c += 5000) {
          const rows: any[][] = [];
          for (let r = c; r < Math.min(c + 5000, N); r++) {
            const i100 = r % 100;
            const qta = 1 + ((r * 7) % 999);
            const prezzo = 1 + ((r * 13) % 9999) / 100;
            const row: any[] = [
              'ART-' + (100000 + i100),
              PRODOTTI[i100 % PRODOTTI.length] + ' conf. ' + (10 + (r % 24)),
              COMUNI[r % COMUNI.length],
              NOTE[(r >> 1) % NOTE.length],
              qta,
              prezzo,
              Math.round(qta * prezzo * 100) / 100,
              0.04 + (r % 5) * 0.045,
              new Date(Date.UTC(2024, 0, 1 + (r % 730))),
              new Date(Date.UTC(2024, 0, 1 + (r % 730) + 45)),
              STATI[r % STATI.length],
              Math.round(qta * prezzo * 62) / 100,
              Math.round(qta * prezzo * 38) / 100,
              (r % 11) / 100,
              Math.round(qta * prezzo * 1.04 * 100) / 100,
              0,
              0,
              '',
              'D-' + (1000 + (r % 9000)),
              r % 9 === 0 ? 'urgente' : '',
            ];
            rows.push(row);
          }
          sh.setArray(1 + c, 0, rows);
          G.log.push('rows ' + (c + rows.length));
          await sleep(0);
        }

        // The 5,000 formulas (official API: strings in setArray stay literal text —
        // formulas must go through setFormula; separators are canonical commas).
        let nF = 0;
        for (let r = 0; r < F_ROWS; r++) {
          const er = r + 2; // Excel row number (header is row 1)
          sh.setFormula(
            r + 1,
            15,
            '=SOMMA(E' + er + ':G' + er + ')+Elenco!$B$1',
          );
          sh.setFormula(
            r + 1,
            16,
            '=SE(E' + er + '>F' + er + ',E' + er + ',F' + er + ')*Elenco!$B$1',
          );
          sh.setFormula(
            r + 1,
            17,
            '=CERCA.VERT(A' + er + ',Elenco!$A$2:$B$101,2,FALSO)*Elenco!$B$1',
          );
          nF += 3;
        }
        for (let r = F_ROWS; r < F_ROWS + 2; r++) {
          const er = r + 2;
          sh.setFormula(r + 1, 18, '=SOMMA(P' + er + ':R' + er + ')');
          nF++;
        }
        G.log.push('formulas ' + nF);
        await sleep(0);

        // Total row below the table.
        const tot: any[] = new Array(20).fill('');
        tot[0] = 'TOTALE';
        sh.setArray(N + 1, 0, [tot]);
        sh.setFormula(N + 1, 4, '=SOMMA(E2:E' + (N + 1) + ')');
        sh.setFormula(N + 1, 5, '=SOMMA(F2:F' + (N + 1) + ')');
        sh.setFormula(N + 1, 6, '=SOMMA(G2:G' + (N + 1) + ')');

        // Elenco: lookup list + the single parameter cell B1 every formula depends on.
        el.setRowCount(105);
        el.setColumnCount(6);
        const list: any[][] = [['Codice', 1]];
        for (let i = 0; i < 100; i++)
          list.push(['ART-' + (100000 + i), 20 + i * 2.5]);
        el.setArray(0, 0, list);
        el.setValue(0, 2, 'Parametro di ricalcolo → B1');
        el.setColumnWidth(0, 160);
        el.setColumnWidth(1, 120);
        const est = new S.Style();
        est.formatter = '"€ "#,##0.00';
        el.getRange(1, 1, 100, 1).setStyle(est);

        // Formats (Italian display comes from the it culture).
        const style = (fmt: string) => {
          const st = new S.Style();
          st.formatter = fmt;
          return st;
        };
        const eur = style('"€ "#,##0.00');
        const date = style('dd/mm/yyyy');
        const pct = style('0.0%');
        const num2 = style('0.00');
        sh.getRange(1, 5, N + 1, 1).setStyle(num2);
        sh.getRange(1, 6, N + 1, 1).setStyle(eur);
        sh.getRange(1, 7, N + 1, 1).setStyle(pct);
        sh.getRange(1, 8, N + 1, 2).setStyle(date);
        sh.getRange(1, 11, N + 1, 5).setStyle(eur);
        sh.getRange(1, 15, N + 1, 4).setStyle(eur);
        const hst = new S.Style();
        hst.font = 'bold 13px "Calibri", sans-serif';
        hst.foreColor = '#ffffff';
        hst.backColor = '#4472C4';
        sh.getRange(0, 0, 1, 20).setStyle(hst);
        const tst = new S.Style();
        tst.font = 'bold 13px "Calibri", sans-serif';
        tst.formatter = '"€ "#,##0.00';
        sh.getRange(N + 1, 0, 1, 20).setStyle(tst);
        const widths = [
          90, 260, 110, 230, 70, 90, 120, 80, 95, 95, 110, 110, 100, 70, 120,
          110, 90, 90, 90, 80,
        ];
        for (let c = 0; c < 20; c++) sh.setColumnWidth(c, widths[c]);

        // Table on the price list (xlsx cannot carry a sheet filter and a table over
        // the same range — the official export drops it; the big data block keeps the
        // HideRowFilter, the listino carries the table + total row).
        el.tables.add('TabListino', 0, 0, 101, 2, S.Tables.TableStyle.medium2);
        el.setValue(101, 0, 'TOTALE');
        el.setFormula(101, 1, '=SOMMA(B2:B101)');

        // 3 conditional-format rules over the data.
        const cfStyle = (back: string, fore: string) => {
          const st = new S.Style();
          st.backColor = back;
          st.foreColor = fore;
          return st;
        };
        const cf = sh.conditionalFormats;
        const r1 = new S.ConditionalFormatting.NormalConditionRule();
        r1.ruleType(S.ConditionalFormatting.RuleType.cellValueRule);
        r1.ranges([new S.Range(1, 6, N, 1)]);
        r1.operator(S.ConditionalFormatting.ComparisonOperators.greaterThan);
        r1.value1(1000);
        r1.style(cfStyle('#FFC7CE', '#9C0006'));
        cf.addRule(r1);
        const r2 = new S.ConditionalFormatting.NormalConditionRule();
        r2.ruleType(S.ConditionalFormatting.RuleType.cellValueRule);
        r2.ranges([new S.Range(1, 6, N, 1)]);
        r2.operator(S.ConditionalFormatting.ComparisonOperators.between);
        r2.value1(500);
        r2.value2(1000);
        r2.style(cfStyle('#FFEB9C', '#9C6500'));
        cf.addRule(r2);
        const r3 = new S.ConditionalFormatting.NormalConditionRule();
        r3.ruleType(S.ConditionalFormatting.RuleType.cellValueRule);
        r3.ranges([new S.Range(1, 5, N, 1)]);
        r3.operator(S.ConditionalFormatting.ComparisonOperators.lessThan);
        r3.value1(3);
        r3.style(cfStyle('#C6EFCE', '#006100'));
        cf.addRule(r3);

        // Frozen header + column filter buttons over the whole data block.
        sh.frozenRowCount(1);
        sh.rowFilter(new S.Filter.HideRowFilter(new S.Range(0, 0, N + 1, 20)));

        wb.resumeCalcService(false);
        wb.resumeEvent();
        wb.resumePaint();

        // Let the 5,000 formulas settle before export.
        for (let i = 0; i < 600 && sh.getValue(1, 17) == null; i++)
          await sleep(50);
        const settle = performance.now();

        const blob: Blob = await new Promise((res, rej) => {
          let settled = false;
          wb.export(
            (x: any) => {
              if (settled) return;
              settled = true;
              res(
                x instanceof Blob
                  ? x
                  : x && x.blob
                    ? x.blob
                    : rej(new Error('unexpected export result ' + x)),
              );
            },
            (e: any) => {
              if (settled) return;
              settled = true;
              rej(new Error('export error ' + JSON.stringify(e)));
            },
            {},
          );
        });
        const bytes = await blob.arrayBuffer();
        await fetch(SINK + '/large-it.xlsx', { method: 'POST', body: bytes });
        G.log.push('exported ' + bytes.byteLength + ' bytes');

        G.result = {
          buildMs: Math.round(settle - t0),
          bytes: bytes.byteLength,
          rowCount: sh.getRowCount(),
          sheets: wb.getSheetCount(),
          f15: sh.getValue(1, 15),
          f17: sh.getValue(1, 17),
          total: sh.getValue(N + 1, 6),
          vlookup: sh.getValue(1, 17),
          param: el.getValue(0, 1),
          tables:
            wb.getSheetCount() > 1 ? wb.getSheet(1).tables.all().length : 0,
          cf: cf.count(),
        };
      } finally {
        try {
          wb.resumeCalcService(false);
        } catch {
          /* already resumed */
        }
        try {
          wb.resumeEvent();
        } catch {
          /* already resumed */
        }
        try {
          wb.resumePaint();
        } catch {
          /* already resumed */
        }
        G.done = true;
      }
    },
  };
  W.__G = G;
  void G.run().catch((e: any) => {
    G.result = { error: String((e && e.stack) || e).slice(0, 1200) };
    G.done = true;
  });
  return G;
}
