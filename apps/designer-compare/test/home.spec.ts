/* eslint-disable @typescript-eslint/no-explicit-any */
import { test, expect } from '@playwright/test';
import { boot } from './helpers';

test.describe('Home tab commands', () => {
  test('bold toggles state and integrates with the workbook undo manager', async ({
    page,
  }) => {
    await boot(page, 'ours');
    const state = async () =>
      page.evaluate(() => {
        const d = (window as any).__designerCompare;
        const style = d.spread.getActiveSheet().getActualStyle(1, 1);
        return {
          weight: style.fontWeight ?? null,
          undo: d.spread.undoManager().canUndo(),
          checked: d.designer.getCommandState('fontWeight').checked,
        };
      });
    expect((await state()).weight).toBeNull();
    await page.locator('[data-command="ribbon.fontWeight"]').click();
    await page.waitForTimeout(120);
    expect(await state()).toMatchObject({
      weight: 'bold',
      undo: true,
      checked: true,
    });
    await page.locator('[data-command="ribbon.undo"]').click();
    await page.waitForTimeout(120);
    expect(await state()).toMatchObject({
      weight: null,
      undo: false,
      checked: false,
    });
  });

  test('font family, size, alignment and colour commands update the workbook', async ({
    page,
  }) => {
    await boot(page, 'ours');
    const style = () =>
      page.evaluate(() =>
        (window as any).__designerCompare.spread
          .getActiveSheet()
          .getActualStyle(1, 1),
      );
    await page
      .locator(
        '[data-command="ribbon.fontFamily"] .gc-designer-ribbon-list-btn',
      )
      .click();
    await page.getByRole('option', { name: 'Georgia' }).click();
    expect((await style()).fontFamily).toBe('Georgia');
    await page.locator('[data-command="ribbon.fontSize"] input').fill('16');
    await page.locator('[data-command="ribbon.fontSize"] input').press('Enter');
    expect(String((await style()).fontSize)).toContain('16');
    await page.locator('[data-command="ribbon.centerAlign"]').click();
    expect((await style()).hAlign).toBe(1);
    await page.locator('[data-command="ribbon.middleAlign"]').click();
    expect((await style()).vAlign).toBe(1);
    await page
      .locator(
        '[data-command="ribbon.foreColor"] .gc-designer-color-picker-button',
      )
      .click();
    await page
      .locator('.gc-designer-ribbon-dropdown button[role="menuitem"]')
      .first()
      .click();
    expect((await style()).foreColor?.toLowerCase()).toBe('#ffffff');
  });

  test('number formats, merge, insert and table commands work on the selection', async ({
    page,
  }) => {
    await boot(page, 'ours');
    await page
      .locator(
        '[data-command="ribbon.ribbonNumberFormat"] .gc-designer-ribbon-list-btn',
      )
      .click();
    await page.getByRole('menuitem', { name: 'Percentage' }).click();
    await page.waitForTimeout(100);
    // TASK 111 aligned the combo's Percentage with the trial's `0.00%` (the Number group's
    // % button stays `0%`); re-verified live on ?side=official (.probe/t113/percent-probe.mjs).
    expect(
      await page.evaluate(
        () =>
          (window as any).__designerCompare.spread
            .getActiveSheet()
            .getActualStyle(1, 1).formatter,
      ),
    ).toBe('0.00%');
    // TASK 77 paired probes `.probe/t77/run/t77-merge-{official,ours}.json` (server 5188): the trial's
    // `Merge Cells` menu writes a span only for a MULTI-cell selection (1x1 keeps getSpan null on both
    // sides — the same rule the sweep measures as `mergeCells` status `same`). Drive the dropdown with
    // a 2x2 selection like the trial measurement, assert the span, then unmerge via the same dropdown.
    await page.evaluate(() => {
      const sh = (window as any).__designerCompare.spread.getActiveSheet();
      sh.setActiveCell(1, 1);
      sh.setSelection(1, 1, 1, 2); // the trial collapses the selection when setActiveCell comes last
    });
    await page
      .locator('[data-command="ribbon.mergeCenter"] .dropdown-btn')
      .click();
    await page
      .getByRole('menuitem', { name: 'Merge Cells', exact: true })
      .click();
    expect(
      await page.evaluate(() => {
        const s = (window as any).__designerCompare.spread
          .getActiveSheet()
          .getSpan(1, 1);
        return s && [s.row, s.col, s.rowCount, s.colCount];
      }),
    ).toEqual([1, 1, 1, 2]);
    await page
      .locator('[data-command="ribbon.mergeCenter"] .dropdown-btn')
      .click();
    await page
      .getByRole('menuitem', { name: 'Unmerge Cells', exact: true })
      .click();
    expect(
      await page.evaluate(
        () =>
          !!(window as any).__designerCompare.spread
            .getActiveSheet()
            .getSpan(1, 1),
      ),
    ).toBe(false);
    await page
      .locator('[data-command="ribbon.cellsInsert"] .dropdown-btn')
      .click();
    await page.getByRole('menuitem', { name: 'Insert Sheet Rows' }).click();
    expect(
      await page.evaluate(() =>
        (window as any).__designerCompare.spread
          .getActiveSheet()
          .getValue(2, 0),
      ),
    ).toBe('North');
    // Undo insertion, then apply a table through the gallery.
    await page.evaluate(() =>
      (window as any).__designerCompare.spread.undoManager().undo(),
    );
    await page.evaluate(() =>
      (window as any).__designerCompare.spread
        .getActiveSheet()
        .setSelection(0, 0, 3, 2),
    );
    await page
      .locator('[data-command="ribbon.formatTable2"] .dropdown-btn')
      .click();
    await page
      .locator('.gc-designer-ribbon-dropdown button[role="menuitemradio"]')
      .first()
      .click();
    expect(
      await page.evaluate(
        () =>
          (window as any).__designerCompare.spread.getActiveSheet().tables.all()
            .length,
      ),
    ).toBe(1);
  });

  test('conditional formatting menu applies real rules', async ({ page }) => {
    await boot(page, 'ours');
    await page
      .locator('[data-command="ribbon.conditionFormat"] .dropdown-btn')
      .click();
    await page.getByRole('menuitem', { name: 'Highlight Cells Rules' }).hover();
    await page.getByRole('menuitem', { name: 'Greater Than...' }).click();
    // TASK 77 paired probes `.probe/t77/run/t77-cf4.json` (official) and `t77-cf5.json` (both sides,
    // server 5188): the trial's `Greater Than...` menu item opens its quick rule DIALOG — the rule only
    // materialises when the dialog is confirmed (trial: rules 0 after the click, 1 after OK). Our single
    // New Formatting Rule dialog (recorded since TASK 75 STATUS §4) follows the same confirm flow; the
    // bare execute stays dialog-free on both sides (probe t77-cf-exec.json, sweep rows status `same`).
    const dialog = page.locator('.gc-designer-dialog').first();
    await expect(dialog).toBeVisible();
    expect(
      await page.evaluate(
        () =>
          (window as any).__designerCompare.spread
            .getActiveSheet()
            .conditionalFormats.getRules().length,
      ),
    ).toBe(0);
    await page.getByRole('button', { name: 'OK', exact: true }).click();
    await page.waitForTimeout(400);
    expect(
      await page.evaluate(
        () =>
          (window as any).__designerCompare.spread
            .getActiveSheet()
            .conditionalFormats.getRules().length,
      ),
    ).toBeGreaterThan(0);
  });
});
