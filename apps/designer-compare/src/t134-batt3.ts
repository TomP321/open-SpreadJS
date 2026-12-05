/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 134 battery 3 — styles: Style object round-trip, named styles, getActualStyle precedence,
// defaults, borders (sheet.setBorder and Range.setBorder), theme option.
export async function run(): Promise<any> {
  const S = (window as any).GC.Spread.Sheets;
  const area = S.SheetArea;
  const out: any = {};
  const T = (k: string, fn: any) => {
    try {
      out[k] = fn();
    } catch (e: any) {
      out[k] = { err: String(e && e.message).slice(0, 80) };
    }
  };
  const sty = (p: any) => {
    const s = new S.Style();
    Object.assign(s, p);
    return s;
  };
  const dump = (s: any) => {
    if (!s) return 'null';
    const o: any = {};
    for (const k of [
      'backColor',
      'foreColor',
      'font',
      'fontSize',
      'fontFamily',
      'fontWeight',
      'fontStyle',
      'textAlignment',
      'vAlign',
      'vertAlign',
      'formatter',
      'indent',
      'locked',
      'showLocked',
      'textWrapping',
      'shrinkToFit',
      'borderLeft',
      'borderTop',
      'rowCount',
      'name',
    ]) {
      const v = s[k];
      if (v !== undefined)
        o[k] =
          v === null ? 'null' : typeof v === 'object' ? JSON.stringify(v) : v;
    }
    return o;
  };

  const wb = new S.Workbook();
  const sh: any = wb.getActiveSheet();
  sh.setRowCount(30);
  sh.setColumnCount(8);

  T('setRecord', () => {
    sh.setStyle(
      0,
      0,
      sty({ backColor: '#ff0000', fontSize: '14px', formatter: '0.00' }),
    );
    return dump(sh.getStyle(0, 0, area.viewport));
  });
  T('setFontShorthand', () => {
    sh.setStyle(1, 0, sty({ font: 'bold italic 16px Arial' }));
    const s = sh.getStyle(1, 0, area.viewport);
    return {
      font: s.font,
      fontSize: s.fontSize,
      fontFamily: s.fontFamily,
      fontWeight: s.fontWeight,
      fontStyle: s.fontStyle,
    };
  });
  T('styleInstanceShape', () => {
    const s = new S.Style();
    const o: any = {};
    for (const k of [
      'backColor',
      'foreColor',
      'font',
      'fontSize',
      'textAlignment',
      'locked',
      'showLocked',
      'borderCollapsed',
      'formatter',
      'vAlign',
      'indent',
    ])
      o[k] =
        s[k] === undefined
          ? 'undef'
          : s[k] === null
            ? 'null'
            : String(s[k]).slice(0, 30);
    return o;
  });
  T('getUndef', () => {
    const s = sh.getStyle(20, 5, area.viewport);
    return s ? dump(s) : 'null';
  });
  T('rowColDefault', () => {
    sh.setStyle(2, -1, sty({ backColor: '#0000ff' }), area.viewport);
    sh.setStyle(-1, 2, sty({ foreColor: '#00ff00' }), area.viewport);
    sh.setStyle(2, 2, sty({ fontSize: '20px' }), area.viewport);
    return {
      cell: dump(sh.getActualStyle(2, 2, area.viewport)),
      rowOnly: dump(sh.getActualStyle(2, 3, area.viewport)),
      colOnly: dump(sh.getActualStyle(3, 2, area.viewport)),
      plain: dump(sh.getActualStyle(4, 4, area.viewport)),
    };
  });
  T('namedStyles', () => {
    const ns = sty({ backColor: '#abcdef' });
    ns.name = 'NS1';
    wb.addNamedStyle(ns);
    const got = wb.getNamedStyle('NS1');
    const list = wb.getNamedStyles
      ? wb.getNamedStyles().map((x: any) => x.name)
      : 'no-fn';
    return {
      gotName: got ? got.name : 'null',
      gotBack: got ? got.backColor : 'null',
      list,
      same: got === ns,
    };
  });
  T('namedApply', () => {
    const ns2 = sty({ foreColor: '#123456' });
    ns2.name = 'NS2';
    sh.addNamedStyle(ns2);
    sh.setStyle(5, 0, sty({ name: 'NS2' }));
    return {
      viaObject: dump(sh.getStyle(5, 0, area.viewport)),
      viaString: (() => {
        sh.setStyle(5, 1, 'NS2' as any);
        return dump(sh.getStyle(5, 1, area.viewport));
      })(),
      sheetList: sh.getNamedStyles
        ? sh.getNamedStyles().map((x: any) => x.name)
        : 'no-fn',
      wbSees: wb.getNamedStyle('NS2') ? 'yes' : 'no',
    };
  });
  T('namedRemove', () => {
    wb.removeNamedStyle('NS1');
    const before = wb.getNamedStyle('NS1');
    sh.removeNamedStyle('NS2');
    return {
      wbAfter: before ? 'kept' : 'null',
      sheetAfter: sh.getNamedStyles
        ? sh.getNamedStyles().map((x: any) => x.name)
        : 'no-fn',
      cellStyle: dump(sh.getStyle(5, 1, area.viewport)),
    };
  });
  T('defaults', () => {
    const before = sh.defaults.font;
    sh.defaults.font = '18px Arial';
    const actual = dump(sh.getActualStyle(6, 0, area.viewport));
    sh.defaults.font = before;
    const j = sh.toJSON();
    return {
      before: before === undefined ? 'undef' : before,
      actual,
      jsonDefaults: j.defaults
        ? JSON.stringify(j.defaults).slice(0, 200)
        : 'absent',
    };
  });
  T('borderSheet', () => {
    const b = new S.LineBorder('#8A2BE2', S.LineStyle.thick);
    sh.setBorder(8, 0, 3, 3, b, { all: true }, area.viewport);
    return [
      dump(sh.getStyle(8, 0, area.viewport)),
      dump(sh.getStyle(9, 1, area.viewport)),
      dump(sh.getStyle(10, 2, area.viewport)),
    ];
  });
  T('borderInnerOuter', () => {
    const b = (c: string, s: number) => new S.LineBorder(c, s);
    const full = (r: number, c: number) => {
      const s = sh.getStyle(r, c, area.viewport);
      return s ? JSON.stringify(s.toJSON()) : 'null';
    };
    sh.getRange(12, 0, 3, 3).setBorder(
      b('#000000', S.LineStyle.medium),
      { inner: true },
      area.viewport,
    );
    const inner = [full(12, 0), full(12, 1), full(13, 0), full(13, 1)];
    sh.getRange(12, 0, 3, 3).setBorder(
      b('#ff0000', S.LineStyle.thin),
      { outer: true },
      area.viewport,
    );
    const outer = [full(12, 0), full(12, 1), full(13, 0), full(13, 1)];
    sh.getRange(14, 0, 2, 2).setBorder(
      b('#00ff00', S.LineStyle.dotted),
      { top: true, bottom: true, left: true, right: true },
      area.viewport,
    );
    return {
      inner,
      outer,
      sides: [full(14, 0), full(14, 1), full(15, 0), full(15, 1)],
    };
  });
  T('borderClear', () => {
    sh.getRange(8, 0, 3, 3).setBorder(
      null as any,
      { all: true },
      area.viewport,
    );
    const full = (r: number, c: number) => {
      const s = sh.getStyle(r, c, area.viewport);
      return s ? JSON.stringify(s.toJSON()) : 'null';
    };
    return [
      full(8, 0),
      full(9, 1),
      JSON.stringify(
        sh.getRange(8, 0, 3, 3).getBorder
          ? sh.getRange(8, 0, 3, 3).getBorder()
          : 'no-getBorder',
      ),
    ];
  });
  T('themeOption', () => {
    const o: any = {
      wbKeys: wb.options
        ? Object.keys(wb.options).sort().join(',')
        : 'no-options',
      shKeys: sh.options
        ? Object.keys(sh.options).sort().join(',')
        : 'no-options',
    };
    try {
      o.wbTheme = wb.options.theme;
      o.spreadTheme =
        (wb as any).spread && (wb as any).spread.options
          ? (wb as any).spread.options.theme
          : 'no-spread';
    } catch (e: any) {
      o.err = String(e.message).slice(0, 60);
    }
    return o;
  });
  T('styleJSON', () => {
    const s = sty({ backColor: '#112233', formatter: '@', indent: 2 });
    return JSON.stringify(s.toJSON());
  });
  T('spanStyle', () => {
    sh.addSpan(16, 0, 2, 2);
    sh.setStyle(16, 0, sty({ backColor: '#010101' }));
    return {
      anchor: dump(sh.getStyle(16, 0, area.viewport)),
      other: dump(sh.getStyle(17, 1, area.viewport)),
      actualAnchor: dump(sh.getActualStyle(17, 1, area.viewport)),
    };
  });
  T('actualStyleAfterDelete', () => {
    sh.setStyle(18, 0, sty({ backColor: '#222222' }));
    sh.clear(18, 0, 1, 1, area.viewport, S.StorageType.style);
    return dump(sh.getStyle(18, 0, area.viewport));
  });
  T('defaultStyleObjects', () => {
    const d: any = {};
    for (const k of [
      'rowHeader',
      'columnHeader',
      'default',
      'corner',
      'selection',
      'rowFooter',
      'columnFooter',
      'stretch',
    ]) {
      try {
        const v = (sh.defaults as any)[k];
        d[k] =
          v === undefined
            ? 'undef'
            : v === null
              ? 'null'
              : JSON.stringify(v.toJSON ? v.toJSON() : v).slice(0, 100);
      } catch (e: any) {
        d[k] = 'E:' + String(e.message).slice(0, 40);
      }
    }
    return d;
  });
  wb.destroy();
  return out;
}
