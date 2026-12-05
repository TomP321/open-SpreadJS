/* TASK 134 battery 1 — ranges and values. Every expectation below is the value the
 * official 19.2.5 trial answered when the SAME script ran on `?side=official` and
 * `?side=ours` of apps/designer-compare (dev-only battery `apps/designer-compare/src/
 * t134-batt1.ts`; probe keys quoted per test). */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const S = GC.Spread.Sheets;
const CO = S.CopyToOptions;
const ST = S.StorageType;
const sty = (props: object) => Object.assign(new S.Style(), props);

function sheet(rows = 200, cols = 20) {
  const wb = new S.Workbook();
  const sh = wb.getActiveSheet();
  sh.setRowCount(rows);
  sh.setColumnCount(cols);
  return { wb, sh };
}

describe('TASK 134 getArray/setArray bounds', () => {
  it('clamps to the sheet column count (battery B.ga_oob_cols)', () => {
    const { wb, sh } = sheet(60, 10);
    expect(sh.getArray(0, 9, 2, 4).map((a: unknown[]) => a.length)).toEqual([
      1, 1,
    ]);
    wb.destroy();
  });
  it('clamps to the sheet row count (battery B.ga_oob_rows)', () => {
    const { wb, sh } = sheet(60, 10);
    expect(sh.getArray(59, 0, 4, 2).length).toBe(1);
    wb.destroy();
  });
  it('a negative start answers an empty array (battery B.ga_neg, B.ga_neg_col, B.ga_overall)', () => {
    const { wb, sh } = sheet(60, 10);
    expect(sh.getArray(-1, -1, 2, 2)).toEqual([]);
    expect(sh.getArray(0, -1, 2, 2)).toEqual([]);
    expect(sh.getArray(-5, -5, 100, 100).length).toBe(0);
    wb.destroy();
  });
  it('setArray drops entries that fall outside the sheet (battery B.sa_oob_rows, B.sa_oob_cols)', () => {
    const { wb, sh } = sheet(60, 10);
    sh.setArray(59, 0, [[90], [91], [92]]);
    expect([sh.getValue(59, 0), sh.getValue(60, 0), sh.getRowCount()]).toEqual([
      90,
      null,
      60,
    ]);
    sh.setArray(6, 9, [[50, 51]]);
    expect([
      sh.getValue(6, 9),
      sh.getValue(6, 10),
      sh.getColumnCount(),
    ]).toEqual([50, null, 10]);
    wb.destroy();
  });
  it('setArray with a negative start changes nothing (battery B.sa_neg)', () => {
    const { wb, sh } = sheet(60, 10);
    sh.setValue(0, 0, 'B0');
    sh.setArray(-1, -1, [[77]]);
    expect(sh.getValue(0, 0)).toBe('B0');
    wb.destroy();
  });
});

describe('TASK 134 out-of-sheet cell accessors', () => {
  it('readers answer null/empty, writers are dropped, nothing throws (battery B.getval_oob, B.setval_oob, getText_oob)', () => {
    const { wb, sh } = sheet(50, 8);
    expect(sh.getValue(60, 0)).toBeNull();
    expect(sh.getValue(-1, 0)).toBeNull();
    expect(sh.getText(50, 0)).toBe('');
    expect(sh.getText(-1, 0)).toBe('');
    expect(sh.getFormula(50, 0)).toBeNull();
    expect(sh.getFormatter(50, 0)).toBeNull();
    expect(sh.getStyle(50, 0)).toBeNull();
    expect(sh.getSpan(50, 0)).toBeNull();
    expect(() => sh.setValue(60, 0, 'X')).not.toThrow();
    expect(() => sh.setValue(-1, 0, 'Z')).not.toThrow();
    expect(() => sh.setValue(0, 10, 'Y')).not.toThrow();
    expect(sh.getValue(0, 10)).toBeNull();
    expect(() => sh.setFormula(50, 0, '=1+1')).not.toThrow();
    expect(() => sh.setFormula(-1, 0, '=1+1')).not.toThrow();
    expect(sh.getFormula(50, 0)).toBeNull();
    expect(() => sh.setText(50, 0, 'x')).not.toThrow();
    wb.destroy();
  });
  it('a bound column formatter still resolves for rows without data (battery t132-b8 kept)', () => {
    const { wb, sh } = sheet();
    sh.autoGenerateColumns = false;
    sh.bindColumns([{ name: 'id', formatter: '@' }]);
    sh.setDataSource([{ id: 1 }, { id: 2 }, { id: 3 }]);
    expect([0, 1, 5].map((r) => sh.getFormatter(r, 0))).toEqual([
      '@',
      '@',
      '@',
    ]);
    wb.destroy();
  });
});

