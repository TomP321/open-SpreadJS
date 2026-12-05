// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 135 — the command REGISTRY SURFACE must match the official runtime, measured
 * through the public API (`Designer.getCommand(name)`) by the both-sides battery in
 * `apps/designer-compare` (`?side=official` / `?side=ours`, localStorage key
 * `t135-official-<tab>`): the `type` string, whether `execute` exists, and whether
 * `getState` exists per command. Battery keys used below: `<cmd>.type`,
 * `<cmd>.hasExec`, `<cmd>.hasGetState`.
 */
import { GC } from '@mescius/spread-sheets';
import { afterEach, describe, expect, it } from 'vitest';
import { Designer } from '../lib/main.ts';
import {
  createCommandMap,
  OFFICIAL_GETSTATE_COMMANDS,
} from '../lib/commands/index.ts';
import { stubCanvas2d } from './canvas-stub.js';

function mountDesigner(): any {
  stubCanvas2d();
  (globalThis as any).ResizeObserver ??= class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  };
  const host = document.createElement('div');
  document.body.appendChild(host);
  return new Designer(host) as any;
}

describe('TASK 135 command registry shape (official battery)', () => {
  let d: any;
  afterEach(() => {
    d?.destroy?.();
    d = undefined;
  });

  it('carries the official `type` strings on the commands that have one', () => {
    const map = createCommandMap() as any;
    expect(map.formatPainter.type).toBe('dbclickCheckbox');
    expect(map.mergeCenter.type).toBe('RibbonList');
    expect(map.focusCell.type).toBe('RibbonList');
    expect(map.templateDesignMode.type).toBe('RibbonList');
    expect(map.insertPivotTableFromDataTable.type).toBe('RibbonSplitListItem');
    expect(map.marginSelector.type).toBe('SolidSpreadTemplate');
    expect(map.paperKindSelector.type).toBe('SolidSpreadTemplate');
    expect(map.pageLayoutGridLineSeparator.type).toBe('RibbonSeparator');
    expect(map.insertPageBreak.type).toBe('button');
    expect(map.removePageBreak.type).toBe('button');
    expect(map.resetAllPageBreaks.type).toBe('button');
    expect(map.autoGenerateLabel.type).toBe('checkbox');
    expect(map.ThemeSetting.type).toBe('ThemeSetting');
    expect(map.ThemeColors.type).toBe('ThemeColors');
    expect(map.ThemeFonts.type).toBe('ThemeFonts');
    expect(map.ribbonNumberFormat.type).toBe('comboBox');
    expect(map.fitPageScale.type).toBe('spinner');
    // Official registers these ribbon parents WITHOUT a type (the config node's
    // `type: 'dropdown'` drives the rendering instead).
    for (const name of [
      'pasteAll',
      'border',
      'conditionFormat',
      'highlightCellsRules',
      'dataBar',
      'gradientFill',
      'solidFill',
      'colorScalesList',
      'colorScalesList2',
      'iconSetList',
      'directional',
      'shapes',
      'indicators',
      'ratings',
      'clearRules',
      'formatTable2',
      'cellStyles',
      'namedCellTemplates',
      'cellEditors',
      'cellType',
      'cellDropdowns',
      'cellsInsert',
      'cellsDelete',
      'cellsFormat',
      'editingAutoSum',
      'editingFillDown',
      'clear',
      'editingSortFilter',
      'editingFind',
      'insertTable',
      'sparklineGallery',
      'margins',
      'formulaAutoSum',
      'dataValidation',
      'viewportFreezePanes',
      'group',
      'ungroup',
      'whatIfAnalysis',
      'calculationOptionsPanel',
    ]) {
      expect(map[name], name).toBeDefined();
      expect(map[name].type, name).toBeUndefined();
    }
  });

  it('does not register the phantom preset/shape commands the official never had', () => {
    const map = createCommandMap() as any;
    for (const name of [
      'marginNormal',
      'marginWide',
      'marginNarrow',
      'paperLetter',
      'paperLegal',
      'paperA4',
      'paperA3',
      'insertShapeRectangle',
      'insertShapeEllipse',
      'insertFormControlButton',
    ]) {
      expect(map[name], name).toBeUndefined();
    }
    // …the official registers the report-sheet Data Validation twin instead.
    expect(map.dataValidationInReportSheet).toBeTruthy();
    expect(map.dataValidationInReportSheet.visibleContext).toBe(
      'reportSheetIsDesignModel',
    );
  });

  it('exposes `execute` only where the official command does', () => {
    d = mountDesigner();
    for (const name of [
      'ribbonNumberFormat',
      'margins',
      'marginSelector',
      'paperKindSelector',
      'orientation',
      'paperSize',
      'printArea',
      'breaks',
      'conditionFormat',
      'cellsInsert',
      'editingFind',
      'sparklineGallery',
      'focusCellColor',
      'pageLayoutGridLineSeparator',
      'scaleToFitWidthText',
      'pageLayoutGridlinesText',
      'group',
      'ungroup',
      'viewportFreezePanes',
    ]) {
      expect(d.getCommand(name).execute, name).toBeUndefined();
    }
    for (const name of [
      'fontWeight',
      'openPasteSpecialDialog',
      'dataValidation',
      'insertPageBreak',
      'insertShape',
      'formulaAutoSum',
    ]) {
      expect(d.getCommand(name).execute, name).toBeTypeOf('function');
    }
  });

  it('exposes `getState` only where the official command does, and it answers the same state', () => {
    d = mountDesigner();
    for (const name of [
      'undoList',
      'redoList',
      'fontWeight',
      'formatPainter',
      'fontFamily',
      'fontSize',
      'backColor',
      'ribbonNumberFormat',
      'mergeCenter',
      'formatGeneral',
      'insertShape',
      'logicalFormula',
      'moreFunctions',
      'showFormulas',
      'calculationOptionAutomatic',
      'templateDesignMode',
      'focusCell',
      'focusCellColorPicker',
      'selectionPaneButton',
      'orientationPortrait',
      'worksheetBackgroundRepeat',
      'fitPageScale',
      'printLineVisible',
    ]) {
      expect(OFFICIAL_GETSTATE_COMMANDS.has(name), name).toBe(true);
      expect(d.getCommand(name).getState, name).toBeTypeOf('function');
    }
    for (const name of [
      'pasteAll',
      'cut',
      'copy',
      'border',
      'dataValidation',
      'insertFunction',
      'margins',
      'marginSelector',
      'zoom',
      'goalSeek',
      'dataValidationInReportSheet',
      'undo',
      'redo',
      'customMargins',
    ]) {
      expect(d.getCommand(name).getState, name).toBeUndefined();
    }
    // No recursion: the attached getState mirrors getCommandState (the battery compares
    // exactly value/enabled/checked/visible of this result).
    const s = d.getCommand('fontWeight').getState(d);
    expect(s.enabled).toBe(d.getCommandState('fontWeight').enabled);
    expect(typeof s.checked).toBe('boolean');
  });

  it('ribbon dispatch keeps working for commands the official registers without `execute`', () => {
    d = mountDesigner();
    const sheet = d.getWorkbook().getActiveSheet();
    // The number-format combo selects through `executeCommand` even though the public
    // command carries no `execute`.
    expect(
      d.executeCommand('ribbonNumberFormat', 'ribbonNumberFormat', '0.00'),
    ).toBe(true);
    // The margins menu dispatches the preset through the template row command.
    expect(d.executeCommand('marginSelector', 'marginSelector', 'Wide')).toBe(
      true,
    );
    expect(sheet.printInfo().margin().left).toBe(100);
    expect(d.executeCommand('marginSelector', 'marginSelector', 'Narrow')).toBe(
      true,
    );
    expect(sheet.printInfo().margin().left).toBe(25);
  });

  it('moreBorder opens the Format Cells dialog (battery key moreBorder.postOverlays)', () => {
    d = mountDesigner();
    expect(d.dialog).toBeFalsy();
    expect(d.executeCommand('moreBorder', 'moreBorder')).toBe(true);
    expect(d.dialog).toBeTruthy();
    expect(String(d.dialog.name)).toMatch(/format/i); // the Format Cells dialog, not a note box
    expect(d.dialog.initialTab).toBe('border');
  });

  it('openPasteSpecialDialog opens nothing on an empty clipboard (battery key openPasteSpecialDialog.postOverlays)', () => {
    d = mountDesigner();
    expect(
      d.executeCommand('openPasteSpecialDialog', 'openPasteSpecialDialog'),
    ).toBe(true);
    expect(d.dialog).toBeFalsy(); // official: dialogCount stays 0 with an empty clipboard
  });
});

