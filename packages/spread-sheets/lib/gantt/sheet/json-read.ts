import { ganttSheetState } from './state.ts';
import type { GanttSheet } from './index.ts';
import { serialToDate } from '../../formatter.ts';
import { type IGanttSheetOptions, type IProgressLine, TimescaleTier } from '../appearance.ts';
import { GANTT_BASE_DAY_WIDTH } from '../view/chart.ts';
import { asRecord } from '../../object-access.ts';

export function runApplyGanttSection(this: GanttSheet, section: Record<string, unknown>): void {
    const state = ganttSheetState(this);
    const project = state.projectValue;
    const readDate = (value: unknown): Date | undefined => {
      const match = /^\/OADate\((-?[\d.]+)\)\/$/.exec((value as { oaDate?: string } | null | undefined)?.oaDate ?? '');
      return match ? serialToDate(Number(match[1])) : undefined;
    };
    const part = section.project as Record<string, unknown> | undefined;
    if (part) {
      const timescale = project.timescale;
      const applyTier = (target: TimescaleTier, raw: unknown): void => {
        const source = raw as Record<string, unknown> | undefined;
        if (!source) return;
        if (typeof source.count === 'number') target.count = source.count;
        if (typeof source.unit === 'number') target.unit = source.unit;
        if (source.labelAlign === 'Left' || source.labelAlign === 'Center' || source.labelAlign === 'Right')
          target.labelAlign = source.labelAlign;
        if (typeof source.showTickLines === 'boolean') target.showTickLines = source.showTickLines;
        if (typeof source.formatter === 'string') target.formatter = source.formatter;
      };
      const scale = part.timescale as Record<string, unknown> | undefined;
      if (scale) {
        applyTier(timescale.topTier, scale.topTier);
        applyTier(timescale.middleTier, scale.middleTier);
        applyTier(timescale.bottomTier, scale.bottomTier);
        const nonWorking = scale.nonWorkingTime as Record<string, unknown> | undefined;
        if (nonWorking) {
          if (typeof nonWorking.color === 'string') timescale.nonWorkingTime.color = nonWorking.color;
          if (nonWorking.drawMode === 'Behind' || nonWorking.drawMode === 'None')
            timescale.nonWorkingTime.drawMode = nonWorking.drawMode;
          if (typeof nonWorking.pattern === 'string') timescale.nonWorkingTime.pattern = nonWorking.pattern;
        }
        if (typeof scale.tierMode === 'number') timescale.tierMode = scale.tierMode;
        const min = readDate(scale.minDate);
        if (min) timescale.minDate = min;
        const max = readDate(scale.maxDate);
        if (max) timescale.maxDate = max;
        if (typeof scale.pixelPerDay === 'number' && scale.pixelPerDay > 0)
          timescale.zoomTo(scale.pixelPerDay / GANTT_BASE_DAY_WIDTH, false);
      }
      const layout = part.layout as Record<string, unknown> | undefined;
      if (layout) {
        const target = asRecord(project.layout);
        for (const key of ['barHeight', 'barTextDateFormat', 'linkLineMode', 'roundBarsToWholeDays', 'tipDateFormat'])
          if (layout[key] !== undefined && typeof layout[key] === typeof target[key]) target[key] = layout[key];
      }
      const calendarSettings = part.calendarSettings as Record<string, unknown> | undefined;
      if (calendarSettings) {
        const target = asRecord(project.calendarSettings);
        for (const [key, value] of Object.entries(calendarSettings)) {
          if (key in target && typeof value === typeof target[key]) target[key] = value;
          else if (Array.isArray(value) && Array.isArray(target[key])) target[key] = [...value];
        }
      }
      if ('statusDate' in part) project.statusDate = readDate(part.statusDate) ?? null;
      const currentDate = readDate(part.currentDate);
      if (currentDate) project.currentDate = currentDate;
      const startDate = readDate(part.startDate);
      if (startDate) project.startDate = startDate;
      for (const raw of Array.isArray(part.taskStyleRules) ? part.taskStyleRules : []) {
        const entry = raw as { name?: string };
        const rule = project.taskStyleRules.all().find(item => item.name === entry.name);
        rule?.fromJSON(entry);
      }
    }
    const gridlines = section.gridlines as Record<string, unknown> | undefined;
    if (gridlines) {
      const target = this.gridlines as unknown as Record<string, { lineColor: string; lineType: number } | undefined>;
      for (const [key, value] of Object.entries(gridlines)) {
        if (value === null || value === undefined) { target[key] = undefined; continue; }
        const line = value as { lineColor?: unknown; lineType?: unknown };
        if (key in target && typeof line.lineColor === 'string' && typeof line.lineType === 'number')
          target[key] = { lineColor: line.lineColor, lineType: line.lineType };
      }
    }
    const taskbar = section.taskbarColumn as { width?: unknown } | undefined;
    if (taskbar && typeof taskbar.width === 'number') state._taskbarColumnWidth = taskbar.width;
    const options = section.options as IGanttSheetOptions | undefined;
    if (options) state.ganttOptions = { ...options };
    if (section.progressLine && typeof section.progressLine === 'object')
      this.progressLine = { ...(section.progressLine as IProgressLine) };
    this.rebuildGrid();
  }
