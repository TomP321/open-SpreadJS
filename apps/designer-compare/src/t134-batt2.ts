/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 134 battery 2 (v2) — rows/columns with the trial's real API names:
// addRows/deleteRows/addColumns/deleteColumns/setRowCount/setColumnCount/setRowVisible/
// getRowVisible/rowOutlines and their effect on values, formulas, spans, styles, names, tables,
// conditional formats, validations, comments, hyperlinks, tags and row heights.
export async function run(): Promise<any> {
  const S = (window as any).GC.Spread.Sheets;
  const area = S.SheetArea;
  const CF = S.ConditionalFormatting;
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
  const R = (r: number, c: number, rc: number, cc: number) =>
    new S.Range(r, c, rc, cc);

  const cellAt = (sh: any, r: number, c: number) => {
    const g: any = { v: sh.getValue(r, c) };
    const f = sh.getFormula(r, c);
    if (f) g.f = f;
    const s = sh.getStyle(r, c, area.viewport);
    if (s && s.backColor) g.b = s.backColor;
    const sp = sh.getSpan(r, c);
    if (sp) g.sp = [sp.row, sp.col, sp.rowCount, sp.columnCount];
    const t = sh.getCell(r, c).tag();
    if (t !== undefined && t !== null) g.tg = t;
    const cm = sh.getCell(r, c).comment();
    if (cm) g.cm = cm.text();
    const hl = sh.getHyperlink(r, c);
    if (hl) g.hl = hl.url;
    return g;
  };
  const sheetState = (sh: any) => {
    const j = sh.toJSON();
    const pick: any = { rows: j.rowCount, cols: j.columnCount };
    if (j.names) pick.names = j.names;
    if (j.rowOutlines) pick.rowOutlines = j.rowOutlines;
    if (j.tables)
      pick.tables = j.tables.map((t: any) => [
        t.name,
        t.row,
        t.col,
        t.rowCount,
        t.colCount,
      ]);
    if (j.validations)
      pick.validations = j.validations.map((v: any) => v.ranges);
    if (j.conditionalFormats)
      pick.cf = j.conditionalFormats.rules.map((r: any) =>
        JSON.stringify(r.ranges),
      );
    return pick;
  };

  const seed = (sh: any) => {
    sh.setRowCount(40);
    sh.setColumnCount(20);
    sh.setValue(0, 0, 'r0');
    sh.setValue(1, 1, 'v11');
    sh.setValue(2, 2, 'v22');
    sh.setFormula(3, 0, '=SUM(A1:A2)');
    sh.setFormula(3, 1, '=B2+C3');
    sh.setValue(5, 5, 'sp');
    sh.addSpan(5, 5, 2, 2);
    sh.setStyle(6, 6, sty({ backColor: '#ff0000' }));
    sh.setStyle(7, 0, 8, 1, sty({ backColor: '#00ff00' }), area.viewport);
    sh.getCell(8, 8).comment(new S.Comments.Comment('cmt', 'au'));
    sh.getCell(9, 9).tag('tag');
    sh.setHyperlink(10, 10, { url: 'http://x.y/' });
    sh.setRowHeight(2, 30);
    sh.setRowHeight(4, 44);
    sh.conditionalFormats.addCellValueRule(
      CF.ComparisonOperators.greaterThan,
      5,
      '',
      sty({ backColor: '#0f0' }),
      [R(11, 0, 3, 3)],
    );
    sh.setDataValidator(
      12,
      0,
      2,
      2,
      S.DataValidation.createNumberValidator(
        CF.ComparisonOperators.between,
        1,
        10,
        true,
      ),
    );
    sh.tables.add('MyTable1', 0, 15, 4, 3);
    sh.addCustomName('MyName1', '=$A$16', 0, 0);
    sh.rowOutlines.group(20, 3);
  };
  const mk = () => {
    const wb = new S.Workbook();
    const sh = wb.getActiveSheet();
    seed(sh);
    return { wb, sh };
  };

  T('base', () => {
    const { sh } = mk();
    return {
      cells: [
        cellAt(sh, 0, 0),
        cellAt(sh, 3, 0),
        cellAt(sh, 3, 1),
        cellAt(sh, 5, 5),
        cellAt(sh, 6, 6),
        cellAt(sh, 8, 8),
        cellAt(sh, 9, 9),
        cellAt(sh, 10, 10),
      ],
      st: sheetState(sh),
      h: [sh.getRowHeight(2), sh.getRowHeight(4)],
      outline: [0, 20, 21, 22, 23].map((r) => sh.rowOutlines.getLevel(r)),
    };
  });
  T('addRow0', () => {
    const { sh } = mk();
    sh.addRows(0, 1);
    return {
      cells: [
        cellAt(sh, 1, 0),
        cellAt(sh, 4, 0),
        cellAt(sh, 4, 1),
        cellAt(sh, 6, 5),
        cellAt(sh, 7, 6),
        cellAt(sh, 9, 8),
        cellAt(sh, 10, 9),
        cellAt(sh, 11, 10),
      ],
      st: sheetState(sh),
      h: [sh.getRowHeight(3), sh.getRowHeight(5)],
      newStyle: (() => {
        const s = sh.getStyle(0, 0, area.viewport);
        return s && s.backColor ? s.backColor : 'none';
      })(),
      outline: [0, 1, 21, 22, 23, 24].map((r) => sh.rowOutlines.getLevel(r)),
    };
  });
  T('addRowMid', () => {
    const { sh } = mk();
    sh.addRows(2, 2);
    return {
      cells: [
        cellAt(sh, 0, 0),
        cellAt(sh, 5, 0),
        cellAt(sh, 5, 1),
        cellAt(sh, 7, 5),
        cellAt(sh, 8, 6),
      ],
      f: sh.getFormula(4, 2),
    };
  });
  T('addCol0', () => {
    const { sh } = mk();
    sh.addColumns(0, 1);
    return {
      cells: [
        cellAt(sh, 0, 1),
        cellAt(sh, 3, 1),
        cellAt(sh, 3, 2),
        cellAt(sh, 6, 7),
      ],
      st: sheetState(sh),
    };
  });
  T('deleteRow0', () => {
    const { sh } = mk();
    sh.deleteRows(0, 1);
    return {
      cells: [
        cellAt(sh, 0, 0),
        cellAt(sh, 2, 0),
        cellAt(sh, 2, 1),
        cellAt(sh, 4, 5),
        cellAt(sh, 5, 6),
        cellAt(sh, 7, 8),
        cellAt(sh, 8, 9),
        cellAt(sh, 9, 10),
      ],
      st: sheetState(sh),
      h: [sh.getRowHeight(1), sh.getRowHeight(3)],
    };
  });
  T('deleteRowMid', () => {
    const { sh } = mk();
    sh.deleteRows(1, 2);
    return {
      cells: [
        cellAt(sh, 0, 0),
        cellAt(sh, 1, 0),
        cellAt(sh, 1, 1),
        cellAt(sh, 3, 5),
        cellAt(sh, 4, 6),
      ],
    };
  });
  T('deleteCol', () => {
    const { sh } = mk();
    sh.deleteColumns(0, 1);
    return {
      cells: [
        cellAt(sh, 0, 0),
        cellAt(sh, 3, 0),
        cellAt(sh, 3, 1),
        cellAt(sh, 5, 4),
      ],
      st: sheetState(sh),
    };
  });
  T('deleteAcrossSpan', () => {
    const { sh } = mk();
    sh.deleteRows(5, 1);
    const s = sh.getSpan(5, 5);
    return {
      span: s ? [s.row, s.col, s.rowCount, s.columnCount] : null,
      v: sh.getValue(5, 5),
      v2: sh.getValue(6, 5),
    };
  });
  T('deleteSpanWhole', () => {
    const { sh } = mk();
    sh.deleteRows(5, 2);
    const s = sh.getSpan(5, 5);
    return {
      span: s ? [s.row, s.col, s.rowCount, s.columnCount] : null,
      v: sh.getValue(5, 5),
    };
  });
  T('addRowsBeyond', () => {
    const { sh } = mk();
    sh.setRowCount(10);
    sh.addRows(5, 3);
    const s = sh.getStyle(8, 0, area.viewport);
    return {
      rows: sh.getRowCount(),
      v: [sh.getValue(0, 0), sh.getValue(5, 0), sh.getValue(8, 0)],
      style8: s && s.backColor ? s.backColor : 'none',
    };
  });
  T('setRowCountShrink', () => {
    const { sh } = mk();
    sh.setRowCount(6);
    return {
      rows: sh.getRowCount(),
      cols: sh.getColumnCount(),
      cells: [cellAt(sh, 0, 0), cellAt(sh, 5, 5)],
      st: sheetState(sh),
    };
  });
  T('setColCountShrink', () => {
    const { sh } = mk();
    sh.setColumnCount(3);
    const s = sh.getStyle(6, 2, area.viewport);
    return {
      cols: sh.getColumnCount(),
      v22: sh.getValue(2, 2),
      style: s && s.backColor ? s.backColor : 'none',
      st: sheetState(sh),
    };
  });
  T('setRowCountGrow', () => {
    const { sh } = mk();
    sh.setRowCount(60);
    const s = sh.getStyle(45, 0, area.viewport);
    return {
      rows: sh.getRowCount(),
      v: sh.getValue(45, 0),
      style: s && s.backColor ? s.backColor : 'none',
    };
  });
  T('rowVisible', () => {
    const { sh } = mk();
    sh.setRowVisible(1, false, area.viewport);
    const o: any = {
      v1: sh.getRowVisible(1, area.viewport),
      v3: sh.getRowVisible(3, area.viewport),
      height1: sh.getRowHeight(1),
    };
    sh.setRowVisible(1, true, area.viewport);
    o.after = sh.getRowVisible(1, area.viewport);
    o.json = (() => {
      const j = sh.toJSON();
      return j.rows ? JSON.stringify(j.rows).slice(0, 120) : 'no-rows-key';
    })();
    return o;
  });
  T('outline', () => {
    const { sh } = mk();
    const o: any = {
      levels: [0, 20, 21, 22, 23].map((r) => sh.rowOutlines.getLevel(r)),
      max: sh.rowOutlines.getMaxLevel(),
    };
    sh.rowOutlines.setCollapsed(20, true);
    o.collapsed = [20, 21, 22].map((r) => sh.rowOutlines.getCollapsed(r));
    sh.rowOutlines.expand(1, false);
    o.afterExpandCall = [20, 21, 22].map((r) => sh.rowOutlines.getCollapsed(r));
    sh.rowOutlines.expand(1, true);
    o.afterExpand = [20, 21, 22].map((r) => sh.rowOutlines.getCollapsed(r));
    o.json = JSON.stringify(sh.rowOutlines.toJSON());
    o.states = (() => {
      const info = sh.rowOutlines.find(20, 0);
      return info ? JSON.stringify(info) : 'no-find';
    })();
    return o;
  });
  T('outlineAddRow', () => {
    const { sh } = mk();
    sh.addRows(0, 2);
    return {
      levels: [0, 22, 23, 24, 25].map((r) => sh.rowOutlines.getLevel(r)),
      json: JSON.stringify(sh.rowOutlines.toJSON()),
    };
  });
  T('outlineDelete', () => {
    const { sh } = mk();
    sh.deleteRows(19, 3);
    return {
      levels: [0, 17, 18, 19, 20].map((r) => sh.rowOutlines.getLevel(r)),
    };
  });
  T('ungroup', () => {
    const { sh } = mk();
    sh.rowOutlines.ungroupRange(20, 3);
    return {
      levels: [0, 20, 21, 22, 23].map((r) => sh.rowOutlines.getLevel(r)),
    };
  });
  T('addRowFormulaRef', () => {
    const { sh } = mk();
    sh.addRows(1, 1);
    return {
      f: [sh.getFormula(4, 0), sh.getFormula(4, 1)],
      v: [sh.getValue(4, 0), sh.getValue(4, 1)],
    };
  });
  T('deleteRowFormulaRef', () => {
    const { sh } = mk();
    sh.deleteRows(0, 1);
    return {
      f: [sh.getFormula(2, 0), sh.getFormula(2, 1)],
      v: [sh.getValue(2, 0), sh.getValue(2, 1)],
    };
  });
  T('formulaBelowRef', () => {
    const { sh } = mk();
    sh.setFormula(1, 4, '=SUM($A$1:$A$4)');
    sh.addRows(0, 1);
    return { f: sh.getFormula(2, 4), v: sh.getValue(2, 4) };
  });
  T('deleteColFormulaRef', () => {
    const { sh } = mk();
    sh.setFormula(0, 5, '=B1*C1');
    sh.deleteColumns(0, 1);
    return { f: sh.getFormula(0, 4), v: sh.getValue(0, 4) };
  });
  T('deleteRefCol', () => {
    const { sh } = mk();
    sh.setValue(0, 1, 7);
    sh.setFormula(0, 5, '=B1*2');
    sh.deleteColumns(1, 1);
    return { f: sh.getFormula(0, 4), v: String(sh.getValue(0, 4)) };
  });
  return out;
}
