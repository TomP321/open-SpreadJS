import { ganttSheetState } from './state.ts';
import type { GanttSheet } from './index.ts';
import { serialToDate } from '../../formatter.ts';
import {
  type IGanttSheetOptions,
  type IProgressLine,
  TimescaleTier,
} from '../appearance.ts';
import { GANTT_BASE_DAY_WIDTH } from '../view/chart.ts';
import { asRecord } from '../../object-access.ts';

export function runApplyGanttSection(
  this: GanttSheet,
  section: Record<string, unknown>,
): void {
  const state = ganttSheetState(this);
  const project = state.projectValue;
  const readDate = (value: unknown): Date | undefined => {
    // JSON uses an optional oaDate property; preserve regex coercion for non-string inputs.
    const match = /^\/OADate\((-?[\d.]+)\)\/$/.exec(
      (value as { oaDate?: string } | null | undefined)?.oaDate ?? '',
    );
    return match ? serialToDate(Number(match[1])) : undefined;
  };
  const part = asRecord(section.project);
  if (part) {
    const timescale = project.timescale;
    const applyTier = (target: TimescaleTier, raw: unknown): void => {
      const source = asRecord(raw);
      if (!source) return;
      if (typeof source.count === 'number') target.count = source.count;
      if (typeof source.unit === 'number') target.unit = source.unit;
      if (
        source.labelAlign === 'Left' ||
        source.labelAlign === 'Center' ||
        source.labelAlign === 'Right'
      )
        target.labelAlign = source.labelAlign;
      if (typeof source.showTickLines === 'boolean')
        target.showTickLines = source.showTickLines;
      if (typeof source.formatter === 'string')
        target.formatter = source.formatter;
    };
    const scale = asRecord(part.timescale);
    if (scale) {
      applyTier(timescale.topTier, scale.topTier);
      applyTier(timescale.middleTier, scale.middleTier);
      applyTier(timescale.bottomTier, scale.bottomTier);
      const nonWorking = asRecord(scale.nonWorkingTime);
      if (nonWorking) {
        if (typeof nonWorking.color === 'string')
          timescale.nonWorkingTime.color = nonWorking.color;
        if (nonWorking.drawMode === 'Behind' || nonWorking.drawMode === 'None')
          timescale.nonWorkingTime.drawMode = nonWorking.drawMode;
        if (typeof nonWorking.pattern === 'string')
          timescale.nonWorkingTime.pattern = nonWorking.pattern;
      }
      if (typeof scale.tierMode === 'number')
        timescale.tierMode = scale.tierMode;
      const min = readDate(scale.minDate);
      if (min) timescale.minDate = min;
      const max = readDate(scale.maxDate);
      if (max) timescale.maxDate = max;
      if (typeof scale.pixelPerDay === 'number' && scale.pixelPerDay > 0)
        timescale.zoomTo(scale.pixelPerDay / GANTT_BASE_DAY_WIDTH, false);
    }
    const layout = asRecord(part.layout);
    if (layout) {
      const target = asRecord(project.layout);
      for (const key of [
        'barHeight',
        'barTextDateFormat',
        'linkLineMode',
        'roundBarsToWholeDays',
        'tipDateFormat',
      ])
        if (
          layout[key] !== undefined &&
          typeof layout[key] === typeof target[key]
        )
          target[key] = layout[key];
    }
    const calendarSettings = asRecord(part.calendarSettings);
    if (calendarSettings) {
      const target = asRecord(project.calendarSettings);
      for (const [key, value] of Object.entries(calendarSettings)) {
        if (key in target && typeof value === typeof target[key])
          target[key] = value;
        else if (Array.isArray(value) && Array.isArray(target[key]))
          target[key] = [...value];
      }
    }
    if ('statusDate' in part)
      project.statusDate = readDate(part.statusDate) ?? null;
    const currentDate = readDate(part.currentDate);
    if (currentDate) project.currentDate = currentDate;
    const startDate = readDate(part.startDate);
    if (startDate) project.startDate = startDate;
    for (const raw of Array.isArray(part.taskStyleRules)
      ? part.taskStyleRules
      : []) {
      const entry = asRecord(raw);
      const rule = project.taskStyleRules
        .all()
        .find((item) => item.name === entry.name);
      rule?.fromJSON(entry);
    }
  }
  const gridlines = asRecord(section.gridlines);
  if (gridlines) {
    const target = asRecord(this.gridlines);
    for (const [key, value] of Object.entries(gridlines)) {
      if (value === null || value === undefined) {
        target[key] = undefined;
        continue;
      }
      const line = asRecord(value);
      if (
        key in target &&
        typeof line.lineColor === 'string' &&
        typeof line.lineType === 'number'
      )
        target[key] = { lineColor: line.lineColor, lineType: line.lineType };
    }
  }
  const taskbar = asRecord(section.taskbarColumn);
  if (taskbar && typeof taskbar.width === 'number')
    state._taskbarColumnWidth = taskbar.width;
  // These sections are passed through as raw JSON; validating their individual fields would change the import contract.
  const options = section.options as IGanttSheetOptions | undefined;
  if (options) state.ganttOptions = { ...options };
  // The spread keeps the same loosely typed progress-line object supplied by the JSON.
  if (section.progressLine && typeof section.progressLine === 'object')
    this.progressLine = { ...(section.progressLine as IProgressLine) };
  this.rebuildGrid();
}
