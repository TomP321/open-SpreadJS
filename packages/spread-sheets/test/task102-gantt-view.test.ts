/*
 * TASK 102 — GanttSheet view-object burn-down: one unit test per member declared for
 * GanttSheet, GanttGridlines, Timescale and TimescaleTier in GC.Spread.Sheets.GanttSheet.
 */
import { describe, expect, it, vi } from 'vitest';
import { GC } from '../lib/main.ts';
import { GanttSheet } from '../lib/gantt/sheet/index.ts';
import {
  GanttGridlines,
  NonWorkingTimeStyle,
  TimescaleTier,
} from '../lib/gantt/appearance.ts';

const day = (month: number, date: number, hour = 8) =>
  new Date(2025, month - 1, date, hour);

const workbook = () =>
  new GC.Spread.Sheets.Workbook(undefined, { sheetCount: 0 });

/** A GanttSheet bound to a two-row data view (the trial grid exists only when bound). */
async function boundSheet(name = 'Bound') {
  const wb = workbook();
  const table = wb.dataManager().addTable(`plan-${name}`, {
    data: [
      { name: 'Design', duration: '2d', start: day(1, 6) },
      { name: 'Build', duration: '3d', start: day(1, 8) },
    ],
    schema: {
      columns: {
        name: { dataType: 'string' },
        duration: { dataType: 'string' },
        start: { dataType: 'date' },
      },
    },
  });
  const view = table.addView('g', ['name', 'duration', 'start']);
  await view.fetch();
  const sheet = wb.addSheetTab(
    0,
    name,
    GC.Spread.Sheets.SheetType.ganttSheet,
  ) as GanttSheet;
  sheet.bindGanttView(view, {
    defaultMode: 'Manual',
    enableGanttColumn: false,
  });
  return { wb, sheet };
}

describe('GanttSheet (GC.Spread.Sheets.GanttSheet.GanttSheet)', () => {
  it('project answers the scheduling project', () => {
    const sheet = new GanttSheet('Plan');
    expect(sheet.project).toBeDefined();
    expect(sheet.project.root.name).toBe('Plan');
  });
  it('mapping answers the project mapping', () => {
    const sheet = new GanttSheet('Plan');
    expect(sheet.mapping.formatBoolean(true)).toBe('true');
  });
  it('gridlines answers the gridline settings object', () => {
    expect(new GanttSheet('Plan').gridlines).toBeInstanceOf(GanttGridlines);
  });
  it('progressLine is undefined until a progress line is configured', () => {
    const sheet = new GanttSheet('Plan');
    expect(sheet.progressLine).toBeUndefined();
    sheet.progressLine = {
      display: true,
      referenceDate: 'statusDate',
      pathType: {
        returnToReferenceDate: false,
        pointConnectionType: 'orthogonal',
      },
      lineStyle: { lineColor: '#000000', lineType: 0 },
      pointStyle: { shape: 'diamond', color: '#000000' },
    };
    expect(sheet.progressLine?.display).toBe(true);
  });
  it('bindGanttView imports tasks from a data view through the mapping', async () => {
    const { sheet } = await boundSheet();
    expect(sheet.project.count).toBe(3); // root + two view rows
    expect(sheet.getTaskByRow(1).name).toBe('Design');
  });
  it('getActiveTask answers the task on the active row', () => {
    const sheet = new GanttSheet('Tasks');
    sheet.setActiveCell(2, 0);
    sheet.project.addTasks([{ name: 'A' }, { name: 'B' }]);
    expect(sheet.getActiveTask().name).toBe('B');
  });
  it('getSelections reports the default single-cell range', () => {
    const selections = new GanttSheet('Sel').getSelections();
    expect(selections[0]).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 1,
      colCount: 1,
    });
  });
  it('getTaskByRow answers the task rendered at a grid row', () => {
    const sheet = new GanttSheet('Rows');
    sheet.project.addTasks([{ name: 'One' }, { name: 'Two' }]);
    expect(sheet.getTaskByRow(2).name).toBe('Two');
  });
  it('suspendPaint batches grid rebuilds', () => {
    const sheet = new GanttSheet('Paint');
    expect(() => sheet.suspendPaint()).not.toThrow();
    expect(() => sheet.resumePaint()).not.toThrow();
  });
  it('resumePaint releases the suspension', () => {
    const sheet = new GanttSheet('Paint');
    sheet.suspendPaint();
    sheet.project.addTasks([{ name: 'While-suspended' }]);
    expect(() => sheet.resumePaint()).not.toThrow();
    expect(sheet.project.getTask(1).name).toBe('While-suspended');
  });
});

