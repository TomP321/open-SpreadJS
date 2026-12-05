/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 136 dev-only clipboard battery v3. hostInit() -> setup(name) -> [runner: click/chord] -> capture(name)
const S = (window as any).GC.Spread.Sheets;
const host = (): any => (window as any).__t136wb;

export function hostInit(): any {
  const prev = (window as any).__t136wb;
  if (prev) {
    try {
      prev.destroy();
    } catch {
      /* noop */
    }
  }
  let div = document.getElementById('t136-host');
  if (!div) {
    div = document.createElement('div');
    div.id = 't136-host';
    div.style.cssText =
      'position:fixed;left:0;top:0;width:1100px;height:650px;z-index:99999;background:#fff';
    document.body.appendChild(div);
  }
  const wb = new S.Workbook(div);
  (window as any).__t136wb = wb;
  const sh = wb.getActiveSheet();
  return {
    sheet: sh.name(),
    rows: sh.getRowCount(),
    cols: sh.getColumnCount(),
  };
}

function fold(v: unknown): string {
  return String(v ?? '')
    .toLowerCase()
    .replaceAll(/["']/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
function errFold(v: any): any {
  if (v && typeof v === 'object') {
    const s = String(v.error ?? v._error ?? v);
    if (s.startsWith('#')) return s;
  }
  return v;
}
function styleSnap(st: any): any {
  if (!st) return null;
  return {
    font: fold(st.font),
    fontSize: st.fontSize ?? null,
    fontWeight: st.fontWeight ?? null,
    fontStyle: st.fontStyle ?? null,
    fore: st.foreColor ?? null,
    back: st.backColor ?? null,
    formatter: st.formatter ?? null,
    hAlign: st.hAlign ?? null,
    vAlign: st.vAlign ?? null,
    wrap: st.wordWrap ?? null,
  };
}
function cellSnap(s: any, r: number, c: number): any {
  const v = errFold(s.getValue(r, c));
  return {
    v: v instanceof Date ? s.getText(r, c) : (v ?? null),
    f: s.getFormula(r, c) ?? null,
    t: s.getText(r, c),
    st: styleSnap(s.getStyle(r, c)),
    span: (() => {
      try {
        const sp = s.getSpan(r, c);
        return sp ? [sp.row, sp.col, sp.rowCount, sp.colCount] : null;
      } catch {
        return 'err';
      }
    })(),
    cm: (() => {
      try {
        const cl = s.getCell(r, c);
        const v = cl.getComment ? cl.getComment() : null;
        return v == null
          ? null
          : typeof v === 'string'
            ? v
            : v.text
              ? v.text()
              : true;
      } catch {
        return 'err';
      }
    })(),
    hl: (() => {
      try {
        const h = s.getHyperlink ? s.getHyperlink(r, c) : null;
        if (!h) return null;
        const call = (v: unknown): unknown =>
          typeof v === 'function' ? (v as any)() : v;
        return {
          t: call(h.text) ?? null,
          u: call(h.link) ?? call(h.url) ?? null,
          tt: call(h.tooltip) ?? null,
        };
      } catch {
        return 'err';
      }
    })(),
    ct: (() => {
      try {
        const cth = s.getCell(r, c).cellType();
        if (cth == null) return null;
        const tn =
          typeof cth.typeName === 'function' ? cth.typeName() : cth.typeName;
        return tn == null ? 'obj' : String(tn);
      } catch {
        return 'err';
      }
    })(),
  };
}
function grid(s: any, r: number, c: number, rc: number, cc: number): any[] {
  const rows: any[] = [];
  for (let i = 0; i < rc; i++) {
    const line: any[] = [];
    for (let j = 0; j < cc; j++) line.push(cellSnap(s, r + i, c + j));
    rows.push(line);
  }
  return rows;
}
function canon(v: any, depth = 0): any {
  if (v == null || typeof v !== 'object' || depth > 6)
    return v === undefined ? null : v;
  if (Array.isArray(v)) return v.map((x) => canon(x, depth + 1));
  const out: Record<string, any> = {};
  for (const k of Object.keys(v).sort())
    if (v[k] !== undefined) out[k] = canon(v[k], depth + 1);
  return out;
}
function cfRules(j: any): any[] {
  const c = j.conditionalFormats;
  if (c == null) return [];
  if (Array.isArray(c)) return c;
  return Array.isArray(c.rules) ? c.rules : [];
}
function jsonSlice(s: any): any {
  const j = s.toJSON();
  const dt: Record<string, any> = {};
  const table = j.data?.dataTable ?? {};
  for (const rk of Object.keys(table).sort((a, b) => Number(a) - Number(b))) {
    const rowObj = table[rk];
    const cells: Record<string, any> = {};
    for (const ck of Object.keys(rowObj).sort((a, b) => Number(a) - Number(b)))
      cells[ck] = rowObj[ck];
    dt[rk] = cells;
  }
  const pick = (v: unknown): any => {
    try {
      return canon(JSON.parse(JSON.stringify(v ?? null)));
    } catch {
      return v === undefined ? undefined : 'unserializable';
    }
  };
  return {
    dt,
    spans: (j.spans ?? []).map((x: any) => [
      x.row,
      x.col,
      x.rowCount,
      x.colCount,
    ]),
    cf: cfRules(j).map((x: any) => canon(x)),
    dv: pick(j.validations ?? j.dataValidation ?? null),
    cellTypes: pick(j.cellTypes),
    tables: (j.tables ?? []).map((x: any) => ({
      name: x.name,
      range: x.range,
    })),
    comments: pick(j.comments),
    hyperLinks: pick(j.hyperLinks),
  };
}

function evSnap(a: any): any {
  const shape = (v: any): any =>
    v === undefined
      ? '<absent>'
      : v === null
        ? 'null'
        : typeof v === 'object'
          ? v.getRowCount !== undefined || v.row !== undefined
            ? 'rangeobj'
            : 'obj'
          : typeof v;
  const rngTuple = (v: any): any =>
    v &&
    typeof v === 'object' &&
    (v.row !== undefined || typeof v.getRect === 'function')
      ? (() => {
          try {
            const r = typeof v.getRect === 'function' ? v.getRect() : v;
            return [
              r.row ?? v.row,
              r.col ?? v.col,
              r.rowCount ?? r.height ?? v.rowCount,
              r.colCount ?? r.width ?? v.colCount,
            ];
          } catch {
            return 'unshapeable';
          }
        })()
      : v === undefined
        ? '<absent>'
        : typeof v === 'object'
          ? (() => {
              try {
                return JSON.parse(JSON.stringify(v));
              } catch {
                return 'obj';
              }
            })()
          : v;
  return {
    keys: Object.keys(a).sort(),
    cancel: a.cancel,
    cut: a.isCutting,
    action: (() => {
      try {
        const v = a.action;
        if (v && typeof v === 'object') {
          const j = JSON.parse(JSON.stringify(v));
          return typeof j === 'object' ? Object.keys(j).sort() : j;
        }
        return v;
      } catch {
        return 'unshapeable';
      }
    })(),
    ranges:
      a.ranges === undefined
        ? '<absent>'
        : Array.isArray(a.ranges)
          ? a.ranges.map((x: any) => rngTuple(x))
          : typeof a.ranges,
    fromRange: a.fromRange === undefined ? '<absent>' : rngTuple(a.fromRange),
    fromSheet:
      a.fromSheet === undefined
        ? '<absent>'
        : a.fromSheet && a.fromSheet.name
          ? a.fromSheet.name()
          : String(a.fromSheet),
    pasteOption:
      a.pasteOption === undefined
        ? '<absent>'
        : typeof a.pasteOption === 'object'
          ? (() => {
              try {
                return JSON.parse(JSON.stringify(a.pasteOption));
              } catch {
                return 'obj';
              }
            })()
          : a.pasteOption,
    shiftCells: a.shiftCells === undefined ? '<absent>' : a.shiftCells,
    rng: a.cellRange
      ? rngTuple(a.cellRange)
      : a.cellRange === undefined
        ? '<absent>'
        : 'null',
    sheet: a.sheet ? a.sheet.name() : shape(a.sheet),
    editRange: a.editRange
      ? typeof a.editRange.getRect === 'function'
        ? JSON.stringify(a.editRange.getRect())
        : a.editRange.row !== undefined
          ? [
              a.editRange.row,
              a.editRange.col,
              a.editRange.rowCount ?? a.editRange.height,
              a.editRange.colCount ?? a.editRange.width,
            ]
          : shape(a.editRange)
      : '<absent>',
    cd:
      a.copyData === undefined
        ? '<absent>'
        : { text: a.copyData.text, html: a.copyData.html },
    pd:
      a.pasteData === undefined
        ? '<absent>'
        : { text: a.pasteData.text, html: a.pasteData.html },
  };
}
export function bindEvents(s: any): void {
  (window as any).__t136ev = [];
  for (const name of [
    'ClipboardChanging',
    'ClipboardChanged',
    'ClipboardPasting',
    'ClipboardPasted',
  ]) {
    try {
      s.bind(S.Events[name], (e: any, a: any) => {
        (window as any).__t136ev.push({
          ev: name,
          ts: Date.now(),
          ...evSnap(a),
        });
      });
    } catch (e: any) {
      (window as any).__t136ev.push({
        bindErr: name + ':' + String(e && e.message),
      });
    }
  }
}

export const uiCases: Record<string, (sh: any) => any> = {
  'ui-copy-paste-basic': (sh) => {
    sh.setValue(0, 0, 1);
    sh.setValue(0, 1, 2);
    sh.setValue(1, 0, 'three');
    sh.setValue(1, 1, 4.5);
    sh.setFormula(0, 2, '=A1*10');
    const st = new S.Style();
    st.backColor = '#ff0000';
    st.fontWeight = 'bold';
    sh.setStyle(0, 1, st);
  },
  'ui-style-matrix': (sh) => {
    const mk = (fn: (x: any) => void) => {
      const st = new S.Style();
      fn(st);
      return st;
    };
    sh.setStyle(
      0,
      0,
      mk((x: any) => {
        x.fontWeight = 'bold';
        x.fontStyle = 'italic';
      }),
    );
    sh.setStyle(
      0,
      1,
      mk((x: any) => {
        x.foreColor = 'blue';
        x.textDecoration = 1;
      }),
    );
    sh.setStyle(
      0,
      2,
      mk((x: any) => {
        x.hAlign = 2;
        x.backColor = '#ffff00';
      }),
    );
    sh.setStyle(
      1,
      0,
      mk((x: any) => {
        x.wordWrap = true;
      }),
    );
    sh.setStyle(
      1,
      1,
      mk((x: any) => {
        x.vAlign = 1;
      }),
    );
    sh.setStyle(
      2,
      1,
      mk((x: any) => {
        x.hAlign = 1;
        x.formatter = '0.00%';
      }),
    );
    sh.setValue(0, 0, 'bi');
    sh.setValue(0, 1, 'ul');
    sh.setValue(0, 2, 'rt');
    sh.setValue(1, 0, 'wrap');
    sh.setValue(1, 1, 'mid');
    sh.addSpan(1, 2, 2, 2);
    sh.setValue(1, 2, 'merged');
    sh.setValue(2, 0, new Date(2020, 0, 2));
    sh.setValue(2, 1, 0.25);
    sh.setStyle(
      2,
      1,
      mk((x: any) => {
        x.formatter = '0.00%';
        x.hAlign = 1;
      }),
    );
  },
  'ui-comment-date-copy': (sh) => {
    sh.setValue(0, 0, new Date(2020, 0, 2));
    sh.setValue(0, 1, 1234.5);
    sh.setStyle(0, 1, mkfmt());
    if (sh.comments && sh.comments.add) sh.comments.add(0, 0, 'note text');
    else if (sh.setComment) sh.setComment(0, 0, 'note text', 'author');
    sh.setHyperlink(0, 1, { url: 'https://example.com/a', tooltip: 'tip' });
    function mkfmt() {
      const st = new S.Style();
      st.formatter = '#,##0.00';
      return st;
    }
  },
  'ui-hl-only': (sh) => {
    sh.setValue(0, 0, 'H');
    sh.setHyperlink(0, 0, { url: 'https://example.com/h1' });
  },
  'ui-comment-hl': (sh) => {
    sh.setValue(0, 0, 'C');
    sh.setValue(0, 1, 'H');
    if (sh.comments && sh.comments.add) sh.comments.add(0, 0, 'combo note');
    sh.setHyperlink(0, 1, { url: 'https://example.com/h2' });
  },
  'ui-cadd-sel': (sh) => {
    sh.setValue(0, 0, 'C');
    sh.setValue(0, 1, 'V');
    if (sh.comments && sh.comments.add) sh.comments.add(0, 0, 'add note');
  },
  'ui-cobj-hl': (sh) => {
    sh.setValue(0, 0, 'C');
    sh.setValue(0, 1, 'H');
    const cm = new S.Comments.Comment();
    if (cm.text) cm.text('obj note');
    else if (cm.setText) cm.setText('obj note');
    sh.getCell(0, 0).comment(cm);
    sh.setHyperlink(0, 1, { url: 'https://example.com/h4' });
  },
  'ui-comment-far': (sh) => {
    sh.setValue(0, 0, 'C');
    sh.setValue(0, 1, 'H');
    if (sh.comments && sh.comments.add) sh.comments.add(0, 0, 'far note');
    sh.setHyperlink(0, 1, { url: 'https://example.com/h5' });
  },
  'ui-comment-date': (sh) => {
    sh.setValue(0, 0, new Date(2020, 0, 2));
    sh.setValue(0, 1, 'V');
    if (sh.comments && sh.comments.add) sh.comments.add(0, 0, 'no hl');
  },
  'ui-datefmt-hl': (sh) => {
    sh.setValue(0, 0, new Date(2020, 0, 2));
    sh.setValue(0, 1, 1234.5);
    const st = new S.Style();
    st.formatter = '#,##0.00';
    sh.setStyle(0, 1, st);
    sh.setHyperlink(0, 1, { url: 'https://example.com/h3' });
  },
  'ui-comment-only': (sh) => {
    sh.setValue(0, 0, 'C');
    if (sh.comments && sh.comments.add) sh.comments.add(0, 0, 'solo note');
    else if (sh.setComment) sh.setComment(0, 0, 'solo note');
  },
  'ui-date-only': (sh) => {
    sh.setValue(0, 0, new Date(2020, 0, 2));
  },
  'ui-cut-paste-follow': (sh) => {
    sh.setValue(0, 0, 10);
    sh.setFormula(1, 0, '=A1+1');
    sh.setFormula(1, 1, '=$A$1*2');
    sh.setValue(4, 3, 'target-pre');
  },
  'ui-tile-single': (sh) => {
    sh.setValue(0, 0, 'S');
  },
  'ui-paste-over-selection': (sh) => {
    sh.setValue(0, 0, 'only');
    sh.setValue(3, 0, 'p0');
    sh.setValue(4, 0, 'p1');
    sh.setValue(5, 0, 'p2');
  },
  'ui-paste-over-span': (sh) => {
    sh.setValue(0, 0, 'a0');
    sh.setValue(0, 1, 'a1');
    sh.setValue(1, 0, 'a2');
    sh.setValue(1, 1, 'a3');
    sh.addSpan(2, 2, 2, 2);
    sh.setValue(2, 2, 'tgt');
  },
  'ui-hidden-source': (sh) => {
    sh.setValue(0, 0, 'r0');
    sh.setValue(1, 0, 'r1');
    sh.setValue(2, 0, 'r2');
    sh.setRowVisible(1, false);
  },
  'ui-header-full-row': (sh) => {
    sh.setValue(2, 0, 'row3');
    sh.setValue(2, 1, 5);
  },
  'ui-header-full-col': (sh) => {
    sh.setValue(0, 2, 'colC0');
    sh.setValue(1, 2, 7);
  },
  'ui-header-none': (sh) => {
    const wb = host();
    const o = typeof wb.options === 'function' ? wb.options() : wb.options;
    o.copyPasteHeaderOptions = S.CopyPasteHeaderOptions.noHeaders;
    sh.setValue(2, 0, 'row3');
    sh.setValue(2, 1, 5);
  },
  'ui-extend-false': (sh) => {
    sh.setValue(0, 0, 'E1');
    sh.setValue(0, 1, 'E2');
    sh.setValue(0, 3, 'T0');
    sh.setValue(0, 4, 'T1');
  },
  'ui-extend-true': (sh) => {
    const wb = host();
    const o = typeof wb.options === 'function' ? wb.options() : wb.options;
    o.allowExtendPasteRange = true;
    o.allowCopyPasteExcelStyle = true;
    sh.setValue(0, 0, 'E1');
    sh.setValue(1, 0, 'E2');
    sh.setValue(0, 2, 'T0');
    sh.setValue(1, 2, 'T1');
  },
  'ui-paste-past-edge': (sh) => {
    sh.setValue(0, 0, 'V1');
    sh.setValue(1, 0, 'V2');
    sh.setRowCount(10);
    return [8, 0, 4, 3];
  },
  'ui-cancel-changing': (sh) => {
    sh.setValue(0, 0, 'cancel-me');
    sh.bind(S.Events.ClipboardChanging, (e: any, a: any) => {
      a.cancel = true;
      (window as any).__t136ev.push({ ev: 'MARKER' });
    });
  },
  'ui-cancel-pasting': (sh) => {
    sh.setValue(0, 0, 'CP');
    sh.bind(S.Events.ClipboardPasting, (e: any, a: any) => {
      a.cancel = true;
      (window as any).__t136ev.push({ ev: 'MARKER' });
    });
  },
  'ui-cross-sheet-paste': (sh) => {
    sh.setValue(0, 0, 3);
    sh.setFormula(0, 1, '=A1*3');
    sh.name('First');
    try {
      const rule = new S.ConditionalFormatting.NormalConditionRule();
      rule.ruleType(S.ConditionalFormatting.RuleType.cellValueRule);
      rule.operator(S.ConditionalFormatting.ComparisonOperators.greaterThan);
      rule.formula('2');
      rule.ranges([new S.Range(0, 0, 1, 1)]);
      sh.conditionalFormats.addRule(rule);
    } catch (e: any) {
      (window as any).__t136cfErr = String(e && e.message);
    }
    sh.setDataValidator(0, 1, S.DataValidation.createListValidator('a,b,c'));
    const wb = host();
    wb.addSheet(1, new S.Worksheet('Second'));
  },
  'ui-cut-styled': (sh) => {
    sh.setValue(0, 0, 'src');
    const st = new S.Style();
    st.backColor = '#ff0000';
    st.fontWeight = 'bold';
    sh.setStyle(0, 0, st);
    sh.setFormula(1, 0, '=A1');
  },
  'ui-cut-span': (sh) => {
    sh.addSpan(0, 0, 2, 2);
    sh.setValue(0, 0, 'M');
  },
  'ui-excel-style-off': (_sh) => {
    const wb = host();
    const o = typeof wb.options === 'function' ? wb.options() : wb.options;
    o.allowCopyPasteExcelStyle = false;
  },
  'ui-rich-copy': (sh) => {
    (window as any).__t136Region = [0, 0, 4, 6];
    sh.setValue(0, 0, 1);
    const cm = new S.Comments.Comment();
    if (cm.text) cm.text('note');
    else if (cm.setText) cm.setText('note', 'author');
    sh.getCell(0, 0).comment(cm);
    sh.setValue(0, 1, 'hp');
    sh.setHyperlink(0, 1, { url: 'https://example.com/x', tooltip: 'tt' });
    sh.setCellType(0, 2, new S.CellTypes.CheckBox());
    sh.setValue(0, 2, true);
    sh.setValue(0, 3, 'a');
    sh.setDataValidator(0, 3, S.DataValidation.createListValidator('a,b,c'));
    sh.setValue(0, 4, 5);
    try {
      const rule = new S.ConditionalFormatting.NormalConditionRule();
      rule.ruleType(S.ConditionalFormatting.RuleType.cellValueRule);
      rule.operator(S.ConditionalFormatting.ComparisonOperators.greaterThan);
      rule.formula('2');
      rule.ranges([new S.Range(0, 4, 1, 1)]);
      sh.conditionalFormats.addRule(rule);
    } catch (e: any) {
      (window as any).__t136cfErr = String(e && e.message);
    }
    sh.setFormula(0, 5, '=A1+1');
  },
  'ui-api-copyto-table': (sh) => {
    (window as any).__t136Region = [2, 0, 4, 3];
    (window as any).__t136Data = [
      { a: 1, b: 2 },
      { a: 3, b: 4 },
      { a: 5, b: 6 },
    ];
    sh.tables.addFromDataSource('TData1', 2, 0, (window as any).__t136Data);
    sh.setValue(0, 0, 'X');
    sh.setValue(0, 1, 'Y');
  },
  'ui-paste-over-table': (sh) => {
    (window as any).__t136Region = [2, 0, 4, 3];
    (window as any).__t136Data = [
      { a: 1, b: 2 },
      { a: 3, b: 4 },
      { a: 5, b: 6 },
    ];
    sh.tables.addFromDataSource('TData1', 2, 0, (window as any).__t136Data);
    sh.setValue(0, 0, 'X');
    sh.setValue(0, 1, 'Y');
  },
  'ui-command-copy-paste': (sh) => {
    sh.setValue(0, 0, 'CM1');
    sh.setValue(0, 1, 'CM2');
  },
  'ui-excel-paste': (_sh) => {
    /* fixture written to clipboard by the runner */
  },
};

// Pure API probes (no clicks): fresh workbook per case, copyTo/moveTo/commands semantics.
const pureCases: Record<string, (wb: any, sh: any) => any> = {
  'copyTo-no-option': (wb, sh) => {
    sh.setValue(0, 0, 1);
    sh.setFormula(1, 0, '=A1+1');
    sh.copyTo(0, 0, 3, 3, 2, 2);
    return {
      after: grid(sh, 3, 3, 2, 2),
      src: [sh.getValue(0, 0), sh.getValue(3, 3)],
    };
  },
  'copyTo-all': (wb, sh) => {
    sh.setValue(0, 0, 1);
    sh.setValue(0, 1, 'x');
    sh.setFormula(1, 0, '=A1+1');
    sh.setFormula(1, 1, '=$A$1+1');
    const st = new S.Style();
    st.backColor = 'red';
    st.fontWeight = 'bold';
    sh.setStyle(0, 0, st);
    sh.addSpan(0, 1, 1, 2);
    sh.copyTo(0, 0, 3, 3, 2, 2, S.CopyToOptions.all);
    return { grid: grid(sh, 3, 3, 2, 2), json: jsonSlice(sh) };
  },
  'copyTo-value': (wb, sh) => {
    sh.setFormula(0, 0, '=$B$1*2');
    sh.setValue(0, 1, 5);
    sh.copyTo(0, 0, 2, 0, 1, 1, S.CopyToOptions.value);
    return {
      f: sh.getFormula(2, 0),
      v: sh.getValue(2, 0),
      t: sh.getText(2, 0),
    };
  },
  'copyTo-formula': (wb, sh) => {
    sh.setValue(0, 0, 10);
    sh.setFormula(0, 1, '=A1*2');
    sh.copyTo(0, 1, 2, 1, 1, 1, S.CopyToOptions.formula);
    return {
      f: sh.getFormula(2, 1),
      v: errFold(sh.getValue(2, 1)),
      t: sh.getText(2, 1),
    };
  },
  'copyTo-style': (wb, sh) => {
    const st = new S.Style();
    st.backColor = '#00ff00';
    st.border = {
      bottom: new S.LineBorder('#0000ff', S.LineStyle.thin),
      top: new S.LineBorder('#ff0000', S.LineStyle.dashed),
    };
    sh.setValue(0, 0, 'B');
    sh.setStyle(0, 0, st);
    sh.copyTo(0, 0, 2, 0, 1, 1, S.CopyToOptions.all);
    return { json: jsonSlice(sh), st: styleSnap(sh.getStyle(2, 0)) };
  },
  'copyTo-comment-hyperlink': (wb, sh) => {
    sh.setValue(0, 0, 'CH');
    if (sh.comments && sh.comments.add) sh.comments.add(0, 0, 'pure note');
    else if (sh.setComment) sh.setComment(0, 0, 'pure note', 'pa');
    sh.setHyperlink(0, 0, { url: 'https://example.com/h', tooltip: 't2' });
    sh.copyTo(0, 0, 2, 0, 1, 1, S.CopyToOptions.all);
    const j = jsonSlice(sh);
    return { cm: j.comments, hl: j.hyperLinks, cell: cellSnap(sh, 2, 0) };
  },
  'copyTo-cf-dv': (wb, sh) => {
    sh.setValue(0, 0, 5);
    sh.setValue(0, 1, 'a');
    try {
      const rule = new S.ConditionalFormatting.NormalConditionRule();
      rule.ruleType(S.ConditionalFormatting.RuleType.cellValueRule);
      rule.operator(S.ConditionalFormatting.ComparisonOperators.greaterThan);
      rule.formula('2');
      rule.ranges([new S.Range(0, 0, 1, 1)]);
      sh.conditionalFormats.addRule(rule);
    } catch (e: any) {
      (window as any).__t136cfErr = String(e && e.message);
    }
    sh.setDataValidator(0, 1, S.DataValidation.createListValidator('a,b,c'));
    sh.copyTo(0, 0, 2, 0, 1, 2, S.CopyToOptions.all);
    const j = jsonSlice(sh);
    return {
      cf: j.cf,
      dv: j.dv,
      cfErr: (window as any).__t136cfErr ?? null,
      v: [sh.getValue(2, 0), sh.getValue(2, 1)],
    };
  },
  'copyTo-celltype': (wb, sh) => {
    sh.setCellType(0, 0, new S.CellTypes.CheckBox());
    sh.setValue(0, 0, true);
    sh.copyTo(0, 0, 2, 0, 1, 1, S.CopyToOptions.all);
    return {
      grid: [{ src: cellSnap(sh, 0, 0), dst: cellSnap(sh, 2, 0) }],
      json: jsonSlice(sh),
    };
  },
  'copyTo-crosssheet': (wb, sh) => {
    sh.setValue(0, 0, 3);
    sh.setFormula(0, 1, '=A1*3');
    const dest = new S.Worksheet('Dest');
    wb.addSheet(1, dest);
    dest.setValue(0, 0, 7);
    dest.setFormula(0, 1, '=Sheet1!A1*2'); // cross-sheet reference (relative part)
    dest.copyTo(0, 0, 2, 0, 1, 2, S.CopyToOptions.all);
    return {
      f: [dest.getFormula(2, 0), dest.getFormula(2, 1)],
      v: [dest.getValue(2, 0), errFold(dest.getValue(2, 1))],
      f1: sh.getFormula(0, 1),
      v1: errFold(sh.getValue(0, 1)),
    };
  },
  'copyTo-ref-off': (wb, sh) => {
    sh.setValue(1, 0, 3);
    sh.setFormula(2, 0, '=A2*2');
    sh.copyTo(2, 0, 0, 0, 1, 1, S.CopyToOptions.all);
    return {
      f2: sh.getFormula(2, 0),
      v2: errFold(sh.getValue(2, 0)),
      t2: sh.getText(2, 0),
      f0: sh.getFormula(0, 0),
      v0: errFold(sh.getValue(0, 0)),
      t0: sh.getText(0, 0),
    };
  },
  'moveTo-no-option': (wb, sh) => {
    sh.setValue(0, 2, 'src');
    sh.setValue(1, 2, 'dst-preexisting');
    sh.moveTo(0, 2, 1, 2, 1, 1);
    return { moved: { src02: sh.getValue(0, 2), dst12: sh.getValue(1, 2) } };
  },
  'moveTo-all': (wb, sh) => {
    sh.setValue(0, 0, 5);
    sh.setValue(1, 0, 6);
    sh.setFormula(0, 1, '=A1+A2');
    sh.setFormula(1, 1, '=$A$1*2');
    sh.moveTo(0, 0, 3, 3, 2, 1, S.CopyToOptions.all);
    return {
      source: grid(sh, 0, 0, 2, 1),
      target: grid(sh, 3, 3, 2, 1),
      b1: { f: sh.getFormula(0, 1), v: errFold(sh.getValue(0, 1)) },
      b2: { f: sh.getFormula(1, 1), v: errFold(sh.getValue(1, 1)) },
    };
  },
  'moveTo-over-self': (wb, sh) => {
    sh.setValue(0, 0, 'src');
    sh.moveTo(0, 0, 1, 1, 1, 1, S.CopyToOptions.all);
    return { grid: grid(sh, 0, 0, 2, 2) };
  },
  'copyTo-hidden': (wb, sh) => {
    sh.setValue(0, 0, 'r0');
    sh.setValue(1, 0, 'r1');
    sh.setValue(2, 0, 'r2');
    sh.setRowVisible(1, false);
    sh.setColumnVisible(1, false);
    sh.setValue(0, 1, 'c1hidden');
    sh.setValue(1, 1, 'c1h2');
    sh.copyTo(0, 0, 4, 0, 3, 2, S.CopyToOptions.all);
    return {
      text: [4, 5, 6].map((r) => [0, 1].map((c) => sh.getText(r, c))),
      vis: [4, 5, 6].map((r) => sh.getRowVisible(r)),
    };
  },
  'copyTo-over-table': (wb, sh) => {
    sh.tables.addFromDataSource('TData1', 2, 0, [
      { a: 1, b: 2 },
      { a: 3, b: 4 },
      { a: 5, b: 6 },
    ]);
    sh.setValue(0, 0, 'X');
    sh.setValue(0, 1, 'Y');
    sh.copyTo(0, 0, 3, 0, 1, 2, S.CopyToOptions.all);
    return { json: jsonSlice(sh), grid: grid(sh, 2, 0, 4, 2) };
  },
  'copyTo-undo': (wb, sh) => {
    sh.setValue(0, 0, 'U1');
    sh.copyTo(0, 0, 2, 0, 1, 1, S.CopyToOptions.all);
    const um = typeof wb.undoManager === 'function' ? wb.undoManager() : null;
    const can =
      um && typeof um.canUndo === 'function' ? um.canUndo() : 'no-undoManager';
    if (um && can === true) um.undo();
    return { can, after: [sh.getValue(0, 0), sh.getValue(2, 0)] };
  },
  'commands-detached': (wb, sh) => {
    sh.setValue(0, 0, 'A');
    sh.setValue(0, 1, 'B');
    sh.setSelection(0, 0, 1, 2);
    const cm = wb.commandManager();
    const exec = ['copy', 'cut', 'paste', 'undo'].map((cmd) => {
      try {
        const r = cm.execute({ cmd });
        return r === undefined ? null : r;
      } catch (e: any) {
        return 'throw:' + String(e && e.message);
      }
    });
    return {
      exec,
      after: {
        a00: sh.getValue(0, 0),
        b01: sh.getValue(0, 1),
        a2: sh.getValue(2, 0),
        b2: sh.getValue(2, 1),
      },
      canPaste:
        typeof cm.canExecute === 'function'
          ? cm.canExecute('paste')
          : 'no-canExecute',
    };
  },
};

export function pure(name: string): any {
  delete (window as any).__t136cfErr;
  const wb = hostInit() && host();
  try {
    return pureCases[name](wb, wb.getActiveSheet());
  } catch (e: any) {
    return { batteryErr: String(e) };
  }
}

export async function setup(name: string): Promise<any> {
  delete (window as any).__t136Data;
  delete (window as any).__t136cfErr;
  const init = hostInit();
  const wb = host();
  const sh = wb.getActiveSheet();
  // Battery hardening (both sides): a fresh workbook settles its layout asynchronously; the first
  // hover/click must not race it or it lands outside the grid.
  for (
    let tries = 0;
    tries < 30 &&
    !(
      sh.getCellRect(2, 2) &&
      sh.getCellRect(2, 2).width > 0 &&
      sh.getCellRect(2, 2).height > 0
    );
    tries++
  )
    await new Promise((r) => setTimeout(r, 100));
  bindEvents(sh); // First gets the log BEFORE any case-bound handlers (mirrors how the trial was observed)
  if (uiCases[name]) (window as any).__t136Region = uiCases[name](sh) ?? null;
  for (let i = 1; i < wb.getSheetCount(); i++) bindEvents(wb.getSheet(i));
  const o = typeof wb.options === 'function' ? wb.options() : wb.options;
  return {
    init,
    opts: {
      cp: o.copyPasteHeaderOptions,
      ex: o.allowCopyPasteExcelStyle,
      ext: o.allowExtendPasteRange,
    },
    v00: sh.getValue(0, 0),
  };
}

async function readClip(): Promise<any> {
  try {
    const items = await navigator.clipboard.read();
    const types = items.flatMap((i: any) => [...i.types]).sort();
    const read = async (type: string): Promise<string> => {
      for (const i of items)
        if ([...i.types].includes(type))
          return await (await i.getType(type)).text();
      return '';
    };
    return {
      types,
      text: await read('text/plain'),
      html: await read('text/html'),
    };
  } catch (e: any) {
    return { clipErr: String(e && e.message) };
  }
}

export async function capture(_name: string): Promise<any> {
  const wb = host();
  const sh = wb.getActiveSheet();
  const res: any = {
    events: (window as any).__t136ev ?? null,
    clip: await readClip(),
  };
  res.sel = {
    sel: sh.getSelections(),
    active: [sh.getActiveRowIndex(), sh.getActiveColumnIndex()],
  };
  return res;
}

export async function capturePaste(_name: string): Promise<any> {
  const wb = host();
  const reg = (window as any).__t136Region ?? [0, 0, 7, 7];
  const sheetList: any[] = [];
  for (let i = 0; i < wb.getSheetCount(); i++) sheetList.push(wb.getSheet(i));
  const sheetNames = sheetList.map((s: any) => s.name());
  const res: any = {
    events: (window as any).__t136ev ?? null,
    sheetNames,
    activeSheet: wb.getActiveSheet().name(),
    cfErr: (window as any).__t136cfErr ?? null,
    data: (() => {
      try {
        return JSON.parse(JSON.stringify((window as any).__t136Data ?? null));
      } catch {
        return 'err';
      }
    })(),
  };
  for (const sh of sheetList) {
    const nm = sh.name();
    res['snap_' + nm] = {
      grid: grid(sh, reg[0], reg[1], reg[2], reg[3]),
      json: jsonSlice(sh),
      sel: {
        sel: sh.getSelections(),
        active: [sh.getActiveRowIndex(), sh.getActiveColumnIndex()],
      },
    };
  }
  return res;
}
