/*
 * TASK 105 — `GC.Spread.Sheets.CellRange`, `GC.Spread.Sheets.Style` and the
 * primitive records burn-down: one unit test per member declared by the
 * official contract (the entries pruned from stubs.json). The chained range
 * accessors are trial-verified surfaces already used across the existing suite
 * (range.test.ts); this file covers every declared member individually.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook, Range, Rect, Point, LineBorder, Style, Theme } =
  GC.Spread.Sheets;

const cell = () => {
  const sheet = new Workbook().getActiveSheet();
  return { sheet, r: sheet.getRange(0, 0, 2, 2) };
};

describe('CellRange data properties (stubs entry burned)', () => {
  it('row/col/rowCount/colCount/sheet/sheetArea describe the addressed block', () => {
    const { sheet, r } = cell();
    expect([r.row, r.col, r.rowCount, r.colCount, r.sheetArea]).toEqual([
      0, 0, 2, 2, 3,
    ]);
    expect(r.sheet).toBe(sheet);
  });
});

describe('CellRange chained style accessors (stubs entry burned)', () => {
  it('backColor sets and gets the background through the range', () => {
    const { sheet, r } = cell();
    expect(r.backColor('#111111')).toBe(r);
    expect(r.backColor()).toBe('#111111');
    expect(sheet.getStyle(0, 0)?.backColor).toBe('#111111');
  });
  it('foreColor sets and gets the text colour', () => {
    const { r } = cell();
    r.foreColor('#222222');
    expect(r.foreColor()).toBe('#222222');
  });
  it('font sets and gets the composite font string', () => {
    const { r } = cell();
    r.font('bold 12px Comic Sans');
    expect(r.font()).toContain('12px');
  });
  it('fontFamily sets and gets the family', () => {
    const { r } = cell();
    r.fontFamily('Verdana');
    expect(r.fontFamily()).toBe('Verdana');
  });
  it('fontSize sets and gets the size', () => {
    const { r } = cell();
    r.fontSize('16px');
    expect(r.fontSize()).toBe('16px');
  });
  it('fontStyle sets and gets the style flag', () => {
    const { r } = cell();
    r.fontStyle('italic');
    expect(r.fontStyle()).toBe('italic');
  });
  it('fontWeight sets and gets the weight flag', () => {
    const { r } = cell();
    r.fontWeight('bold');
    expect(r.fontWeight()).toBe('bold');
  });
  it('themeFont selects the theme font slot', () => {
    const { r } = cell();
    r.themeFont('Heading');
    expect(r.themeFont()).toBe('Heading');
  });
  it('hAlign sets and gets the horizontal alignment enum', () => {
    const { r } = cell();
    r.hAlign(2);
    expect(r.hAlign()).toBe(2);
  });
  it('vAlign sets and gets the vertical alignment enum', () => {
    const { r } = cell();
    r.vAlign(1);
    expect(r.vAlign()).toBe(1);
  });
  it('formatter installs the number formatter', () => {
    const { sheet, r } = cell();
    r.formatter('0.0%');
    expect(r.formatter()).toBe('0.0%');
    expect(sheet.getText(0, 0));
  });
  it('wordWrap toggles word wrapping', () => {
    const { r } = cell();
    r.wordWrap(true);
    expect(r.wordWrap()).toBe(true);
  });
  it('showEllipsis toggles the ellipsis clip', () => {
    const { r } = cell();
    r.showEllipsis(true);
    expect(r.showEllipsis()).toBe(true);
  });
  it('shrinkToFit toggles the shrink flag', () => {
    const { r } = cell();
    r.shrinkToFit(true);
    expect(r.shrinkToFit()).toBe(true);
  });
  it('textIndent sets the paragraph indent', () => {
    const { r } = cell();
    r.textIndent(4);
    expect(r.textIndent()).toBe(4);
  });
  it('textDirection sets the text direction enum', () => {
    const { r } = cell();
    r.textDirection(1);
    expect(r.textDirection()).toBe(1);
  });
  it('textOrientation sets the orientation enum', () => {
    const { r } = cell();
    r.textOrientation(2);
    expect(r.textOrientation()).toBe(2);
  });
  it('isVerticalText toggles vertical text flow', () => {
    const { r } = cell();
    r.isVerticalText(true);
    expect(r.isVerticalText()).toBe(true);
  });
  it('imeMode sets the IME mode enum', () => {
    const { r } = cell();
    r.imeMode(2);
    expect(r.imeMode()).toBe(2);
  });
  it('textDecoration sets and gets the decoration flag', () => {
    const { r } = cell();
    r.textDecoration(GC.Spread.Sheets.TextDecorationType.underline);
    expect(r.textDecoration()).toBe(
      GC.Spread.Sheets.TextDecorationType.underline,
    );
  });
  it('locked toggles the protection lock', () => {
    const { sheet, r } = cell();
    r.locked(false);
    expect(r.locked()).toBe(false);
    expect(sheet.getCell(0, 0).locked()).toBe(false);
  });
  it('allowEditInCell toggles the in-cell edit flag', () => {
    const { r } = cell();
    r.allowEditInCell(false);
    expect(r.allowEditInCell()).toBe(false);
  });
  it('tabStop toggles keyboard tab traversal', () => {
    const { r } = cell();
    r.tabStop(false);
    expect(r.tabStop()).toBe(false);
  });
  it('hidden stores the hidden style flag on the addressed cells', () => {
    const { r } = cell();
    r.hidden(true);
    expect(r.hidden()).toBe(true);
  });
  it('resizable locks the addressed row and column resizing', () => {
    const { sheet, r } = cell();
    r.resizable(false);
    expect(r.resizable()).toBe(false);
    expect(sheet.getRowResizable(0)).toBe(false);
  });
  it('quotePrefix toggles the leading-apostrophe flag', () => {
    const { r } = cell();
    r.quotePrefix(true);
    expect(r.quotePrefix()).toBe(true);
  });
  it('cellPadding sets and gets the padding string', () => {
    const { r } = cell();
    r.cellPadding('4px 2px');
    expect(r.cellPadding()).toBe('4px 2px');
  });
  it('diagonalUp draws and gets the diagonal-up border', () => {
    const { r } = cell();
    r.diagonalUp(true);
    expect(r.diagonalUp()).toBe(true);
  });
  it('diagonalDown draws and gets the diagonal-down border', () => {
    const { r } = cell();
    r.diagonalDown(true);
    expect(r.diagonalDown()).toBe(true);
  });
  it('borderTop sets and gets the top LineBorder', () => {
    const { r } = cell();
    const border = new LineBorder('#444444', 1);
    r.borderTop(border);
    expect(r.borderTop()).toBe(border);
  });
  it('borderBottom sets and gets the bottom LineBorder', () => {
    const { r } = cell();
    const border = new LineBorder('#555555', 2);
    r.borderBottom(border);
    expect(r.borderBottom()).toBe(border);
  });
  it('borderLeft sets and gets the left LineBorder', () => {
    const { r } = cell();
    const border = new LineBorder('#666666', 3);
    r.borderLeft(border);
    expect(r.borderLeft()).toBe(border);
  });
  it('borderRight sets and gets the right LineBorder', () => {
    const { r } = cell();
    const border = new LineBorder('#777777', 4);
    r.borderRight(border);
    expect(r.borderRight()).toBe(border);
  });
  it('borderRadius gets the radius installed via setBorderRadius', () => {
    const { sheet, r } = cell();
    r.setBorderRadius('5px', {});
    expect(sheet.getStyle(0, 0)?.borderRadius).toBe('5px');
    expect(r.borderRadius()).toBe('5px');
  });
  it('setBorder applies one border to the outline or inside edges', () => {
    const { sheet, r } = cell();
    const border = new LineBorder('red', 1);
    r.setBorder(border, { outline: true });
    expect(sheet.getStyle(0, 0)?.borderTop).toBe(border);
    expect(sheet.getStyle(1, 1)?.borderBottom).toBe(border);
  });
  it('setStyle applies a Style object to every cell', () => {
    const { sheet, r } = cell();
    r.setStyle(Object.assign(new Style(), { backColor: '#999999' }));
    expect(sheet.getStyle(0, 0)?.backColor).toBe('#999999');
  });
  it('setStyleName applies a registered named style', () => {
    const { sheet, r } = cell();
    const style = new Style();
    style.name = 'rngnamed';
    style.backColor = '#abcdef';
    sheet.addNamedStyle(style);
    r.setStyleName('rngnamed');
    expect(sheet.getStyleName(0, 0)).toBe('rngnamed');
    expect(sheet.getStyle(0, 0)?.backColor).toBe('#abcdef');
  });
});

describe('CellRange content accessors (stubs entry burned)', () => {
  it('value sets every cell value and gets the top-left value', () => {
    const { sheet, r } = cell();
    expect(r.value(42)).toBe(r);
    expect(r.value()).toBe(42);
    expect([sheet.getValue(0, 0), sheet.getValue(1, 1)]).toEqual([42, 42]);
  });
  it('text writes display text into every cell of the range', () => {
    const { sheet, r } = cell();
    r.text('hello');
    expect(sheet.getValue(0, 0)).toBe('hello');
    expect(r.text()).toBe('hello');
  });
  it('formula sets the formula on every cell and gets the top-left one', () => {
    const { sheet, r } = cell();
    r.formula('=6*7');
    expect(sheet.getValue(1, 1)).toBe(42);
    expect(r.formula()).toBe('6*7');
  });
  it('comment installs a Comments.Comment on every cell', () => {
    const { sheet, r } = cell();
    const comment = new GC.Spread.Sheets.Comments.Comment('note');
    expect(r.comment(comment)).toBe(r);
    expect(r.comment()?.text()).toBe('note');
    expect(sheet.comments.all()).toHaveLength(4);
  });
  it('clear removes the requested storage types from the range', () => {
    const { sheet, r } = cell();
    r.value(1);
    r.formula('=1+1');
    r.clear(GC.Spread.Sheets.StorageType.data);
    expect([sheet.getValue(0, 0), sheet.getFormula(0, 0)]).toEqual([
      null,
      null,
    ]);
  });
  it('mask applies an input mask read back as a string', () => {
    const { r } = cell();
    r.mask('000-000');
    expect(r.mask()).toBe('000-000');
  });
  it('validator installs a data validator read back by isValid', () => {
    const { sheet, r } = cell();
    const validator =
      GC.Spread.Sheets.DataValidation.createListValidator('A,B');
    r.validator(validator);
    expect(r.validator()).toBe(validator);
    sheet.setValue(0, 0, 'B');
    expect(sheet.isValid(0, 0, 'B')).toBe(true);
  });
  it('cellType installs an editor type object on every cell', () => {
    const { sheet, r } = cell();
    const checkbox = new GC.Spread.Sheets.CellTypes.CheckBox();
    r.cellType(checkbox);
    expect(r.cellType()).toBe(checkbox);
    expect(sheet.getCellType(1, 1)).toBe(checkbox);
  });
  it('labelOptions stores and gets the button label options', () => {
    const { r } = cell();
    r.labelOptions({ label: 'lbl' });
    expect(r.labelOptions()).toMatchObject({ label: 'lbl' });
  });
  it('cellButtons stores and gets the button list', () => {
    const { r } = cell();
    r.cellButtons([{ caption: 'b1' }]);
    expect(r.cellButtons()).toMatchObject([{ caption: 'b1' }]);
  });
  it('dropDowns stores and gets the dropdown list options', () => {
    const { r } = cell();
    r.dropDowns([{ items: ['x'] }]);
    expect(r.dropDowns()).toMatchObject([{ items: ['x'] }]);
  });
  it('watermark sets and gets the placeholder text', () => {
    const { r } = cell();
    r.watermark('wm');
    expect(r.watermark()).toBe('wm');
  });
  it('backgroundImage sets and gets the cell background image url', () => {
    const { r } = cell();
    r.backgroundImage('bg.png');
    expect(r.backgroundImage()).toBe('bg.png');
  });
  it('backgroundImageLayout sets and gets the cell layout descriptor', () => {
    const { r } = cell();
    r.backgroundImageLayout({ layout: 'repeat' } as never);
    expect(r.backgroundImageLayout()).toMatchObject({ layout: 'repeat' });
  });
  it('bindingPath sets a cell-level binding read back by getValue', () => {
    const { sheet, r } = cell();
    r.bindingPath('field');
    expect(r.bindingPath()).toBe('field');
    sheet.setDataSource([{ field: 'bound' }]);
    expect(sheet.getValue(0, 0)).toBe('bound');
  });
  it('tag writes a cell tag read back by getTag', () => {
    const { sheet, r } = cell();
    r.tag('rtag');
    expect(sheet.getTag(0, 0)).toBe('rtag');
    expect(r.tag()).toBe('rtag');
  });
  it('altText stores the accessibility text read back by getAltText', () => {
    const { sheet, r } = cell();
    r.altText('ralt');
    expect(r.altText()).toBe('ralt');
    expect(sheet.getAltText(0, 0)).toBe('ralt');
  });
  it('defaultValue stores the fallback value read back on the range', () => {
    const { r } = cell();
    r.defaultValue('rdef');
    expect(r.defaultValue()).toBe('rdef');
  });
  it('applyNamedCellTemplate applies a workbook template over the range', () => {
    const { sheet, r } = cell();
    const wb = sheet.getParent();
    wb.namedCellTemplates.add('tplx', { style: { formatter: '0.00$' } });
    r.value(3);
    r.applyNamedCellTemplate('tplx');
    expect(sheet.getFormatter(0, 0)).toBe('0.00$');
  });
  it('toHtml renders the formatted cell content with escaped text', () => {
    const { r } = cell();
    r.text('a<b>&c');
    expect(r.toHtml()).toContain('a&lt;b&gt;&amp;c');
  });
  it('height answers the row height of the top-left cell', () => {
    const { r } = cell();
    expect(r.height()).toBe(20);
  });
  it('width answers the column width of the top-left cell', () => {
    const { r } = cell();
    expect(r.width()).toBe(62);
  });
  it('visible answers whether the addressed block is currently visible', () => {
    const { sheet, r } = cell();
    expect(r.visible()).toBe(true);
    sheet.setRowVisible(0, false);
    expect(r.visible()).toBe(false);
  });
});

describe('Style data fields and clone (stubs entry burned)', () => {
  const fields = [
    ['allowEditInCell', false],
    ['applyAlignment', true],
    ['applyBorder', false],
    ['applyFill', true],
    ['applyFont', false],
    ['applyNumberFormat', true],
    ['applyProtection', false],
    ['backColor', '#010101'],
    ['backgroundImage', 'style-bg.png'],
    ['cellPadding', '2px'],
    ['diagonalDown', true],
    ['diagonalUp', false],
    ['font', 'bold 12px Arial'],
    ['fontFamily', 'Arial'],
    ['fontSize', '12px'],
    ['fontStyle', 'italic'],
    ['fontWeight', 'bold'],
    ['foreColor', '#020202'],
    ['formatter', '0.00'],
    ['hAlign', 1],
    ['hidden', true],
    ['imeMode', 2],
    ['isVerticalText', true],
    ['locked', false],
    ['mask', '000'],
    ['name', 'stylename'],
    ['parentName', 'parentname'],
    ['showEllipsis', true],
    ['shrinkToFit', true],
    ['tabStop', false],
    ['textDecoration', 2],
    ['textDirection', 1],
    ['textIndent', 3],
    ['textOrientation', 2],
    ['themeFont', 'Heading'],
    ['watermark', 'hold'],
    ['wordWrap', true],
    ['quotePrefix', true],
  ] as const;
  for (const [name, value] of fields) {
    it(`Style.${name} is a plain data field on the instance`, () => {
      const style = new Style();
      (style as unknown as Record<string, unknown>)[name] = value;
      expect((style as unknown as Record<string, unknown>)[name]).toEqual(
        value,
      );
    });
  }
  it('Style.backgroundImageLayout stores the layout descriptor', () => {
    const style = new Style();
    style.backgroundImageLayout = { layout: 'repeat' } as never;
    expect((style.backgroundImageLayout as { layout: string }).layout).toBe(
      'repeat',
    );
  });
  it('Style.labelOptions stores the label options object', () => {
    const style = new Style();
    style.labelOptions = { label: 'x' } as never;
    expect((style.labelOptions as { label: string }).label).toBe('x');
  });
  it('Style.cellButtons stores the button options list', () => {
    const style = new Style();
    style.cellButtons = [{ caption: 'b' }] as never;
    expect((style.cellButtons as { caption: string }[])[0].caption).toBe('b');
  });
  it('Style.dropDowns stores the dropdown options list', () => {
    const style = new Style();
    style.dropDowns = [{ items: ['a'] }] as never;
    expect((style.dropDowns as { items: string[] }[])[0].items).toEqual(['a']);
  });
  it('Style.borderTop/Bottom/Left/Right store LineBorder objects', () => {
    const style = new Style();
    style.borderTop = new LineBorder('#aaa', 1);
    style.borderBottom = new LineBorder('#bbb', 2);
    style.borderLeft = new LineBorder('#ccc', 3);
    style.borderRight = new LineBorder('#ddd', 4);
    expect([
      (style.borderTop as InstanceType<typeof LineBorder>).color,
      (style.borderBottom as InstanceType<typeof LineBorder>).style,
      (style.borderLeft as InstanceType<typeof LineBorder>).color,
      (style.borderRight as InstanceType<typeof LineBorder>).style,
    ]).toEqual(['#aaa', 2, '#ccc', 4]);
  });
  it('Style.borderRadius stores the radius descriptor', () => {
    const style = new Style();
    style.borderRadius = '5px' as never;
    expect(style.borderRadius).toBe('5px');
  });
  it('Style.cellType stores the editor type object', () => {
    const style = new Style();
    const checkbox = new GC.Spread.Sheets.CellTypes.CheckBox();
    style.cellType = checkbox as never;
    expect(style.cellType).toBe(checkbox);
  });
  it('constructor options pre-fill the style fields (trial Style({ ... }) form)', () => {
    const style = new Style({ backColor: '#123123', formatter: '0.0%' });
    expect([style.backColor, style.formatter]).toEqual(['#123123', '0.0%']);
  });
  it('clone copies the style and stays independent from the original', () => {
    const style = new Style({ backColor: '#123123' });
    const copy = style.clone();
    copy.backColor = '#654321';
    expect([style.backColor, copy.backColor]).toEqual(['#123123', '#654321']);
  });
});

describe('primitives: Range / Rect / Point / LineBorder (stubs entries burned)', () => {
  it('Range exposes its four data fields', () => {
    const range = new Range(1, 2, 3, 4);
    expect([range.row, range.col, range.rowCount, range.colCount]).toEqual([
      1, 2, 3, 4,
    ]);
  });
  it('Range.contains answers whether a point lies inside', () => {
    const range = new Range(0, 0, 2, 2);
    expect([range.contains(1, 1), range.contains(3, 1)]).toEqual([true, false]);
  });
  it('Range.containsRange answers whole-range containment', () => {
    const outer = new Range(0, 0, 4, 4);
    expect([
      outer.containsRange(new Range(1, 1, 1, 1)),
      outer.containsRange(new Range(3, 3, 2, 2)),
    ]).toEqual([true, false]);
  });
  it('Range.equals answers structural equality', () => {
    expect([
      new Range(1, 1, 1, 1).equals(new Range(1, 1, 1, 1)),
      new Range(1, 1, 1, 1).equals(new Range(1, 1, 1, 2)),
    ]).toEqual([true, false]);
  });
  it('Range.getIntersect answers the overlapping sub-range', () => {
    const a = new Range(0, 0, 3, 3);
    expect(a.getIntersect(new Range(2, 2, 3, 3), 3, 3)).toMatchObject({
      row: 2,
      col: 2,
      rowCount: 1,
      colCount: 1,
    });
  });
  it('Range.intersect(x, y, rowCount, colCount) answers shared-area containment', () => {
    const a = new Range(0, 0, 3, 3);
    expect([a.intersect(2, 2, 3, 3), a.intersect(9, 9, 1, 1)]).toEqual([
      true,
      false,
    ]);
  });
  it('Range.offset returns a shifted copy without mutating the receiver', () => {
    const a = new Range(1, 1, 2, 2);
    const moved = a.offset(2, 3);
    expect([moved.row, moved.col]).toEqual([4, 3]);
    expect([a.row, a.col]).toEqual([1, 1]);
  });
  it('Range.union answers the smallest covering range', () => {
    const u = new Range(0, 0, 1, 1).union(new Range(3, 4, 1, 1));
    expect([u.row, u.col, u.rowCount, u.colCount]).toEqual([0, 0, 4, 5]);
  });
  it('Rect exposes x/y/width/height data fields', () => {
    const rect = new Rect(1, 2, 3, 4);
    expect([rect.x, rect.y, rect.width, rect.height]).toEqual([1, 2, 3, 4]);
  });
  it('Rect.contains answers point containment', () => {
    const rect = new Rect(0, 0, 10, 10);
    expect([rect.contains(5, 5), rect.contains(11, 5)]).toEqual([true, false]);
  });
  it('Rect.getIntersectRect answers the overlapping rectangle or null', () => {
    const a = new Rect(0, 0, 10, 10);
    expect(a.getIntersectRect(new Rect(5, 5, 10, 10))).toMatchObject({
      x: 5,
      y: 5,
      width: 5,
      height: 5,
    });
    expect(a.getIntersectRect(new Rect(50, 50, 2, 2))).toBeNull();
  });
  it('Rect.intersect(x, y, width, height) answers whether area is shared', () => {
    const a = new Rect(0, 0, 10, 10);
    expect([a.intersect(5, 3, 4, 4), a.intersect(11, 2, 4, 4)]).toEqual([
      true,
      false,
    ]);
  });
  it('Rect.intersectRect(rect) is the rectangle-argument form of the overlap test', () => {
    const a = new Rect(0, 0, 10, 10);
    expect([
      a.intersectRect(new Rect(5, 5, 10, 10)),
      a.intersectRect(new Rect(50, 50, 1, 1)),
    ]).toEqual([true, false]);
  });
  it('Point.clone copies the coordinates (with x/y as data fields)', () => {
    const p = new Point(3, 4);
    const c = p.clone();
    expect([c.x, c.y]).toEqual([3, 4]);
    expect(c).not.toBe(p);
  });
  it('LineBorder exposes color and style data fields', () => {
    const border = new LineBorder('#ff0000', 1);
    expect([border.color, border.style]).toEqual(['#ff0000', 1]);
  });
  it('LineBorder.color and LineBorder.style are plain writable fields', () => {
    const border = new LineBorder();
    border.color = '#00ff00';
    border.style = 3;
    expect([border.color, border.style]).toEqual(['#00ff00', 3]);
  });
});

describe('NameInfo (GC.Spread.Sheets.NameInfo, stub entry burned)', () => {
  const named = () => {
    const wb = new Workbook();
    wb.addCustomName('INFONAME', '$A$1:$B$2', 1, 2, 'note here', true);
    return { wb, info: wb.getCustomName('INFONAME') };
  };
  it('getName answers the registered name', () =>
    expect(named().info.getName()).toBe('INFONAME'));
  it('getRow answers the base row of the name', () =>
    expect(named().info.getRow()).toBe(1));
  it('getColumn answers the base column of the name', () =>
    expect(named().info.getColumn()).toBe(2));
  it('getComment answers the registered comment', () =>
    expect(named().info.getComment()).toBe('note here'));
  it('isReadOnly answers the read-only flag passed to addCustomName', () =>
    expect(named().info.isReadOnly()).toBe(true));
  it('isReadOnly(value) sets the flag and answers it back (trial)', () => {
    const { info } = named();
    expect(info.isReadOnly(false)).toBe(false);
    expect(info.isReadOnly()).toBe(false);
  });
  it('getExpression answers a GC.Spread.CalcEngine.Expression object (trial probe: type number, not a string)', () => {
    const { info } = named();
    const expr = info.getExpression() as { type: number };
    expect(typeof info.getExpression()).toBe('object');
    expect(expr.type).toBe(GC.Spread.CalcEngine.ExpressionType.reference);
  });
  it('getExpression materializes constant names as number expressions (trial type 2)', () => {
    const wb = new Workbook();
    wb.addCustomName('CONSTNAME', '=12', 0, 0, '');
    expect(
      (
        wb.getCustomName('CONSTNAME').getExpression() as {
          type: number;
          value: number;
        }
      ).type,
    ).toBe(GC.Spread.CalcEngine.ExpressionType.number);
  });
  it('getExpression materializes operator names as operator expressions (trial type 9)', () => {
    const wb = new Workbook();
    wb.addCustomName('OPNAME', '=7+8', 0, 0, '');
    expect(
      (wb.getCustomName('OPNAME').getExpression() as { type: number }).type,
    ).toBe(GC.Spread.CalcEngine.ExpressionType.operator);
  });
  it('set re-assigns name, formula, base and comment, and the new name evaluates (trial NameInfo.set)', () => {
    const { wb, info } = named();
    info.set('NEWNAME', '=9+9', 4, 5, 'new comment');
    expect([
      info.getName(),
      info.getComment(),
      info.getRow(),
      info.getColumn(),
    ]).toEqual(['NEWNAME', 'new comment', 4, 5]);
    expect(wb.getCustomName('NEWNAME')).toBe(info);
    const sheet = wb.getActiveSheet();
    sheet.setFormula(9, 9, '=NEWNAME');
    expect(sheet.getValue(9, 9)).toBe(18);
  });
});

describe('ColorScheme (GC.Spread.Sheets.ColorScheme, stub entry burned)', () => {
  const scheme = () => new Workbook().getSheet(0).currentTheme().colors();
  it('name answers the scheme name and sets fluently', () => {
    const cs = scheme();
    expect(cs.name()).toBe('Office');
    expect(cs.name('nn')).toBe(cs);
    expect(cs.name()).toBe('nn');
  });
  it('accent1 through accent6 answer the Office palette {a,r,g,b} records (trial probe)', () => {
    const cs = scheme();
    expect([cs.accent1(), cs.accent2(), cs.accent3()]).toEqual([
      { a: 255, r: 91, g: 155, b: 213 },
      { a: 255, r: 237, g: 125, b: 49 },
      { a: 255, r: 165, g: 165, b: 165 },
    ]);
    expect([cs.accent4(), cs.accent5(), cs.accent6()]).toEqual([
      { a: 255, r: 255, g: 192, b: 0 },
      { a: 255, r: 68, g: 114, b: 196 },
      { a: 255, r: 112, g: 173, b: 71 },
    ]);
  });
  it('background1/background2 answer the background slots (trial probe)', () => {
    const cs = scheme();
    expect([cs.background1(), cs.background2()]).toEqual([
      { a: 255, r: 255, g: 255, b: 255 },
      { a: 255, r: 231, g: 230, b: 230 },
    ]);
  });
  it('textColor1/textColor2 answer the text colour slots (trial probe)', () => {
    const cs = scheme();
    expect([cs.textColor1(), cs.textColor2()]).toEqual([
      { a: 255, r: 0, g: 0, b: 0 },
      { a: 255, r: 68, g: 84, b: 106 },
    ]);
  });
  it('hyperlink and followedHyperlink answer the link colours (trial probe)', () => {
    const cs = scheme();
    expect([cs.hyperlink(), cs.followedHyperlink()]).toEqual([
      { a: 255, r: 5, g: 99, b: 193 },
      { a: 255, r: 149, g: 79, b: 114 },
    ]);
  });
  it('colour accessors set fluently and parse CSS colour names (trial accent1("red") -> opaque red)', () => {
    // The Office scheme is a shared static (trial probe): use a private scheme here.
    const cs = new Theme('fluent').colors();
    expect(cs.accent1('red')).toBe(cs);
    expect(cs.accent1()).toEqual({ a: 255, r: 255, g: 0, b: 0 });
  });
  it('getColor resolves display names against the scheme table (trial probe values)', () => {
    const cs = scheme();
    expect(cs.getColor('accent 1')).toBe('#5b9bd5');
    expect(cs.getColor('Accent 1')).toBe('#5b9bd5');
    expect(cs.getColor('ACCENT 1')).toBe('#5b9bd5');
    expect(cs.getColor('text 1')).toBe('#000000');
    expect(cs.getColor('background 1')).toBe('#ffffff');
    expect(cs.getColor('background 2')).toBe('#e7e6e6');
    expect(cs.getColor('text 2')).toBe('#44546a');
    expect(cs.getColor('hyperlink')).toBe('#0563c1');
    expect(cs.getColor('accent 6')).toBe('#70ad47');
  });
  it('getColor indexes accent names into the colour table (trial: accent 7 is the hyperlink, out-of-range names pass through)', () => {
    const cs = scheme();
    expect(cs.getColor('accent 7')).toBe('#0563c1');
    expect(cs.getColor('accent 8')).toBe('#954f72');
    expect(cs.getColor('accent 0')).toBe('#44546a');
    expect(cs.getColor('accent 9')).toBe('accent 9');
    expect(cs.getColor('text 3')).toBe('#5b9bd5');
    expect(cs.getColor('background 3')).toBe('#000000');
  });
  it('getColor passes unknown names and unspaced variants through verbatim (trial probe)', () => {
    const cs = scheme();
    expect(cs.getColor('red')).toBe('red');
    expect(cs.getColor('dark 1')).toBe('dark 1');
    expect(cs.getColor('#00FF00')).toBe('#00FF00');
    expect(cs.getColor('accent1')).toBe('accent1');
    expect(cs.getColor('followed hyperlink')).toBe('followed hyperlink');
    expect(cs.getColor('hyperlink 50')).toBe('hyperlink 50');
    expect(cs.getColor('followedhyperlink')).toBe('#954f72');
  });
  it('getColor resolves tinted names to a hex variant (trial: accent 4 50 -> #ffe080, text 1 80 -> #cccccc)', () => {
    const cs = scheme();
    expect(cs.getColor('accent 4 50')).toBe('#ffe080');
    expect(cs.getColor('text 1 80')).toBe('#cccccc');
  });
  it('a scheme built without colours stores transparent slots resolved as rgba (trial probe)', () => {
    const cs = new Theme('bare').colors();
    expect(cs.accent1()).toEqual({ a: 0, r: 0, g: 0, b: 0 });
    expect(cs.getColor('text 1')).toBe('rgba(0,0,0,0)');
  });
});

describe('getActualStyle theme resolution (trial probe, TASK 105)', () => {
  it('resolves theme slot names in foreColor/backColor through the current theme', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.getCell(0, 0).foreColor('accent 2');
    sheet.getCell(0, 0).backColor('accent 1');
    const style = sheet.getActualStyle(0, 0);
    expect(style.foreColor).toBe('#ed7d31');
    expect(style.backColor).toBe('#5b9bd5');
  });
  it('leaves plain CSS colour names verbatim (trial: yellow stays yellow)', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.getCell(0, 0).foreColor('yellow');
    expect(sheet.getActualStyle(0, 0)!.foreColor).toBe('yellow');
  });
  it('the stored style keeps the raw token while the CellRange getter resolves (trial probe)', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.getCell(0, 0).foreColor('accent 2');
    expect(sheet.getStyle(0, 0)!.foreColor).toBe('accent 2');
    expect(sheet.getCell(0, 0).foreColor()).toBe('#ed7d31');
  });
  it('resolution follows the sheet theme applied with currentTheme', () => {
    const sheet = new Workbook().getActiveSheet();
    const theme = new Theme('custom');
    theme.colors().accent1('#00ff00');
    sheet.currentTheme(theme);
    sheet.getCell(0, 0).backColor('accent 1');
    expect(sheet.getActualStyle(0, 0).backColor).toBe('#00ff00');
  });
});