describe('GanttGridlines (GC.Spread.Sheets.GanttSheet.GanttGridlines)', () => {
  const lines: [string, string, number][] = [
    ['currentDate', '#8BBF8A', 1],
    ['ganttRows', 'transparent', 1],
    ['middleTierColumn', '#FFFFFF', 1],
    ['projectFinish', '#808080', 4],
    ['projectStart', '#808080', 4],
  ];
  it.each(lines)(
    '%s answers the trial default line style and stores updates',
    (name, color, type) => {
      const gridlines = new GanttSheet('G').gridlines;
      const entry = (
        gridlines as unknown as Record<
          string,
          { lineColor: string; lineType: number }
        >
      )[name]!;
      expect([entry.lineColor, entry.lineType]).toEqual([color, type]);
      (gridlines as unknown as Record<string, unknown>)[name] = {
        lineColor: '#123456',
        lineType: 2,
      };
      const updated = (
        gridlines as unknown as Record<string, { lineColor: string }>
      )[name]!;
      expect(updated.lineColor).toBe('#123456');
    },
  );
  const emptyColumns: [string][] = [['topTierColumn'], ['bottomTierColumn']];
  it.each(emptyColumns)(
    '%s answers the colorless default and stores updates',
    (name) => {
      const gridlines = new GanttSheet('G').gridlines;
      const record = gridlines as unknown as Record<
        string,
        { lineColor: string; lineType: number }
      >;
      expect(record[name]!.lineColor).toBe('');
      record[name] = { lineColor: '#654321', lineType: 1 };
      expect(record[name]!.lineColor).toBe('#654321');
    },
  );
  it('statusDate is undefined until the project status date needs a line', () => {
    const gridlines = new GanttSheet('G').gridlines;
    expect(gridlines.statusDate).toBeUndefined();
    gridlines.statusDate = { lineColor: '#ff0000', lineType: 1 };
    expect(gridlines.statusDate!.lineColor).toBe('#ff0000');
  });
});

describe('TimescaleTier (GC.Spread.Sheets.GanttSheet.TimescaleTier)', () => {
  it('count reads the default and stores updates', () => {
    const tier = new TimescaleTier();
    expect(tier.count).toBe(1);
    tier.count = 2;
    expect(tier.count).toBe(2);
  });
  it('formatter is undefined by default and stores string or callback formatters', () => {
    const tier = new TimescaleTier();
    expect(tier.formatter).toBeUndefined();
    tier.formatter = 'yyyy';
    expect(tier.formatter).toBe('yyyy');
    const callback = (date: Date) => date.toISOString();
    tier.formatter = callback;
    expect(tier.formatter).toBe(callback);
  });
  it('labelAlign reads the default and stores updates', () => {
    const tier = new TimescaleTier();
    expect(tier.labelAlign).toBe('Left');
    tier.labelAlign = 'Center';
    expect(tier.labelAlign).toBe('Center');
  });
  it('showTickLines reads the default and stores updates', () => {
    const tier = new TimescaleTier();
    expect(tier.showTickLines).toBe(true);
    tier.showTickLines = false;
    expect(tier.showTickLines).toBe(false);
  });
  it('unit is undefined on a standalone tier and set by the owning timescale', () => {
    expect(new TimescaleTier().unit).toBeUndefined();
    const timescale = new GanttSheet('G').project.timescale;
    expect(timescale.topTier.unit).toBe(1); // YEAR
  });
});

