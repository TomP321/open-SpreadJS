/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 117 dev-only probe: identical print/PDF scenario for BOTH sides
// (?side=official / ?side=ours). Loaded with
//   window.__P = await import('/src/t117-print.ts')
// then `await window.__P.run(phase)` where phase is like
//   'inv', 'land', 'mar-wide', 'mar-cm', 'fit1w', 'zoom150', 'center',
//   'area', 'rept', 'breaks', 'gridhdr', 'bw'
// optionally with suffix '.hdr0' (headers = sheet default) or '.pic0' (no picture).
// Each phase builds the scenario and exports the PDF via savePDF to the sink.
export async function run(phase: string): Promise<string> {
  const w: any = window;
  const GC: any = w.GC;
  const spread: any = w.__designerCompare.spread;
  const Print = GC.Spread.Sheets.Print;

  // Freeze the clock: Thu 5 Nov 2026 09:07 local (so &D/&T are comparable).
  const T = new Date(2026, 10, 5, 9, 7, 0).getTime();
  const R = Date;
  class D2 extends R {
    constructor(...a: any[]) {
      super(...((a.length ? a : [T]) as [any]));
    }
    static now() {
      return T;
    }
  }
  w.Date = D2;

  // Our own 40x40 raster (drawn by this code — no copied bitmaps).
  const cv = document.createElement('canvas');
  cv.width = 40;
  cv.height = 40;
  const cx = cv.getContext('2d')!;
  cx.fillStyle = '#356635';
  cx.fillRect(0, 0, 40, 40);
  cx.fillStyle = '#f2e8cf';
  cx.beginPath();
  cx.arc(20, 20, 12, 0, Math.PI * 2);
  cx.fill();
  const picUrl = cv.toDataURL('image/png');

  spread.fromJSON({ sheetCount: 1 });
  const sh = spread.getActiveSheet();
  sh.name('Fattura');
  const SA = GC.Spread.Sheets.SheetArea.viewport;
  const set = (r: number, c: number, v: any) => sh.setValue(r, c, v);
  // Trial probe `t-s1/t-s2`: the official savePDF add-on raises "File read and
  // write exception" for styles assigned to cells as plain object literals —
  // wrap it in a real Style instance like application code would.
  const style = (r: number, c: number, s: any) => {
    const st = new GC.Spread.Sheets.Style();
    Object.assign(st, s);
    sh.setStyle(r, c, st, SA);
  };
  const thin = new GC.Spread.Sheets.LineBorder(
    '#2F5597',
    GC.Spread.Sheets.LineStyle.thin,
  );

  // ---- the invoice content (all phases share it) -------------------------
  set(0, 0, 'Fattura elettronica n. 2026/042 — àèéìòù');
  style(0, 0, { font: 'bold 14pt Calibri', foreColor: '#1F3864' });
  sh.setValue(0, 4, 'Spett.le Cliente');
  sh.addSpan(0, 4, 1, 3); // merged customer block
  set(1, 0, 'Cliente: Rossi & Figli S.r.l. — Via Roma 12, Milano');
  const heads = [
    'Descrizione',
    'Quantità',
    'Prezzo unitario',
    'Sconto',
    'Aliquota IVA',
    'Imponibile',
    'Imposta',
    'Totale',
  ];
  for (let c = 0; c < heads.length; c++) {
    set(3, c, heads[c]);
    style(3, c, {
      font: 'bold 11pt Calibri',
      backColor: '#DDEBF7',
      hAlign: 1,
      vAlign: 2,
      borderLeft: thin,
      borderRight: thin,
      borderTop: thin,
      borderBottom: thin,
    });
  }
  for (let r = 4; r < 64; r++) {
    set(r, 0, 'Articolo numero ' + (r - 3) + ' — consegna rapida àèéìòù');
    set(r, 1, ((r * 7) % 11) + 1);
    set(r, 2, ((r * 13) % 90) + 5);
    set(r, 3, '5%');
    set(r, 4, '22%');
    set(r, 5, 12.5 + r);
    set(r, 6, 2.75 + r * 0.22);
    set(r, 7, 15.25 + r * 1.22);
    style(r, 0, { wordWrap: true });
  }
  set(64, 7, 'TOTALE — € 5.312,44');
  style(64, 7, { font: 'bold 12pt Calibri', backColor: '#FFF2CC' });
  sh.setColumnWidth(0, 120);
  sh.setRowHeight(0, 30);
  if (!phase.endsWith('.pic0')) sh.pictures.add('logo', picUrl, 0, 5, 2, 2);

  // ---- print settings -----------------------------------------------------
  const pi = sh.printInfo();
  pi.paperSize(new Print.PaperSize(Print.PaperKind.a4));
  pi.orientation(Print.PrintPageOrientation.portrait);
  pi.pageHeaderFooter({
    normal: {
      header: {
        left: 'Fattura',
        center: 'Spedizioni àèéìòù',
        right: 'Pagina &P di &N',
      },
      footer: { left: '&A', center: '&D || &T', right: '€ àèéìòù' },
    },
  });

  if (!phase.endsWith('.hdr0')) {
    // The compare demo sheet hides the headers on screen; the Italian user
    // wants them on paper (Page Layout > Print Titles > Headings).
    pi.showRowHeader(Print.PrintVisibilityType.show);
    pi.showColumnHeader(Print.PrintVisibilityType.show);
  }
  if (phase.startsWith('land'))
    pi.orientation(Print.PrintPageOrientation.landscape);
  if (phase.startsWith('mar-wide'))
    pi.margin({
      top: 1,
      bottom: 1,
      left: 0.75,
      right: 0.75,
      header: 0.5,
      footer: 0.5,
    });
  if (phase.startsWith('mar-narrow'))
    pi.margin({
      top: 0.25,
      bottom: 0.25,
      left: 0.25,
      right: 0.25,
      header: 0.3,
      footer: 0.3,
    });
  if (phase.startsWith('mar-cm')) {
    // 2.54cm/1.91cm/1.27cm Excel "normale"
    const cm = (n: number) => n / 2.54;
    pi.margin({
      top: cm(1.91),
      bottom: cm(1.91),
      left: cm(1.78),
      right: cm(1.78),
      header: cm(0.8),
      footer: cm(0.8),
    });
  }
  if (phase.startsWith('fit1w')) {
    pi.fitPagesWide(1);
    pi.fitPagesTall(0);
  }
  if (phase.startsWith('zoom150')) pi.zoomFactor(1.5);
  if (phase.startsWith('center')) pi.centering(Print.PrintCentering.both);
  if (phase.startsWith('area')) {
    pi.rowStart(3);
    pi.columnStart(0);
    pi.rowEnd(32);
    pi.columnEnd(7);
  }
  if (phase.startsWith('rept')) {
    pi.repeatRowStart(3);
    pi.repeatRowEnd(3);
  }
  if (phase.startsWith('breaks')) {
    sh.setRowPageBreak(20, true);
    sh.setRowPageBreak(41, true);
  }
  if (phase.startsWith('gridhdr')) {
    pi.showGridLine(true);
  }
  if (phase.startsWith('bw')) {
    pi.blackAndWhite(true);
  }

  // ---- export -------------------------------------------------------------
  const side = location.search.includes('side=official') ? 'official' : 'ours';
  const name = 'v2-' + side + '-' + phase.replace(/[^a-z0-9_.-]/gi, '');
  return await new Promise<string>((res) => {
    let done = false;
    const ok = (b: any) => {
      if (!done) {
        done = true;
        fetch('http://127.0.0.1:5196/?name=' + name + '.pdf', {
          method: 'POST',
          body: b,
        }).then(() => res(name + ':ok'));
      }
    };
    const bad = (e: any) => {
      if (!done) {
        done = true;
        res(
          name +
            ':ERR ' +
            (typeof e === 'object' ? JSON.stringify(e) : String(e)),
        );
      }
    };
    try {
      spread.savePDF(ok, bad, { documentName: name });
    } catch (e) {
      bad(e instanceof Error ? e.message + '\n' + e.stack : String(e));
    }
    setTimeout(() => bad('timeout'), 30000);
  });
}