describe('TASK 134 copyTo/moveTo argument validation (trial messages)', () => {
  it('rejects indexes outside [-1, count-1] with the trial wording (B.copyto_torow/-frompast/-colpast, copyTo_bothbad)', () => {
    const { wb, sh } = sheet(60, 10);
    expect(() => sh.copyTo(0, 0, 60, 0, 2, 2, CO.value)).toThrow(
      'Invalid to row index: 60 (must be between -1 and 59).',
    );
    expect(() => sh.copyTo(60, 0, 0, 5, 2, 2, CO.value)).toThrow(
      'Invalid from row index: 60 (must be between -1 and 59).',
    );
    expect(() => sh.copyTo(0, 0, 0, 10, 2, 2, CO.value)).toThrow(
      'Invalid to column index: 10 (must be between -1 and 9).',
    );
    expect(() => sh.copyTo(0, 10, 0, 0, 2, 2, CO.value)).toThrow(
      'Invalid from column index: 10 (must be between -1 and 9).',
    );
    expect(() => sh.copyTo(60, 10, 60, 10, 2, 2, CO.value)).toThrow(
      'Invalid from row index: 60 (must be between -1 and 59).',
    );
    wb.destroy();
  });
  it('rejects counts that do not fit from the farther start (B.copyto_topast, to_rowfit6, to_colfit, to_rc0/-rcneg)', () => {
    const { wb, sh } = sheet(60, 10);
    expect(() => sh.copyTo(0, 0, 59, 0, 2, 2, CO.value)).toThrow(
      'Invalid row count: 2 (must be between 1 and 1).',
    );
    wb.addSheet(1);
    const sh2 = wb.getSheet(1);
    sh2.setRowCount(10);
    sh2.setColumnCount(8);
    // the remaining probes the trial measured on its 10x8 sheet (to_rc0, to_rcneg, to_cc0,
    // to_rowfit6, to_fromfit6, to_colfit)
    expect(() => sh2.copyTo(2, 0, 2, 4, 0, 2, CO.value)).toThrow(
      'Invalid row count: 0 (must be between 1 and 8).',
    );
    expect(() => sh2.copyTo(2, 0, 2, 4, -1, 2, CO.value)).toThrow(
      'Invalid row count: -1 (must be between 1 and 8).',
    );
    expect(() => sh2.copyTo(2, 0, 2, 4, 2, 0, CO.value)).toThrow(
      'Invalid column count: 0 (must be between 1 and 4).',
    );
    expect(() => sh2.copyTo(2, 0, 7, 0, 5, 2, CO.value)).toThrow(
      'Invalid row count: 5 (must be between 1 and 3).',
    );
    expect(() => sh2.copyTo(7, 0, 2, 0, 5, 2, CO.value)).toThrow(
      'Invalid row count: 5 (must be between 1 and 3).',
    );
    expect(() => sh2.copyTo(0, 2, 0, 7, 2, 2, CO.value)).toThrow(
      'Invalid column count: 2 (must be between 1 and 1).',
    );
    wb.destroy();
  });
  it('fromRow -1 means the whole column run (probe to_fromneg1)', () => {
    const { wb, sh } = sheet(10, 8);
    expect(() => sh.copyTo(-1, 0, 2, 2, 2, 2, CO.value)).toThrow(
      'Invalid row count: 10 (must be between 1 and 8).',
    );
    wb.destroy();
  });
  it('toRow -1 copies from row 0 (probe toNeg1)', () => {
    const { wb, sh } = sheet(20, 6);
    sh.setValue(0, 0, 'P');
    sh.setValue(5, 0, 'Q');
    sh.copyTo(0, 0, -1, 1, 2, 1, CO.value);
    expect([sh.getValue(0, 1), sh.getValue(5, 1)]).toEqual(['P', null]);
    wb.destroy();
  });
});

