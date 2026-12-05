import { expect, it, vi } from 'vitest';
import { GC } from '../lib/main.ts';
import { drawGanttChart } from '../lib/gantt/view/chart.ts';

const gantt = GC.Spread.Sheets.GanttSheet;

it('uses public weekday indices in work-week scheduling', () => {
  const interval = [
    { start: { hour: 9, minute: 0 }, end: { hour: 12, minute: 0 } },
  ];
  const days = Array.from({ length: 7 }, () => []);
  const week = new gantt.WorkWeek(
    days.map((day, index) =>
      index === gantt.DayOfWeek.Tuesday ? interval : day,
    ),
  );
  const project = new gantt.Project('Plan');
  project.calendar = new gantt.Calendar('Tuesday only', week);
  expect(week.getWorkDay(gantt.DayOfWeek.Tuesday)).toEqual(interval);
  expect(project.workingSlot(new Date(2026, 0, 5, 8))).toEqual(
    new Date(2026, 0, 6, 9),
  );
});

it('draws the selected Gantt tiers and current-date gridline through public enum settings', () => {
  const sheet = new gantt.GanttSheet('Plan');
  const timescale = sheet.project.timescale;
  timescale.topTier.unit = gantt.TimescaleUnit.months;
  timescale.topTier.formatter = () => 'MONTH';
  timescale.middleTier.unit = gantt.TimescaleUnit.weeks;
  timescale.middleTier.formatter = () => 'WEEK';
  timescale.bottomTier.unit = gantt.TimescaleUnit.days;
  timescale.bottomTier.formatter = () => 'DAY';
  const fillText = vi.fn();
  const setLineDash = vi.fn();
  const stroke = vi.fn();
  // Only the canvas methods used by the empty-chart painter are needed in this recording double.
  const ctx = {
    fillText,
    setLineDash,
    stroke,
    save: vi.fn(),
    restore: vi.fn(),
    clip: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    fillRect: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
  } as unknown as CanvasRenderingContext2D;
  const paint = () =>
    drawGanttChart({
      ctx,
      x: 0,
      y: 0,
      width: 350,
      height: 100,
      timescale,
      tasks: [],
      rowCount: 1,
      rowHeight: 30,
      rowsTop: 40,
      originDate: new Date(2026, 0, 1),
      currentDate: new Date(2026, 0, 2),
      gridlines: sheet.gridlines,
    });
  timescale.tierMode = gantt.TimescaleTierMode.topMiddleBottom;
  sheet.gridlines.currentDate.lineType = gantt.GanttGridlineType.dotted;
  paint();
  expect(fillText.mock.calls.map((call) => call[0])).toContain('MONTH');
  expect(fillText.mock.calls.map((call) => call[0])).toContain('DAY');
  expect(fillText.mock.calls.map((call) => call[0])).not.toContain('WEEK');
  expect(setLineDash).toHaveBeenCalledWith([4, 3]);

  fillText.mockClear();
  setLineDash.mockClear();
  timescale.tierMode = gantt.TimescaleTierMode.middleBottom;
  sheet.gridlines.currentDate.lineType = gantt.GanttGridlineType.empty;
  paint();
  expect(fillText.mock.calls.map((call) => call[0])).toContain('WEEK');
  expect(fillText.mock.calls.map((call) => call[0])).not.toContain('MONTH');
  expect(setLineDash).not.toHaveBeenCalled();
});
