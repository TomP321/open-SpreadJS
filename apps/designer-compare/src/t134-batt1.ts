/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 134 battery 1 (v4) — ranges/values/copy/move/clear. Sections in separate workbooks.

export async function run(): Promise<any> {
  const S = (window as any).GC.Spread.Sheets;
  const area = S.SheetArea;
  const CO = S.CopyToOptions;
  const ST = S.StorageType;
  const out: any = {};
  const T = (k: string, fn: any) => {
    try {
      out[k] = fn();
    } catch (e: any) {
      out[k] = { err: String(e && e.message).slice(0, 80) };
    }
  };
  const sty = (props: any) => {
    const s = new S.Style();
    Object.assign(s, props);
    return s;
  };
  const at = (sh: any, r: number, c: number) => {
    const g: any = { v: sh.getValue(r, c) };
    try {
      const f = sh.getFormula(r, c);
      if (f != null) g.f = f;
    } catch (e: any) {
      g.f = 'E:' + String(e.message).slice(0, 30);
    }
    g.t = sh.getText(r, c);
    try {
      const s = sh.getStyle(r, c, area.viewport);
      if (!s) g.style = 'null';
      else {
        if (s.backColor) g.back = s.backColor;
        if (s.fontWeight) g.bold = s.fontWeight;
        if (s.font) g.font = s.font;
        if (s.formatter != null) g.fmt = s.formatter;
      }
    } catch (e: any) {
      g.style = 'E:' + String(e.message).slice(0, 30);
    }
    try {
      const sp = sh.getSpan(r, c);
      if (sp) g.span = [sp.row, sp.col, sp.rowCount, sp.columnCount];
    } catch (e: any) {
      g.span = 'E:' + String(e.message).slice(0, 30);
    }
    try {
      const x = sh.getCell(r, c).tag();
      g.tag = x === undefined ? 'undef' : x;
    } catch (e: any) {
      g.tag = 'E:' + String(e.message).slice(0, 30);
    }
    try {
      const h = sh.getHyperlink(r, c);
      g.hl = h ? [h.url, h.tooltip] : h === undefined ? 'undef' : null;
    } catch (e: any) {
      g.hl = 'E:' + String(e.message).slice(0, 30);
    }
    try {
      const cm = sh.getCell(r, c).comment();
      g.cm = cm ? cm.text() : cm === undefined ? 'undef' : null;
    } catch (e: any) {
      g.cm = 'E:' + String(e.message).slice(0, 30);
    }
    try {
      const rg = sh.getRules
        ? sh.getRules(r, c)
        : sh.conditionalFormats.getRules(r, c) || [];
      g.cf = rg.map((x: any) => JSON.stringify(x.toJSON()).slice(0, 60));
    } catch (e: any) {
      g.cf = 'E:' + String(e.message).slice(0, 30);
    }
    try {
      const a = sh.getCell(r, c).altText();
      if (a !== undefined) g.alt = a;
    } catch (e: any) {
      g.alt = 'E:' + String(e.message).slice(0, 30);
    }
    return g;
  };

  // ============ wbA main 200x20 ============
  const wbA = new S.Workbook();
  const sh: any = wbA.getActiveSheet();
  T('A.setup', () => {
    sh.setValue(0, 0, 'V0');
    sh.getCell(0, 0).comment(new S.Comments.Comment('hi', 'author'));
    sh.getCell(0, 0).tag('tg');
    sh.setHyperlink(0, 0, { url: 'http://a.b/', tooltip: 'tip' });
    sh.setFormula(0, 1, '=1+2');
    sh.setValue(0, 2, 1234.5);
    sh.getCell(0, 2).formatter('#,##0.00');
    sh.addSpan(1, 0, 2, 2);
    sh.setStyle(1, 2, sty({ backColor: '#ff0000', fontWeight: 'bold' }));
    sh.conditionalFormats.addCellValueRule(
      S.ConditionalFormatting.ComparisonOperators.greaterThan,
      '5',
      '',
      sty({ backColor: '#00ff00' }),
      [new S.Range(0, 0, 2, 3)],
    );
    return sh.conditionalFormats.count();
  });
  T('A.setval_eq_early', () => {
    sh.setValue(3, 8, '=1+1');
    return [sh.getValue(3, 8), sh.getText(3, 8), sh.getFormula(3, 8)];
  });
  T('A.src', () => [
    at(sh, 0, 0),
    at(sh, 0, 1),
    at(sh, 0, 2),
    at(sh, 1, 0),
    at(sh, 1, 2),
  ]);
  T('A.outline_setup', () => {
    sh.rowOutlines.group(0, 3);
    return sh.rowOutlines.toJSON ? sh.rowOutlines.toJSON() : 'no-toJSON';
  });
  const flags: any = {
    value: CO.value,
    formula: CO.formula,
    comment: CO.comment,
    outline: CO.outline,
    sparkline: CO.sparkline,
    span: CO.span,
    style: CO.style,
    tag: CO.tag,
    bindingPath: CO.bindingPath,
    conditionalFormat: CO.conditionalFormat,
    hyperlink: CO.hyperlink,
    defaultValue: CO.defaultValue,
    altText: CO.altText,
    scenario: CO.scenario,
    all: CO.all,
  };
  let d = 20;
  for (const name of Object.keys(flags)) {
    T('A.copy_' + name, () => {
      sh.copyTo(0, 0, d, 5, 2, 3, flags[name]);
      const g: any[] = [
        at(sh, d, 5),
        at(sh, d, 6),
        at(sh, d + 1, 5),
        at(sh, d + 1, 6),
      ];
      d += 5;
      return g;
    });
  }
  T('A.copy_overlap', () => {
    sh.setValue(100, 5, 'A');
    sh.setValue(101, 5, 'B');
    sh.copyTo(100, 5, 101, 5, 2, 1, CO.value);
    return sh.getArray(100, 5, 4, 1);
  });
  const mvFlags = [
    'value',
    'formula',
    'comment',
    'span',
    'style',
    'tag',
    'hyperlink',
    'all',
  ];
  for (let i = 0; i < mvFlags.length; i++) {
    const name = mvFlags[i],
      r0 = 110 + i * 5,
      dst = r0 + 2;
    T('A.move_' + name, () => {
      sh.clear(
        r0,
        0,
        4,
        4,
        area.viewport,
        ST.data | ST.style | ST.comment | ST.tag | ST.hyperlink | ST.altText,
      );
      sh.setValue(r0, 0, 'M0');
      sh.getCell(r0, 0).comment(new S.Comments.Comment('mc', 'au'));
      sh.getCell(r0, 0).tag('mt');
      sh.setHyperlink(r0, 0, { url: 'http://m/', tooltip: 'mtip' });
      sh.setFormula(r0, 1, '=2+2');
      sh.addSpan(r0, 2, 2, 2);
      sh.getCell(r0 + 1, 1).altText('altme');
      sh.setStyle(r0 + 1, 3, sty({ backColor: '#00ff00' }));
      sh.moveTo(r0, 0, dst, 5, 2, 4, flags[name]);
      return {
        dst: [at(sh, dst, 5), at(sh, dst, 6), at(sh, dst + 1, 7)],
        src: [at(sh, r0, 0), at(sh, r0, 2), at(sh, r0 + 1, 3)],
      };
    });
  }
  const clearMasks: any = {
    data: ST.data,
    style: ST.style,
    comment: ST.comment,
    tag: ST.tag,
    bindingPath: ST.bindingPath,
    hyperlink: ST.hyperlink,
    altText: ST.altText,
    sparkline: ST.sparkline,
    axis: ST.axis,
    threadedComment: ST.threadedComment,
  };
  for (const name of Object.keys(clearMasks)) {
    const r0 = 155 + Object.keys(clearMasks).indexOf(name) * 4;
    T('A.clear_' + name, () => {
      sh.clear(
        r0,
        0,
        4,
        4,
        area.viewport,
        ST.data | ST.style | ST.comment | ST.tag | ST.hyperlink | ST.altText,
      );
      sh.setValue(r0, 0, 'C');
      sh.setHyperlink(r0, 0, { url: 'x', tooltip: 'xt' });
      sh.setFormula(r0, 1, '=3+3');
      sh.setStyle(r0, 2, sty({ backColor: '#0000ff' }));
      sh.getCell(r0 + 1, 0).comment(new S.Comments.Comment('cc', 'a'));
      sh.getCell(r0 + 1, 1).tag('ct');
      sh.getCell(r0 + 1, 2).altText('altC');
      sh.addSpan(r0 + 2, 0, 2, 2);
      sh.conditionalFormats.addCellValueRule(
        S.ConditionalFormatting.ComparisonOperators.greaterThan,
        '5',
        '',
        sty({ backColor: '#00ff00' }),
        [new S.Range(r0, 0, 4, 4)],
      );
      sh.clear(r0, 0, 4, 4, area.viewport, clearMasks[name]);
      const cfNow = sh.conditionalFormats.count();
      const r = [
        at(sh, r0, 0),
        at(sh, r0, 2),
        at(sh, r0 + 1, 0),
        at(sh, r0 + 1, 1),
        at(sh, r0 + 2, 0),
      ];
      r.push(cfNow);
      return r;
    });
  }
  T('A.clear_default4', () => {
    const r0 = 10;
    sh.clear(r0, 0, 2, 4, area.viewport, ST.data | ST.style | ST.tag);
    sh.setValue(r0, 0, 'D1');
    sh.setStyle(r0, 1, sty({ backColor: '#0000aa' }));
    sh.getCell(r0, 2).tag('dt');
    sh.clear(r0, 0, 1, 3);
    return [at(sh, r0, 0), at(sh, r0, 1), at(sh, r0, 2)];
  });
  T('A.clear_area_only', () => {
    const r0 = 11;
    sh.clear(r0, 0, 2, 4, area.viewport, ST.data | ST.style);
    sh.setValue(r0, 0, 'D2');
    sh.setStyle(r0, 1, sty({ backColor: '#0000bb' }));
    sh.clear(r0, 0, 2, 4, area.viewport);
    return [at(sh, r0, 0), at(sh, r0, 1)];
  });
  T('A.cell_clear', () => {
    const r0 = 12;
    sh.setValue(r0, 0, 'K1');
    sh.getCell(r0, 0).tag('kt');
    sh.getCell(r0, 0).clear();
    return at(sh, r0, 0);
  });
  T('A.range_clear', () => {
    const r0 = 13;
    sh.setValue(r0, 0, 'R1');
    sh.setStyle(r0, 1, sty({ backColor: '#0000cc' }));
    (sh.getRange(r0, 0, 1, 3) as any).clear();
    return [at(sh, r0, 0), at(sh, r0, 1)];
  });
  T('A.range_clear_data', () => {
    const r0 = 14;
    sh.setValue(r0, 0, 'R2');
    sh.setStyle(r0, 1, sty({ backColor: '#0000dd' }));
    (sh.getRange(r0, 0, 1, 3) as any).clear(ST.data);
    return [at(sh, r0, 0), at(sh, r0, 1)];
  });
  T('A.setval_late', () => {
    sh.setValue(12, 8, '=1+1');
    return [sh.getValue(12, 8), sh.getText(12, 8), sh.getFormula(12, 8)];
  });
  T('A.settext_eq', () => {
    sh.setValue(13, 8, null);
    sh.setText(13, 8, '=2+2');
    return [sh.getValue(13, 8), sh.getText(13, 8), sh.getFormula(13, 8)];
  });
  T('A.setval_numstr', () => {
    sh.setValue(14, 8, '123');
    return [sh.getValue(14, 8), typeof sh.getValue(14, 8)];
  });
  T('A.setval_datestr', () => {
    sh.setValue(15, 8, '5/1/2024');
    return [typeof sh.getValue(15, 8), sh.getText(15, 8)];
  });
  T('A.gettext', () => {
    sh.setValue(16, 8, new Date(2024, 0, 15));
    sh.getCell(16, 8).formatter('yyyy-mm-dd');
    const v = sh.getValue(16, 8);
    return [
      v instanceof Date ? 'date' : typeof v,
      sh.getText(16, 8),
      sh.getText(0, 2),
      sh.getText(0, 1),
    ];
  });
  T('A.area_hdr', () => {
    sh.setValue(3, 0, 'RH3', area.rowHeader);
    sh.setValue(0, 4, 'CH4', area.colHeader);
    return [
      sh.getValue(3, 0, area.rowHeader),
      sh.getText(3, 0, area.rowHeader),
      sh.getValue(0, 4, area.colHeader),
      sh.getText(0, 4, area.colHeader),
      sh.getValue(3, 0),
    ];
  });
  T('A.setText', () => {
    sh.setText(17, 8, '4/5/2024');
    return [typeof sh.getValue(17, 8), sh.getText(17, 8)];
  });
  T('A.setStyle_plain', () => {
    sh.setStyle(18, 8, { backColor: '#111111' } as any);
    const s = sh.getStyle(18, 8);
    return s ? s.backColor || 'unset' : 'noStyleObj';
  });
  T('A.rangeStyle', () => {
    (sh.getRange(19, 8, 1, 2) as any).setStyle(sty({ backColor: '#121212' }));
    const s = sh.getStyle(19, 9);
    return s ? s.backColor || 'unset' : 'noStyleObj';
  });
  wbA.destroy();

  // ============ wbB bounds 60x10 ============
  const wbB = new S.Workbook();
  const sb: any = wbB.getActiveSheet();
  sb.setRowCount(60);
  sb.setColumnCount(10);
  sb.setValue(0, 0, 'B0');
  T('B.ga_oob_cols', () => sb.getArray(0, 9, 2, 4).map((a: any) => a.length));
  T('B.ga_oob_rows', () => sb.getArray(59, 0, 4, 2).length);
  T('B.ga_neg', () => sb.getArray(-1, -1, 2, 2));
  T('B.ga_neg_col', () => sb.getArray(0, -1, 2, 2));
  T('B.ga_overall', () => sb.getArray(-5, -5, 100, 100).length);
  T('B.sa_oob_rows', () => {
    sb.setArray(59, 0, [[90], [91], [92]]);
    return [sb.getValue(59, 0), sb.getValue(60, 0), sb.getRowCount()];
  });
  T('B.sa_oob_cols', () => {
    sb.setArray(6, 9, [[50, 51]]);
    return [sb.getValue(6, 9), sb.getValue(6, 10), sb.getColumnCount()];
  });
  T('B.sa_neg', () => {
    sb.setArray(-1, -1, [[77]]);
    return sb.getValue(0, 0);
  });
  T('B.setval_oob', () => {
    sb.setValue(60, 0, 'X');
    sb.setValue(-1, 0, 'Z');
    sb.setValue(0, 10, 'Y');
    return [sb.getValue(59, 0), sb.getValue(0, 9)];
  });
  T('B.getval_oob', () => [
    sb.getValue(60, 0),
    sb.getValue(-1, 0),
    sb.getText(60, 0),
    sb.getFormula(60, 0),
  ]);
  T('B.copyto_torow', () => {
    sb.copyTo(0, 0, 60, 0, 2, 2, CO.value);
    return 'no throw';
  });
  T('B.copyto_topast', () => {
    sb.copyTo(0, 0, 59, 0, 2, 2, CO.value);
    return 'no throw';
  });
  T('B.copyto_frompast', () => {
    sb.copyTo(60, 0, 0, 5, 2, 2, CO.value);
    return 'no throw';
  });
  T('B.copyto_colpast', () => {
    sb.copyTo(0, 0, 0, 10, 2, 2, CO.value);
    return 'no throw';
  });
  T('B.copyto_neg', () => {
    sb.copyTo(-1, 0, 0, 5, 2, 2, CO.value);
    return 'no throw';
  });
  T('B.moveto_past', () => {
    sb.moveTo(0, 0, 59, 0, 2, 2, CO.value);
    return 'no throw';
  });
  T('B.addspan_past', () => {
    sb.addSpan(59, 0, 3, 2);
    const sp = sb.getSpan(59, 0);
    return sp ? [sp.row, sp.col, sp.rowCount, sp.columnCount] : 'null';
  });
  T('B.setrowcol_oob', () => {
    sb.setRowCount(5);
    const a = sb.getValue(50, 0);
    sb.setRowCount(60);
    return [a, sb.getValue(50, 0)];
  });
  wbB.destroy();

  // ============ wbC binding 2x? ============
  const wbC = new S.Workbook();
  const sc: any = wbC.getActiveSheet();
  T('C.bind', () => {
    sc.autoGenerateColumns = false;
    sc.bindColumns([{ name: 'id' }, { name: 'nm' }]);
    sc.setDataSource([
      { id: 1, nm: 'a' },
      { id: 2, nm: 'b' },
    ]);
    return {
      counts: [sc.getRowCount(), sc.getColumnCount()],
      v: [sc.getValue(0, 0), sc.getValue(1, 1)],
      hdr: [
        sc.getCell(0, 0, area.colHeader).text(),
        sc.getCell(0, 1, area.colHeader).text(),
      ],
    };
  });
  T('C.copy_bp', () => {
    sc.copyTo(0, 0, 1, 1, 1, 1, CO.bindingPath);
    return {
      v: sc.getValue(1, 1),
      bp: sc.getBindingPath ? sc.getBindingPath(1, 1) : 'nogp',
      cbp: sc.getCell(1, 1).bindingPath(),
    };
  });
  T('C.copy_value', () => {
    sc.copyTo(0, 0, 1, 0, 1, 1, CO.value);
    return {
      v00: sc.getValue(0, 0),
      v10: sc.getValue(1, 0),
      dsLen: (sc.getDataSource() || []).length,
    };
  });
  wbC.destroy();
  return out;
}