describe('TASK 134 copyTo/moveTo content flags', () => {
  it('the style flag materializes a Style on every target cell and maps the source style (A.copy_style, styleMap)', () => {
    const { wb, sh } = sheet(100, 12);
    sh.setValue(0, 0, 'S');
    sh.setStyle(1, 2, sty({ backColor: '#ff0000' }));
    sh.copyTo(0, 0, 20, 5, 2, 3, CO.style);
    const corner = sh.getStyle(20, 5)!;
    expect(corner).not.toBeNull();
    expect(corner).toBeInstanceOf(S.Style);
    expect(corner.backColor).toBeUndefined();
    expect(sh.getStyle(21, 7)?.backColor).toBe('#ff0000');
    wb.destroy();
  });
  it('the span flag copies spans that OVERLAP the source rectangle (A.copy_span)', () => {
    const { wb, sh } = sheet(100, 12);
    sh.addSpan(1, 0, 2, 2); // reaches row 2, outside the 2x3 source rect
    sh.copyTo(0, 0, 45, 5, 2, 3, CO.span);
    const span = sh.getSpan(46, 5);
    expect(span && [span.row, span.col, span.rowCount, span.colCount]).toEqual([
      46, 5, 2, 2,
    ]);
    wb.destroy();
  });
  it('the conditionalFormat flag shifts intersecting rules; move without the flag leaves them (cfCopy, cfNoCopy, cfMoveAll)', () => {
    const { wb, sh } = sheet(100, 12);
    const rule = sh.conditionalFormats.addCellValueRule(
      S.ConditionalFormatting.ComparisonOperators.greaterThan,
      '5',
      '',
      sty({ backColor: '#0f0' }),
      [new S.Range(40, 0, 2, 2)],
    );
    sh.copyTo(40, 0, 45, 5, 2, 2, CO.conditionalFormat);
    expect(sh.conditionalFormats.count()).toBe(2);
    const ranges = () =>
      Array.from(
        { length: sh.conditionalFormats.count() },
        (_, i) =>
          (
            sh.conditionalFormats.getRule(i).ranges()[0] as {
              row: number;
              col: number;
            }
          ).row,
      );
    expect(ranges()).toEqual([40, 45]);
    sh.conditionalFormats.removeRule(sh.conditionalFormats.getRule(1));
    sh.moveTo(40, 0, 42, 2, 2, 2, CO.value | CO.formula | CO.style | CO.span);
    expect(sh.conditionalFormats.count()).toBe(1);
    expect(sh.conditionalFormats.getRule(0).ranges()[0]).toMatchObject({
      row: 40,
    });
    sh.moveTo(40, 0, 42, 2, 2, 2, CO.all);
    expect(sh.conditionalFormats.count()).toBe(1);
    const moved = sh.conditionalFormats.getRule(0).ranges()[0] as {
      row: number;
      col: number;
      rowCount: number;
      colCount: number;
    };
    expect([moved.row, moved.col, moved.rowCount, moved.colCount]).toEqual([
      42, 2, 2, 2,
    ]);
    void rule;
    wb.destroy();
  });
  it('moveTo with the hyperlink flag MOVES the hyperlink (A.move_hyperlink, moveHl); copy keeps the source (copyHl)', () => {
    const { wb, sh } = sheet(100, 12);
    sh.setHyperlink(30, 0, { url: 'u1', tooltip: 't1' });
    sh.setValue(30, 0, 'H');
    sh.moveTo(30, 0, 31, 1, 1, 1, CO.hyperlink);
    expect(sh.getHyperlink(30, 0)).toBeNull();
    expect((sh.getHyperlink(31, 1) as { url?: string } | null)?.url).toBe('u1');
    expect([sh.getValue(30, 0), sh.getValue(31, 1)]).toEqual(['H', null]); // the value flag was not set
    sh.setHyperlink(33, 0, { url: 'u2', tooltip: 't2' });
    sh.copyTo(33, 0, 34, 0, 1, 1, CO.hyperlink);
    expect((sh.getHyperlink(33, 0) as { url?: string } | null)?.url).toBe('u2');
    expect((sh.getHyperlink(34, 0) as { url?: string } | null)?.url).toBe('u2');
    wb.destroy();
  });
  it('the value flag on a bound sheet writes through the binding (C.copy_value, boundCopy)', () => {
    const { wb, sh } = sheet();
    sh.autoGenerateColumns = false;
    sh.bindColumns([{ name: 'id' }, { name: 'nm' }]);
    sh.setDataSource([
      { id: 1, nm: 'a' },
      { id: 2, nm: 'b' },
    ]);
    sh.copyTo(0, 0, 1, 0, 1, 1, CO.value);
    expect(sh.getValue(1, 0)).toBe(1);
    expect(sh.getDataItem(1)).toMatchObject({ id: 1 });
    wb.destroy();
  });
});

