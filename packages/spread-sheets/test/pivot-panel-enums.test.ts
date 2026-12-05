// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import type { GC as EnumRoot } from '../lib/generated/enums.ts';
import type { PivotPanel } from '../lib/pivot/panel-class.ts';

// The runtime pivot namespace is assembled dynamically; use its declared enum and panel shapes.
const report = GC.Spread.Pivot as unknown as typeof EnumRoot.Spread.Pivot & {
  PivotPanel: typeof PivotPanel;
};

it('uses layout and section flags to switch the field editor display', () => {
  const workbook = new GC.Spread.Sheets.Workbook(undefined, { sheetCount: 2 });
  const data = workbook.getSheet(0);
  data.name('Data');
  data.setArray(0, 0, [
    ['Buyer', 'Amount'],
    ['Alice', 10],
  ]);
  const pivot = workbook
    .getSheet(1)
    .pivotTables.add('Summary', 'Data!A1:B2', 0, 0);
  const host = document.createElement('div');
  const panel = new report.PivotPanel('fields', pivot, host);
  try {
    panel.sectionVisibility(
      report.PivotPanelSection.fields | report.PivotPanelSection.viewList,
    );
    expect(host.querySelector('.gc-panel-header')).not.toBeNull();
    expect(host.querySelector('.gc-panel-area-section-Rows')).toBeNull();
    const content = host.querySelector('.gc-panel');
    panel.panelLayout(report.PivotPanelLayoutType.flow);
    expect(host.querySelector('.gc-panel')).toBe(content);
    expect(host.querySelector('.gc-panel-flow')).toBe(content);
    expect(panel.sectionVisibility()).toBe(5);
  } finally {
    panel.destroy();
  }
});