/**
 * Behavioural battery keys: every case here mirrors one command run recorded by the
 * both-sides battery (`.probe/t135/run-official.json`, same call shape as the battery:
 * `getCommand(name).execute(designer, name, {}, undefined)` on a sheet seeded like the
 * battery contract: Region/Q1/Q2 table at A1:C5, `=SUM(B2:B5)` in A6, selection A1:C5).
 */
describe('TASK 135 command behaviour (official battery keys)', () => {
  let d: any;
  afterEach(() => {
    d?.destroy?.();
    d = undefined;
  });

  function mountWithContract(): any {
    const designer = mountDesigner();
    const sheet = designer.getWorkbook().getActiveSheet();
    sheet.name('Data');
    sheet.setArray(0, 0, [
      ['Region', 'Q1', 'Q2'],
      ['North', 120, 135],
      ['South', 90, 105],
      ['East', 75, 80],
      ['West', 110, 115],
    ]);
    sheet.setFormula(5, 0, '=SUM(B2:B5)');
    const S = GC.Spread.Sheets;
    sheet.setActiveCell(0, 0);
    // The mounted Designer reads the 5-arg (row,col,rowCount,colCount,sheetArea)
    // overload cleanly (the battery's `reset()` uses the same call); the (Range, area)
    // overload leaves the stored selection unusable, so command helpers see a NaN cell.
    // (Official `SheetArea.viewport` = the data/user area; our core setSelection keys off
    // the four positional args.)
    sheet.setSelection(0, 0, 5, 3, S.SheetArea.viewport);
    return designer;
  }
  const exec = (name: string): void => {
    d.getCommand(name).execute(d, name, {}, undefined);
  };
  const closeOverlays = (): void => {
    if (d.dialog) d.closeDialog(d.dialog.name, false);
    if (d.messageBox) d.closeMessageBox(0);
    if (d.saveFileDialog) d.closeSaveFileDialog(null);
  };

  it('undoList/redoList answer enabled+checked true (battery <cmd>.preState.enabled/checked)', () => {
    d = mountWithContract();
    for (const name of ['undoList', 'redoList']) {
      const s = d.getCommand(name).getState(d);
      expect(s.enabled, name).toBe(true);
      expect(s.checked, name).toBe(true);
    }
    // Only the main buttons reflect the (empty) stack:
    expect(d.getCommandState('undo').enabled).toBe(false);
  });

  it('mergeCenter bare execute merges + centres and reads checked (battery mergeCenter.* )', () => {
    d = mountWithContract();
    exec('mergeCenter');
    const sheet = d.getWorkbook().getActiveSheet();
    // The public getSpans signature is getSpans(range?, sheetArea?) — pass a Range.
    expect(
      JSON.stringify(
        sheet.getSpans(new GC.Spread.Sheets.Range(0, 0, 5, 3)) ?? [],
      ),
    ).toContain('"rowCount":5');
    expect(Number(sheet.getActualStyle(0, 0).hAlign)).toBe(1);
    expect(d.getCommand('mergeCenter').getState(d).checked).toBe(true);
  });

  it('AutoSum over a filled block sums the columns below only (battery editingAutoSum wb paths)', () => {
    d = mountWithContract();
    exec('editingAutoSum');
    const sheet = d.getWorkbook().getActiveSheet();
    expect(sheet.getFormula(5, 0)).toMatch(/^SUM\(A1:A5\)$/);
    expect(sheet.getFormula(5, 1)).toMatch(/^SUM\(B1:B5\)$/);
    expect(sheet.getFormula(5, 2)).toMatch(/^SUM\(C1:C5\)$/);
    // No row sums on the right, no corner (the official has nothing in D1:D6).
    expect(sheet.getFormula(0, 3)).toBeFalsy();
    expect(sheet.getFormula(5, 3)).toBeFalsy();
  });

  it('formula category buttons open Function Arguments (battery <cmd>.postOverlays)', () => {
    d = mountWithContract();
    for (const name of [
      'formulaFinancial',
      'logicalFormula',
      'formulaText',
      'formulaDateTime',
      'formulaLookupReference',
      'formulaMathTrig',
      'moreFunctions',
    ]) {
      exec(name);
      expect(d.dialog, name).toBeTruthy();
      expect(
        String(d.dialog.name) + String(d.dialog?.data?.dialogTitle ?? ''),
        name,
      ).toMatch(/function|Argument/i);
      closeOverlays();
    }
  });

  it('theme commands answer the protected-sheet message box (battery ThemeSetting.postOverlays)', () => {
    d = mountWithContract();
    for (const name of ['ThemeSetting', 'ThemeColors', 'ThemeFonts']) {
      exec(name);
      expect(d.messageBox, name).toBeTruthy();
      expect(String(d.messageBox.title), name).toBe('SpreadJS Designer');
      expect(
        String(d.messageBox.text ?? d.messageBox.message ?? ''),
        name,
      ).toContain('cannot use this command on a protected sheet');
      closeOverlays();
    }
  });

  it('textToColumn answers the one-column message box on a wide selection (battery textToColumn.postOverlays)', () => {
    d = mountWithContract();
    exec('textToColumn');
    expect(d.messageBox).toBeTruthy();
    expect(String(d.messageBox.title)).toBe('SpreadJS Designer');
    expect(String(d.messageBox.text ?? d.messageBox.message ?? '')).toContain(
      'only one column at a time',
    );
    closeOverlays();
    // One column → the wizard dialog opens instead.
    const S = GC.Spread.Sheets;
    d.getWorkbook()
      .getActiveSheet()
      .setSelection(0, 0, 5, 1, S.SheetArea.viewport);
    exec('textToColumn');
    expect(d.dialog).toBeTruthy();
    closeOverlays();
  });

  it('autoOutline answers the message box when the data has no runs (battery autoOutline.postOverlays)', () => {
    d = mountWithContract();
    exec('autoOutline');
    expect(d.messageBox).toBeTruthy();
    expect(String(d.messageBox.text ?? d.messageBox.message ?? '')).toBe(
      'Cannot create an outline.',
    );
    closeOverlays();
  });

  it('unProtectSheet opens nothing while the sheet is unprotected (battery unProtectSheet.postOverlays)', () => {
    d = mountWithContract();
    exec('unProtectSheet');
    expect(d.dialog).toBeFalsy();
    expect(d.messageBox).toBeFalsy();
  });

  it('saveSchema opens the Save File dialog with the .json filter (battery saveSchema.postOverlays)', () => {
    d = mountWithContract();
    exec('saveSchema');
    expect(d.saveFileDialog).toBeTruthy();
    expect(d.saveFileDialog.kind).toBe('json');
    closeOverlays();
  });

  it('focusCellShowAutoHighlight starts unchecked and the execute flips it (battery pre/postState.checked)', () => {
    d = mountWithContract();
    expect(d.getCommand('focusCellShowAutoHighlight').getState(d).checked).toBe(
      false,
    );
    exec('focusCellShowAutoHighlight');
    expect(d.getCommand('focusCellShowAutoHighlight').getState(d).checked).toBe(
      true,
    );
  });

  it('the Background checkboxes answer enabled=true but uiDisabled without a background (battery worksheetBackground*.preState.enabled)', () => {
    d = mountWithContract();
    for (const name of [
      'worksheetBackgroundRepeat',
      'worksheetBackgroundOverContent',
    ]) {
      const s = d.getCommand(name).getState(d);
      expect(s.enabled, name).toBe(true);
      expect((s as any).uiDisabled, name).toBe(true);
    }
  });

  it("getState strips the combos' value like the official, while the ribbon state keeps it (battery fitPage*.preState.value)", () => {
    d = mountWithContract();
    for (const name of [
      'fitPageWidth',
      'fitPageTall',
      'fitPageScale',
      'fontFamily',
      'fontSize',
      'ribbonNumberFormat',
    ]) {
      const mirror = d.getCommand(name).getState(d);
      expect('value' in mirror, name).toBe(false);
      expect(d.getCommandState(name).value !== undefined, name).toBe(true);
    }
    expect(d.getCommand('fitPageWidth').getState(d).checked).toBe(true);
    expect(d.getCommand('fitPageScale').getState(d).checked).toBe(true);
    exec('fitPageScale'); // official: a non-numeric payload invalidates the combo
    expect(d.getCommand('fitPageScale').getState(d).checked).toBe(false);
  });

  it('the Sort launchers move the selection below the header row (battery customSortData.after.sel)', () => {
    d = mountWithContract();
    exec('customSortData');
    const sel = d.getWorkbook().getActiveSheet().getSelections()[0];
    expect([sel.row, sel.col, sel.rowCount, sel.colCount]).toEqual([
      1, 0, 4, 3,
    ]);
    expect(d.getWorkbook().getActiveSheet().getActiveRowIndex()).toBe(1);
    closeOverlays();
  });

  it('dropdown-editor gallery items open Format Cells; dedicated items change no data (battery <cmd>.postOverlays)', () => {
    d = mountWithContract();
    const before = JSON.stringify(d.getWorkbook().toJSON());
    exec('calculatorCellType');
    expect(d.dialog).toBeTruthy();
    closeOverlays();
    exec('workflowList');
    expect(d.dialog).toBeTruthy();
    closeOverlays();
    exec('checkboxCellType'); // TASK 144 (battery `checkboxCellType.postOverlays`, r8): the official
    // opens the type's OWN setting dialog ("CheckBox CellType") — data changes only on OK.
    expect(d.dialog).toBeTruthy();
    expect(d.dialog?.name).toBe('checkboxCellTypeDialogTemplate');
    expect(
      (d.dialog as { data?: { dialogTitle?: string } }).data?.dialogTitle,
    ).toBe('CheckBox CellType');
    closeOverlays();
    expect(JSON.stringify(d.getWorkbook().toJSON())).toBe(before);
  });

  it('templateDesignMode and showScenarioPanel flips execute (battery postState.checked)', () => {
    d = mountWithContract();
    exec('templateDesignMode');
    expect(d.getCommand('templateDesignMode').getState(d).checked).toBe(true);
    exec('showScenarioPanel');
    expect(d.getCommand('showScenarioPanel').getState(d).checked).toBe(true);
  });

  it('fontSize writes the payload verbatim like the official (battery fontSize wb style paths)', () => {
    d = mountWithContract();
    exec('fontSize');
    const style = d
      .getWorkbook()
      .getActiveSheet()
      .getActualStyle(0, 0) as Record<string, unknown>;
    expect(String(style.fontSize ?? '')).toBe('[object Object]pt');
  });

  it('undoList/redoList bare execute opens nothing (battery undoList.postOverlays.dialogCount)', () => {
    d = mountWithContract();
    for (const name of ['undoList', 'redoList']) {
      exec(name);
      expect(d.dialog, name).toBeFalsy();
      expect(d.messageBox, name).toBeFalsy();
    }
  });

  it('loadSchema/clearBindingPath bare execute opens nothing (battery *.postOverlays.dialogCount)', () => {
    d = mountWithContract();
    for (const name of ['loadSchema', 'clearBindingPath']) {
      exec(name);
      expect(d.dialog, name).toBeFalsy();
      expect(d.messageBox, name).toBeFalsy();
    }
  });

  it('cellStylesListContent.getState answers checked=true (battery cellStylesListContent.preState.checked)', () => {
    d = mountWithContract();
    expect(d.getCommand('cellStylesListContent').getState(d).checked).toBe(
      true,
    );
  });

  it('the insertPivotTable command carries no `type` (battery insertPivotTable.type)', () => {
    const map = createCommandMap() as any;
    // The config `dropdown(...)` node drives the dropdown rendering; the registry
    // command itself stays type-less like the official.
    expect(map.insertPivotTable).toBeDefined();
    expect(map.insertPivotTable.type).toBeUndefined();
    expect(map.undoList.type).toBe('dropdown');
  });

  it('the format gallery answers checked exactly like the official', () => {
    d = mountWithContract();
    // General: an empty {} formatter reads as General → checked=true before and after.
    expect(d.getCommand('formatGeneral').getState(d).checked).toBe(true);
    exec('formatGeneral');
    expect(d.getCommand('formatGeneral').getState(d).checked).toBe(true);
    // Short/Long date: the official leaves these quick buttons unchecked even after
    // applying m/d/yyyy (battery shortDateFormat/longDateformat.postState.checked=false).
    exec('shortDateFormat');
    expect(
      d.getWorkbook().getActiveSheet().getActualStyle(0, 0).formatter,
    ).toBe('m/d/yyyy');
    expect(d.getCommand('shortDateFormat').getState(d).checked).toBe(false);
    expect(d.getCommand('longDateformat').getState(d).checked).toBe(false);
    // A format that the official DOES reflect stays checked (regression guard).
    exec('currencyFormat');
    expect(d.getCommand('currencyFormat').getState(d).checked).toBe(true);
  });
});