describe('TASK 134 clear and setText semantics', () => {
  it('worksheet.clear without a storage mask clears NOTHING (A.clear_default4, A.clear_area_only, probes c_3arg/c_4arg/c_5arg/c_6arg_type0)', () => {
    const { wb, sh } = sheet(60, 8);
    sh.setValue(10, 0, 'D1');
    sh.setStyle(10, 1, sty({ backColor: '#0000aa' }));
    sh.getCell(10, 2).tag('dt');
    sh.clear(10, 0, 1, 3);
    expect([
      sh.getValue(10, 0),
      sh.getStyle(10, 1)?.backColor,
      sh.getCell(10, 2).tag(),
    ]).toEqual(['D1', '#0000aa', 'dt']);
    sh.clear(10, 0, 1, 3, S.SheetArea.viewport);
    expect([sh.getValue(10, 0), sh.getStyle(10, 1)?.backColor]).toEqual([
      'D1',
      '#0000aa',
    ]);
    wb.destroy();
  });
  it('clearing tag/altText leaves the cell answering null (A.clear_tag, A.clear_altText)', () => {
    const { wb, sh } = sheet(60, 8);
    sh.setValue(10, 0, 'C');
    sh.getCell(10, 1).tag('ct');
    sh.getCell(10, 2).altText('altC');
    sh.clear(10, 0, 1, 3, S.SheetArea.viewport, ST.tag);
    expect(sh.getCell(10, 1).tag()).toBeNull();
    // the trial answers null for the untouched cells of the cleared range too (OFF `A.clear_tag` entry 0)
    expect(sh.getCell(10, 0).tag()).toBeNull();
    sh.clear(10, 0, 1, 3, S.SheetArea.viewport, ST.altText);
    expect(sh.getCell(10, 2).altText()).toBeNull();
    wb.destroy();
  });
  it('clearing a comment answers null (probe clearCm)', () => {
    const { wb, sh } = sheet();
    sh.getCell(1, 1).comment(new S.Comments.Comment('cc'));
    sh.clear(0, 0, 3, 3, S.SheetArea.viewport, ST.comment);
    expect(sh.getCell(1, 1).comment()).toBeNull();
    wb.destroy();
  });
  it('setText on a General cell parses ONLY numbers (setText_num/-date/-bool); a date pattern parses dates (setText_fmtdate)', () => {
    const { wb, sh } = sheet(50, 8);
    sh.setText(0, 0, '123');
    expect(sh.getValue(0, 0)).toBe(123);
    sh.setText(0, 1, '4/5/2024');
    expect(typeof sh.getValue(0, 1)).toBe('string');
    expect(sh.getValue(0, 1)).toBe('4/5/2024');
    sh.getCell(0, 2).formatter('m"/"d"/"yyyy');
    sh.setText(0, 2, '4/5/2024');
    expect(sh.getValue(0, 2)).toBeInstanceOf(Date);
    sh.setText(0, 3, 'true');
    expect(typeof sh.getValue(0, 3)).toBe('string');
    wb.destroy();
  });
  it('setValue does not coerce formula strings (A.setval_eq_early)', () => {
    const { wb, sh } = sheet();
    sh.setValue(3, 8, '=1+1');
    expect([sh.getValue(3, 8), sh.getText(3, 8), sh.getFormula(3, 8)]).toEqual([
      '=1+1',
      '=1+1',
      null,
    ]);
    wb.destroy();
  });
});

describe('TASK 134 style entry strictness and span clamping', () => {
  it('worksheet.setStyle ignores a value that is not a Style instance (A.setStyle_plain)', () => {
    const { wb, sh } = sheet();
    sh.setStyle(18, 8, { backColor: '#111111' } as never);
    expect(sh.getStyle(18, 8)).toBeNull();
    sh.setStyle(18, 8, sty({ backColor: '#111111' }));
    expect(sh.getStyle(18, 8)?.backColor).toBe('#111111');
    wb.destroy();
  });
  it('addSpan clamps the stored span to the sheet size (span_oob2, B.addspan_past)', () => {
    const { wb, sh } = sheet(10, 8);
    sh.addSpan(9, 6, 3, 4);
    const span = sh.getSpan(9, 6);
    expect(span && [span.row, span.col, span.rowCount, span.colCount]).toEqual([
      9, 6, 1, 2,
    ]);
    wb.destroy();
  });
});
