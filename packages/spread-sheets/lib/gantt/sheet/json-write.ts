import { ganttSheetState } from './state.ts';
import type { GanttSheet } from './index.ts';
import { dateToSerial } from '../../formatter.ts';
import { TimescaleTier } from '../appearance.ts';
import { GANTT_BASE_DAY_WIDTH } from '../view/chart.ts';

export function runGanttSectionJSON(this: GanttSheet): Record<string, unknown> {
    const state = ganttSheetState(this);
    const project = state.projectValue;
    const timescale = project.timescale;
    const oa = (value: Date | null | undefined): { oaDate: string } | null =>
      value instanceof Date && !Number.isNaN(value.getTime()) ? { oaDate: `/OADate(${dateToSerial(value)})/` } : null;
    const tier = (source: TimescaleTier): Record<string, unknown> => ({
      count: source.count,
      unit: source.unit,
      labelAlign: source.labelAlign,
      showTickLines: source.showTickLines,
      ...(typeof source.formatter === 'string' ? { formatter: source.formatter } : {}),
    });
    const gridlines: Record<string, unknown> = {};
    // Literal keys are required to index the typed gridline properties.
    for (const key of ['topTierColumn', 'middleTierColumn', 'bottomTierColumn', 'currentDate',
      'ganttRows', 'projectFinish', 'projectStart', 'statusDate'] as const) {
      const value = this.gridlines[key];
      if (value) gridlines[key] = { lineColor: value.lineColor, lineType: value.lineType };
    }
    return {
      project: {
        calendarSettings: { ...project.calendarSettings },
        timescale: {
          topTier: tier(timescale.topTier),
          middleTier: tier(timescale.middleTier),
          bottomTier: tier(timescale.bottomTier),
          nonWorkingTime: {
            color: timescale.nonWorkingTime.color,
            drawMode: timescale.nonWorkingTime.drawMode,
            pattern: timescale.nonWorkingTime.pattern,
          },
          tierMode: timescale.tierMode,
          maxDate: oa(timescale.maxDate),
          minDate: oa(timescale.minDate),
          pixelPerDay: timescale.zoomFactor * GANTT_BASE_DAY_WIDTH,
        },
        layout: {
          barHeight: project.layout.barHeight,
          barTextDateFormat: project.layout.barTextDateFormat,
          linkLineMode: project.layout.linkLineMode,
          roundBarsToWholeDays: project.layout.roundBarsToWholeDays,
          tipDateFormat: project.layout.tipDateFormat,
        },
        defaultMode: state.ganttOptions.defaultMode ?? 'Auto',
        taskStyleRules: project.taskStyleRules.all().map(rule => rule.toJSON()),
        startDate: oa(project.startDate),
        currentDate: oa(project.currentDate),
        statusDate: oa(project.statusDate),
        taskView: {},
        calendar: { name: project.calendar.name },
      },
      gridlines,
      taskbarColumn: { width: state._taskbarColumnWidth },
      options: {
        enableGanttColumn: this.enableGanttColumn(),
        ...(state.ganttOptions.defaultMode === undefined ? {} : { defaultMode: state.ganttOptions.defaultMode }),
      },
      ...(this.progressLine === undefined ? {} : { progressLine: { ...this.progressLine } }),
    };
  }