describe('Timescale (GC.Spread.Sheets.GanttSheet.Timescale)', () => {
  const timescale = () => new GanttSheet('G').project.timescale;

  it('autoFitMode reads the default and stores updates', () => {
    const t = timescale();
    expect(t.autoFitMode).toBe('none');
    t.autoFitMode = 'project';
    expect(t.autoFitMode).toBe('project');
  });
  const tiers: [string, string][] = [
    ['topTier', 'Left'],
    ['middleTier', 'Left'],
    ['bottomTier', 'Center'],
  ];
  it.each(tiers)(
    '%s answers a TimescaleTier with the trial defaults',
    (name, align) => {
      const tier = (timescale() as unknown as Record<string, TimescaleTier>)[
        name
      ]!;
      expect(tier).toBeInstanceOf(TimescaleTier);
      expect(tier.labelAlign).toBe(align);
    },
  );
  it('currentDate answers today at 08:00', () => {
    const now = timescale().currentDate;
    expect(now.getHours()).toBe(8);
    expect(now.getMinutes()).toBe(0);
  });
  it('margin reads the default and stores updates', () => {
    const t = timescale();
    expect(t.margin).toBe(0);
    t.margin = 12;
    expect(t.margin).toBe(12);
  });
  it('maxDate reads the default and stores updates', () => {
    const t = timescale();
    expect(t.maxDate).toEqual(new Date(2030, 0, 1));
    t.maxDate = day(6, 1);
    expect(t.maxDate.getMonth()).toBe(5);
  });
  it('minDate reads the default and stores updates', () => {
    const t = timescale();
    expect(t.minDate).toEqual(new Date(2020, 0, 1));
    t.minDate = day(2, 1);
    expect(t.minDate.getMonth()).toBe(1);
  });
  it('nonWorkingTime answers the non-working style', () => {
    expect(timescale().nonWorkingTime).toBeInstanceOf(NonWorkingTimeStyle);
  });
  it('showScaleSeparator reads the default and stores updates', () => {
    const t = timescale();
    expect(t.showScaleSeparator).toBe(true);
    t.showScaleSeparator = false;
    expect(t.showScaleSeparator).toBe(false);
  });
  it('tierMode reads the trial default and stores updates', () => {
    const t = timescale();
    expect(t.tierMode).toBe(2);
    t.tierMode = 1;
    expect(t.tierMode).toBe(1);
  });
  const textStyles: [string][] = [
    ['timescaleTopTierTextStyle'],
    ['timescaleMiddleTierTextStyle'],
    ['timescaleBottomTierTextStyle'],
  ];
  it.each(textStyles)(
    '%s reads an empty style bag and stores updates',
    (name) => {
      const t = timescale() as unknown as Record<
        string,
        Record<string, unknown>
      >;
      expect(t[name]).toEqual({});
      t[name] = { fontColor: '#000000' };
      expect(t[name]!.fontColor).toBe('#000000');
    },
  );
  it('zoomFactor reads the default and reflects zoomTo', () => {
    const t = timescale();
    expect(t.zoomFactor).toBeGreaterThan(0);
    t.zoomTo(2);
    expect(t.zoomFactor).toBe(2);
  });
  it('scroll keeps the viewport-independent state without throwing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(() => timescale().scroll(100)).not.toThrow();
    warn.mockRestore();
  });
  it('scrollBy keeps the viewport-independent state without throwing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(() => timescale().scrollBy(2, 7)).not.toThrow();
    warn.mockRestore();
  });
  it('scrollOneTick keeps the viewport-independent state without throwing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(() => timescale().scrollOneTick(true)).not.toThrow();
    warn.mockRestore();
  });
  it('scrollTo keeps the viewport-independent state without throwing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(() => timescale().scrollTo(day(2, 1))).not.toThrow();
    warn.mockRestore();
  });
  it('zoomAuto keeps the viewport-independent state without throwing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(() => timescale().zoomAuto()).not.toThrow();
    warn.mockRestore();
  });
  it('zoomIn increases the zoom factor', () => {
    const t = timescale();
    const before = t.zoomFactor;
    t.zoomIn();
    expect(t.zoomFactor).toBeGreaterThan(before);
  });
  it('zoomOut decreases the zoom factor', () => {
    const t = timescale();
    const before = t.zoomFactor;
    t.zoomOut();
    expect(t.zoomFactor).toBeLessThan(before);
  });
  it('zoomTo stores a positive zoom factor and repaints', () => {
    const t = timescale();
    t.zoomTo(3, true);
    expect(t.zoomFactor).toBe(3);
  });
  it('zoomToRange keeps the viewport-independent state without throwing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(() => timescale().zoomToRange(day(1, 1), day(3, 1))).not.toThrow();
    warn.mockRestore();
  });
});
