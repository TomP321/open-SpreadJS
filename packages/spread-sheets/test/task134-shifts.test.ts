/**
 * TASK 134 family 2/3 — the effect of row/column structure changes on rules, validations,
 * names and tables, plus the named-style and sheet-default entry points.
 *
 * Every expectation is the value the official 19.2.5 trial answers for the same public call,
 * measured by the paired dev battery `apps/designer-compare/src/t134-batt2.ts` /
 * `t134-batt3.ts` (`?side=official` vs `?side=ours`, JSON-diffed); the battery key is cited.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const S = GC.Spread.Sheets;
type StyleT = InstanceType<typeof S.Style>;
const CF = S.ConditionalFormatting;
const area = S.SheetArea.viewport;

const style = (props: Partial<StyleT>) => Object.assign(new S.Style(), props);
const range = (row: number, col: number, rowCount = 1, colCount = 1) =>
  new S.Range(row, col, rowCount, colCount);

/** The battery's seeded sheet: one rule, one validator, one table, one name, all anchored. */
function seeded() {
  const wb = new S.Workbook();
  const sh = wb.getActiveSheet();
  sh.setRowCount(40);
  sh.setColumnCount(20);
  sh.conditionalFormats.addCellValueRule(
    CF.ComparisonOperators.greaterThan,
    5,
    '',
    style({ backColor: '#0f0' }),
    [range(11, 0, 3, 3)],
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
  const view = () => {
    const json = sh.toJSON();
    return {
      cf: (
        json.conditionalFormats as {
          rules: {
            ranges: {
              row: number;
              col: number;
              rowCount: number;
              colCount: number;
            }[];
          }[];
        }
      ).rules[0].ranges.map((r) => [r.row, r.col, r.rowCount, r.colCount]),
      validations: ((json.validations as { ranges: string }[]) || []).map(
        (v) => v.ranges,
      ),
      tables: (
        (json.tables as {
          row: number;
          col: number;
          rowCount: number;
          colCount: number;
        }[]) || []
      ).map((t) => [t.row, t.col, t.rowCount, t.colCount]),
      names: ((json.names as { formula: string }[]) || []).map(
        (n) => n.formula,
      ),
    };
  };
  return { sh, view };
}

describe('TASK 134 custom names follow the sheet structure', () => {
  it('qualifies the stored formula with the owning sheet (batt2 `base.st.names`, batt4 `name.namesJSON`)', () => {
    const { sh, view } = seeded();
    expect(view().names).toEqual(['Sheet1!$A$16']);
    sh.addCustomName('plain', '=5', 0, 0);
    expect(sh.getCustomName('plain').getName()).toBe('plain');
  });

  it('shifts the name reference on addRows/deleteRows/addColumns (batt2 `addRow0`/`deleteRow0`/`addCol0`)', () => {
    const { sh, view } = seeded();
    sh.addRows(0, 1);
    expect(view().names).toEqual(['Sheet1!$A$17']);
    sh.deleteRows(0, 1);
    expect(view().names).toEqual(['Sheet1!$A$16']);
    sh.addColumns(0, 1);
    expect(view().names).toEqual(['Sheet1!$B$16']);
  });

  it('turns a name into #REF! when its column is deleted (batt2 `deleteCol`)', () => {
    const { sh, view } = seeded();
    sh.deleteColumns(0, 1);
    expect(view().names).toEqual(['Sheet1!#REF!']);
  });

  it('leaves the name untouched when the axis shrinks (batt2 `setRowCountShrink`/`setColCountShrink`)', () => {
    const { sh, view } = seeded();
    sh.setRowCount(6);
    sh.setColumnCount(3);
    expect(view().names).toEqual(['Sheet1!$A$16']);
  });

  it('round-trips the qualified name through JSON', () => {
    const { sh } = seeded();
    const json = sh.toJSON();
    const target = new S.Workbook().getActiveSheet();
    target.fromJSON(json);
    expect(target.toJSON().names).toEqual([
      {
        name: 'MyName1',
        formula: 'Sheet1!$A$16',
        row: 0,
        col: 0,
        isReadOnly: false,
      },
    ]);
    expect(target.getCustomName('MyName1').getRow()).toBe(0);
  });
});

describe('TASK 134 validations follow the sheet structure', () => {
  it('moves validation ranges with the rows/columns (batt2 `addRow0`/`deleteRow0`/`addCol0`/`deleteCol`)', () => {
    const first = seeded();
    first.sh.addRows(0, 1);
    expect(first.view().validations).toEqual(['A14:B15']);
    first.sh.deleteRows(0, 1);
    expect(first.view().validations).toEqual(['A13:B14']);
    first.sh.addColumns(0, 1);
    expect(first.view().validations).toEqual(['B13:C14']);
    first.sh.deleteColumns(0, 1);
    expect(first.view().validations).toEqual(['A13:B14']); // the add/delete pair restores the width
    const second = seeded();
    second.sh.deleteColumns(0, 1);
    expect(second.view().validations).toEqual(['A13:A14']); // batt2 `deleteCol.st.validations`
  });

  it('keeps the validation range when the axis shrinks (batt2 `setRowCountShrink`/`setColCountShrink`)', () => {
    const { sh, view } = seeded();
    sh.setRowCount(6);
    sh.setColumnCount(3);
    expect(view().validations).toEqual(['A13:B14']);
  });
});

describe('TASK 134 conditional-format rules follow the sheet structure', () => {
  it('moves, truncates and clips rule ranges like the trial (batt2, probes `delCol1`/`delOverlapStart`)', () => {
    const { sh, view } = seeded();
    sh.addRows(0, 1);
    expect(view().cf).toEqual([[12, 0, 3, 3]]);
    sh.deleteRows(0, 1);
    expect(view().cf).toEqual([[11, 0, 3, 3]]);
    sh.deleteColumns(0, 1);
    expect(view().cf).toEqual([[11, 0, 3, 2]]);
    sh.deleteRows(14, 1);
    expect(view().cf).toEqual([[11, 0, 3, 2]]); // probe `delBeyondEnd`: a cut past the end does nothing
  });

  it('keeps a rule range that overhangs a shrunk sheet (batt2 `setRowCountShrink.st.cf`, probe `shrink13`)', () => {
    const { sh, view } = seeded();
    sh.setRowCount(6);
    expect(view().cf).toEqual([[11, 0, 3, 3]]);
    sh.setColumnCount(2);
    expect(view().cf).toEqual([[11, 0, 3, 3]]);
  });

  it('keeps a table at its recorded size when the sheet shrinks (batt2 `setColCountShrink.st.tables`)', () => {
    const { sh, view } = seeded();
    sh.setColumnCount(3);
    expect(view().tables).toEqual([[0, 15, 4, 3]]);
    sh.setRowCount(6);
    expect(view().tables).toEqual([[0, 15, 4, 3]]);
  });

  it('still truncates a table when columns are deleted (probe `delCol0` tables)', () => {
    const { sh, view } = seeded();
    sh.deleteColumns(16, 2);
    expect(view().tables).toEqual([[0, 15, 4, 1]]);
  });
});

describe('TASK 134 named styles and sheet defaults', () => {
  it('accepts a named-style NAME in `setStyle` (batt3 `namedApply.viaString`)', () => {
    const wb = new S.Workbook();
    const sh = wb.getActiveSheet();
    const named = style({ foreColor: '#123456' });
    named.name = 'NS2';
    sh.addNamedStyle(named);
    sh.setStyle(5, 1, 'NS2' as unknown as StyleT);
    const stored = sh.getStyle(5, 1, area) as StyleT;
    expect(stored.name).toBe('NS2');
    expect(stored.foreColor).toBe('#123456');
    // An unknown name is ignored, like a non-Style value (batt3 `setStyle_plain`).
    sh.setStyle(6, 1, 'NOPE' as unknown as StyleT);
    expect(sh.getStyle(6, 1, area)).toBeNull(); // probe `nopeStyle`: unknown names are ignored
  });

  it('writes borders per side and ignores the trial-unused inner/outer options (batt3 `borderInnerOuter`)', () => {
    const wb = new S.Workbook();
    const sh = wb.getActiveSheet();
    sh.getRange(12, 0, 3, 3).setBorder(
      new S.LineBorder('#000000', S.LineStyle.medium),
      { inner: true } as { all?: boolean },
    );
    expect(sh.getStyle(12, 0, area)).toBeFalsy();
    expect(sh.getStyle(13, 1, area)).toBeFalsy();
    sh.getRange(14, 0, 2, 2).setBorder(
      new S.LineBorder('#00ff00', S.LineStyle.dotted),
      { top: true, bottom: true, left: true, right: true },
    );
    const corner = sh.getStyle(14, 0, area) as StyleT;
    expect(
      JSON.stringify({
        borderLeft: corner.borderLeft,
        borderTop: corner.borderTop,
      }),
    ).toBe(
      '{"borderLeft":{"color":"#00ff00","style":4},"borderTop":{"color":"#00ff00","style":4}}',
    );
  });

  it('accepts non-dimension writes on `sheet.defaults` (batt3 `defaults`)', () => {
    const wb = new S.Workbook();
    const sh = wb.getActiveSheet();
    expect((sh.defaults as Record<string, unknown>).font).toBeUndefined();
    expect(() => {
      (sh.defaults as Record<string, unknown>).font = '18px Arial';
    }).not.toThrow();
    expect((sh.getActualStyle(6, 0, area) as StyleT).font).toBe(
      '14.6667px Calibri',
    );
    expect(() => {
      (sh.defaults as unknown as { rowHeight: number }).rowHeight = -1;
    }).toThrow('Invalid default dimension');
  });
});
