import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

describe('Report template documentation examples and limitations', () => {
  it('renders ordinary template content on refresh', () => {
    const report = new GC.Spread.Report.ReportSheet('Summary');
    report.getTemplate().setValue(0, 0, 'Sales');
    report.refresh();
    expect(report.getValue(0, 0)).toBe('Sales');
    expect(report.getRange().rowCount).toBe(1);
  });

  it('stores layout settings but explicitly rejects rendering with them', () => {
    const report = new GC.Spread.Report.ReportSheet('Summary');
    const template = report.getTemplate();
    const layout = { type: 'RowLayout', dataRange: 'A1:C3', rowCount: 2 };
    template.setLayoutSetting(layout);
    expect(template.getLayoutSetting()).toEqual(layout);
    expect(() => report.refresh()).toThrow(
      'NotImplemented: GC.Spread.Report.ReportSheet.refresh layout setting',
    );
  });
});
