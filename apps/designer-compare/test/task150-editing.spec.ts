/*
 * TASK 150 (item 3): the Editing group labels. Measured on the live trial at DPR1:
 * at 1600 and 1920 px the Sum / Fill / Clear rows are `gc-designer-ribbon-list-horizontal
 * gc-designer-ribbon-list-split` boxes 75 px wide carrying a visible `gc-designer-ribbon-text`
 * label; at 1280 px the whole group collapses to its 55 px thumbnail on both sides.
 * Ours must behave identically (the labels were missing at 1600 before TASK 150).
 */
import { expect, test } from '@playwright/test';
import { boot } from './helpers';

const ROWS: Array<[string, string]> = [
  ['ribbon.editingAutoSum', 'Sum'],
  ['ribbon.editingFillDown', 'Fill'],
  ['ribbon.clear', 'Clear'],
];

test.describe('Editing group labels (TASK 150)', () => {
  test('shows the Sum / Fill / Clear labels at 1600 px like the trial', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await boot(page, 'ours', '&platform=win');
    for (const [cmd, label] of ROWS) {
      const row = page.locator(`[data-command="${cmd}"]`).first();
      await expect(row, `${cmd} row is rendered`).toBeVisible();
      await expect(
        row.locator('.gc-designer-ribbon-text'),
        `${cmd} shows "${label}"`,
      ).toHaveText(label);
      expect(
        await row.getAttribute('class'),
        `${cmd} is a split button`,
      ).toContain('gc-designer-ribbon-list-split');
      const w = (await row.boundingBox())!.width;
      expect(w, `${cmd} row width vs the trial's 75 px`).toBeGreaterThanOrEqual(
        60,
      );
      expect(w, `${cmd} row width vs the trial's 75 px`).toBeLessThanOrEqual(
        90,
      );
    }
  });

  test('collapses to the group thumbnail at 1280 px (both sides agree)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await boot(page, 'ours', '&platform=win');
    for (const [cmd] of ROWS) {
      await expect(
        page.locator(`[data-command="${cmd}"]`).first(),
        `${cmd} must not render expanded`,
      ).toHaveCount(0);
    }
    await expect(
      page.locator('.ribbon-thumbnail-editing').first(),
      'collapsed Editing thumbnail present',
    ).toBeVisible();
  });
});
