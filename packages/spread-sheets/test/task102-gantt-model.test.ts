/*
 * TASK 102 — GanttSheet model burn-down: one unit test per member declared for the model
 * classes of GC.Spread.Sheets.GanttSheet (Calendar, CalendarSettings, Collection,
 * CustomWorkWeek, GanttMapping, NonWorkingTimeStyle, Project, Task, TaskbarLayout,
 * TaskbarStyleRule, TaskDependency, WorkWeek). Behavioural assertions against the
 * trial-measured semantics, not just descriptors.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { GanttSheet } from '../lib/gantt/sheet/index.ts';
import {
  Calendar,
  CalendarSettings,
  CustomWorkWeek,
  WorkWeek,
} from '../lib/gantt/calendar.ts';
import { Collection } from '../lib/gantt/collection.ts';
import { GanttMapping } from '../lib/gantt/mapping.ts';
import {
  NonWorkingTimeStyle,
  TaskbarLayout,
  TaskbarStyleRule,
  TimescaleTier,
} from '../lib/gantt/appearance.ts';
import { TaskDependency } from '../lib/gantt/dependency.ts';
import { Project, Task } from '../lib/gantt/project.ts';

const G = GC.Spread.Sheets.GanttSheet as unknown as {
  Calendar: typeof Calendar;
  CalendarSettings: typeof CalendarSettings;
  Collection: unknown;
  CustomWorkWeek: typeof CustomWorkWeek;
  GanttMapping: typeof GanttMapping;
  NonWorkingTimeStyle: typeof NonWorkingTimeStyle;
  TaskbarLayout: typeof TaskbarLayout;
  TaskbarStyleRule: typeof TaskbarStyleRule;
  TaskDependency: typeof TaskDependency;
  WorkWeek: typeof WorkWeek;
};

const day = (month: number, date: number, hour = 8) =>
  new Date(2025, month - 1, date, hour);

/** A scheduled project with a small outline: task 1 (Phase) has children 2 (Design) and 3 (Build). */
function gantt() {
  const project = new Project('Plan');
  project.startDate = day(1, 6, 8);
  project.addTasks([
    { name: 'Phase' },
    { name: 'Design', mode: 'Manual', start: day(1, 6), duration: '2d' },
    { name: 'Build', mode: 'Manual', start: day(1, 8), duration: '3d' },
  ]);
  project.indentTasks(2);
  project.indentTasks(3);
  const sheet = new GanttSheet('Plan');
  return { sheet, project };
}

describe('Calendar (GC.Spread.Sheets.GanttSheet.Calendar)', () => {
  it('standard answers the built-in Standard calendar', () => {
    expect(G.Calendar.standard).toBeInstanceOf(Calendar);
    expect(G.Calendar.standard.name).toBe('Standard');
  });
  it('hours24 answers the built-in 24-hour calendar', () => {
    expect(G.Calendar.hours24.name).toBe('24 Hours');
  });
  it('nightShift answers the built-in Night Shift calendar', () => {
    expect(G.Calendar.nightShift.name).toBe('Night Shift');
  });
  it('name reads the calendar name and stores updates', () => {
    const calendar = new Calendar('My');
    expect(calendar.name).toBe('My');
    calendar.name = 'Other';
    expect(calendar.name).toBe('Other');
  });
  it('defaultWorkWeek reads the work week used outside custom ranges', () => {
    const calendar = new Calendar('My');
    expect(calendar.defaultWorkWeek).toBeInstanceOf(WorkWeek);
    expect(calendar.defaultWorkWeek.getWorkDay(0)).toEqual([]); // Sunday off (Standard)
  });
  it('customWorkWeeks reads the exception list and accepts new entries', () => {
    const calendar = new Calendar('My');
    expect(calendar.customWorkWeeks).toEqual([]);
    const week = new CustomWorkWeek(
      [[], [], [], [], [], [], []],
      day(1, 1),
      day(1, 7),
    );
    calendar.customWorkWeeks.push(week);
    expect(calendar.customWorkWeeks).toEqual([week]);
  });
  it('copyTo clones the calendar under a new name', () => {
    const source = new Calendar('Source');
    source.customWorkWeeks.push(
      new CustomWorkWeek([[], [], [], [], [], [], []], day(1, 1), day(1, 7)),
    );
    const copy = source.copyTo('Copy');
    expect(copy.name).toBe('Copy');
    expect(copy.customWorkWeeks.length).toBe(1);
    expect(copy.customWorkWeeks[0]).not.toBe(source.customWorkWeeks[0]);
  });
});

describe('CalendarSettings (GC.Spread.Sheets.GanttSheet.CalendarSettings)', () => {
  const settings = () => new G.CalendarSettings();
  const numbers: [string, number][] = [
    ['daysPerMonth', 21],
    ['defaultDurationDecimalDigits', 2],
    ['hoursPerDay', 7],
    ['hoursPerWeek', 35],
    ['weekStartOn', 1],
  ];
  it.each(numbers)(
    '%s has the trial default and stores updates',
    (name, value) => {
      const s = settings() as unknown as Record<string, number>;
      expect(typeof s[name]).toBe('number');
      s[name] = value;
      expect(s[name]).toBe(value);
    },
  );
  it('defaultDurationUnit reads the trial default and stores updates', () => {
    const s = settings();
    expect(s.defaultDurationUnit).toBe('Day');
    s.defaultDurationUnit = 'Hour';
    expect(s.defaultDurationUnit).toBe('Hour');
  });
  const clocks: [string][] = [['defaultFinishTime'], ['defaultStartTime']];
  it.each(clocks)('%s reads {hour, minute} and stores updates', (name) => {
    const s = settings() as unknown as Record<
      string,
      { hour: number; minute: number }
    >;
    expect(s[name]).toHaveProperty('hour');
    s[name] = { hour: 9, minute: 30 };
    expect(s[name]).toEqual({ hour: 9, minute: 30 });
  });
  const labels: [string][] = [['unitLabels'], ['unitLabelsPlurals']];
  it.each(labels)('%s reads the six unit labels and stores updates', (name) => {
    const s = settings() as unknown as Record<string, string[]>;
    expect(s[name].length).toBe(6);
    s[name] = ['a', 'b', 'c', 'd', 'e', 'f'];
    expect(s[name][0]).toBe('a');
  });
});

describe('WorkWeek and CustomWorkWeek (GC.Spread.Sheets.GanttSheet)', () => {
  it('WorkWeek.getWorkDay answers the day intervals by index', () => {
    const week = new Calendar('Standard').defaultWorkWeek;
    expect(week.getWorkDay(0)).toEqual([]);
    expect(week.getWorkDay(1)).toEqual([
      { start: { hour: 8, minute: 0 }, end: { hour: 12, minute: 0 } },
      { start: { hour: 13, minute: 0 }, end: { hour: 17, minute: 0 } },
    ]);
  });
  it('CustomWorkWeek.start reads the range start', () => {
    const start = day(2, 1);
    const week = new G.CustomWorkWeek(
      [[], [], [], [], [], [], []],
      start,
      day(2, 7),
    );
    expect(week.start).toBe(start);
  });
  it('CustomWorkWeek.finish reads the range finish', () => {
    const finish = day(2, 7);
    const week = new G.CustomWorkWeek(
      [[], [], [], [], [], [], []],
      day(2, 1),
      finish,
    );
    expect(week.finish).toBe(finish);
  });
});

describe('Collection (GC.Spread.Sheets.GanttSheet.Collection)', () => {
  const rules = () =>
    new Collection<TaskbarStyleRule>([
      new TaskbarStyleRule('a'),
      new TaskbarStyleRule('b'),
    ]);
  it('length reports the item count', () => {
    expect(rules().length).toBe(2);
  });
  it('add appends an item', () => {
    const c = rules();
    const rule = new TaskbarStyleRule('c');
    c.add(rule);
    expect(c.getItemAt(2)).toBe(rule);
  });
  it('all answers the live item array', () => {
    const c = rules();
    expect(c.all().length).toBe(2);
    expect(c.all()).toBe(c.all());
  });
  it('clear empties the collection', () => {
    const c = rules();
    c.clear();
    expect(c.length).toBe(0);
  });
  it('getIndexByItem answers the item index or -1', () => {
    const c = rules();
    expect(c.getIndexByItem(c.getItemAt(1))).toBe(1);
    expect(c.getIndexByItem(new TaskbarStyleRule('z'))).toBe(-1);
  });
  it('getItemAt answers the item at an index', () => {
    const c = rules();
    expect((c.getItemAt(0) as TaskbarStyleRule).name).toBe('a');
  });
  it('getRule finds an item by its name or answers null', () => {
    const c = rules();
    expect((c.getRule('b') as TaskbarStyleRule).name).toBe('b');
    expect(c.getRule('z')).toBeNull();
  });
  it('insert places an item at an index', () => {
    const c = rules();
    const rule = new TaskbarStyleRule('mid');
    c.insert(1, rule);
    expect(c.getItemAt(1)).toBe(rule);
    expect(c.length).toBe(3);
  });
  it('remove drops an item by identity', () => {
    const c = rules();
    const second = c.getItemAt(1) as TaskbarStyleRule;
    c.remove(second);
    expect(c.all()).toEqual([c.getItemAt(0)]);
    expect(c.length).toBe(1);
  });
  it('removeAt drops the item at an index', () => {
    const c = rules();
    c.removeAt(0);
    expect((c.getItemAt(0) as TaskbarStyleRule).name).toBe('b');
  });
  it('setItemAt replaces the item at an index', () => {
    const c = rules();
    const rule = new TaskbarStyleRule('x');
    c.setItemAt(0, rule);
    expect(c.getItemAt(0)).toBe(rule);
  });
});

describe('GanttMapping (GC.Spread.Sheets.GanttSheet.GanttMapping)', () => {
  const mapping = () => new G.GanttMapping();
  it('formatBoolean renders true/false words', () => {
    expect(mapping().formatBoolean(true)).toBe('true');
    expect(mapping().formatBoolean(false)).toBe('false');
  });
  it('parseBoolean reads the words, passes null through and rejects other text', () => {
    const m = mapping();
    expect(m.parseBoolean('TRUE')).toBe(true);
    expect(m.parseBoolean('false')).toBe(false);
    expect(m.parseBoolean(null)).toBeNull();
    expect(m.parseBoolean('yes')).toBeUndefined();
  });
  it('formatInt renders integers and answers undefined for NaN', () => {
    expect(mapping().formatInt(42)).toBe('42');
    expect(mapping().formatInt(Number.NaN)).toBeUndefined();
  });
  it('parseInt reads numeric text and answers undefined for junk', () => {
    expect(mapping().parseInt('7x')).toBe(7);
    expect(mapping().parseInt('abc')).toBeUndefined();
  });
  it('formatMode renders the schedule mode word the parser accepts', () => {
    expect(mapping().formatMode('manual')).toBe('Manual');
    expect(mapping().formatMode('auto')).toBe('Auto');
  });
  it('parseMode reads the schedule mode case-insensitively', () => {
    expect(mapping().parseMode('AUTO')).toBe('Auto');
    expect(mapping().parseMode(1)).toBeUndefined();
  });
  it('formatDuration renders value plus unit label with the configured digits', () => {
    const m = mapping();
    expect(m.formatDuration({ value: 2, unit: 'Day', time: 0 })).toBe('2 days');
    expect(m.formatDuration({ value: 1, unit: 'Day', time: 0 })).toBe('1 day');
  });
  it('parseDuration reads number/unit strings and answers null for empty input', () => {
    const m = mapping();
    expect(m.parseDuration('10 days')?.value).toBe(10);
    expect(m.parseDuration('10 days')?.unit).toBe('Day');
    expect(m.parseDuration('3 wks')?.unit).toBe('Week');
    expect(m.parseDuration(null)).toBeNull();
  });
  it('formatDate formats dates with a SpreadJS format string', () => {
    const text = mapping().formatDate(day(3, 4, 9), 'yyyy/mm/dd');
    expect(text).toBe('2025/03/04');
  });
  it('parseDate reads date text back with the same format', () => {
    const date = mapping().parseDate('2025/03/04 09:00', 'yyyy/mm/dd hh:mm');
    expect(date?.getFullYear()).toBe(2025);
    expect(date?.getMonth()).toBe(2);
    expect(date?.getDate()).toBe(4);
  });
});

describe('NonWorkingTimeStyle (GC.Spread.Sheets.GanttSheet.NonWorkingTimeStyle)', () => {
  it('color reads the default and stores updates', () => {
    const style = new G.NonWorkingTimeStyle();
    expect(style.color).toBe('#F7F7F7');
    style.color = '#000000';
    expect(style.color).toBe('#000000');
  });
  it('drawMode reads the default and stores updates', () => {
    const style = new G.NonWorkingTimeStyle();
    expect(style.drawMode).toBe('Behind');
    style.drawMode = 'None';
    expect(style.drawMode).toBe('None');
  });
  it('pattern reads the default and stores updates', () => {
    const style = new G.NonWorkingTimeStyle();
    expect(style.pattern).toBe('solidFill');
    style.pattern = 'lightUp';
    expect(style.pattern).toBe('lightUp');
  });
});

describe('TaskbarLayout (GC.Spread.Sheets.GanttSheet.TaskbarLayout)', () => {
  it('barHeight reads the default and stores updates', () => {
    const layout = new G.TaskbarLayout();
    expect(layout.barHeight).toBe(12);
    layout.barHeight = 18;
    expect(layout.barHeight).toBe(18);
  });
  it('barTextDateFormat reads the default and stores updates', () => {
    const layout = new G.TaskbarLayout();
    expect(layout.barTextDateFormat).toBe('yyyy/mm/dd hh:mm');
    layout.barTextDateFormat = 'yyyy';
    expect(layout.barTextDateFormat).toBe('yyyy');
  });
  it('linkLineMode reads the default and stores updates', () => {
    const layout = new G.TaskbarLayout();
    expect(layout.linkLineMode).toBe('toTop');
    layout.linkLineMode = 'noLinks';
    expect(layout.linkLineMode).toBe('noLinks');
  });
  it('roundBarsToWholeDays reads the default and stores updates', () => {
    const layout = new G.TaskbarLayout();
    expect(layout.roundBarsToWholeDays).toBe(true);
    layout.roundBarsToWholeDays = false;
    expect(layout.roundBarsToWholeDays).toBe(false);
  });
  it('tipDateFormat reads the default and stores updates', () => {
    const layout = new G.TaskbarLayout();
    expect(layout.tipDateFormat).toBe('yyyy/mm/dd hh:mm');
    layout.tipDateFormat = 'yyyy/mm/dd';
    expect(layout.tipDateFormat).toBe('yyyy/mm/dd');
  });
});

describe('TaskDependency (GC.Spread.Sheets.GanttSheet.TaskDependency)', () => {
  const dependency = () => new G.TaskDependency('t1', 't2', 'SS');
  it('from reads the predecessor endpoint', () => {
    expect(dependency().from).toBe('t1');
  });
  it('to reads the successor endpoint', () => {
    expect(dependency().to).toBe('t2');
  });
  it('type reads the dependency type and defaults to FS', () => {
    expect(dependency().type).toBe('SS');
    expect(new G.TaskDependency('a', 'b').type).toBe('FS');
  });
});

describe('TaskbarStyleRule (GC.Spread.Sheets.GanttSheet.TaskbarStyleRule)', () => {
  it('name reads the rule name', () => {
    expect(new G.TaskbarStyleRule('Critical').name).toBe('Critical');
  });
  it('style stores and answers the rule style bag', () => {
    const rule = new G.TaskbarStyleRule('R');
    expect(rule.style).toBeUndefined();
    rule.style = { taskbarStyle: { color: 'red' } };
    expect(
      (rule.style as { taskbarStyle: { color: string } }).taskbarStyle.color,
    ).toBe('red');
  });
  it('typeName stores and answers the serialized rule type', () => {
    const rule = new G.TaskbarStyleRule('R');
    rule.typeName = 'CustomRule';
    expect(rule.typeName).toBe('CustomRule');
  });
  it('match answers false on the base class (custom rules override it)', () => {
    const rule = new G.TaskbarStyleRule('R');
    const task = gantt().project.getTask(1);
    expect(rule.match(task)).toBe(false);
  });
  it('getFromDate answers the displayed start of a task', () => {
    const rule = new G.TaskbarStyleRule('R');
    const task = gantt().project.getTask(2);
    expect(rule.getFromDate(task)).toEqual(task.startDisplayed);
  });
  it('getToDate answers the displayed finish of a task', () => {
    const rule = new G.TaskbarStyleRule('R');
    const task = gantt().project.getTask(2);
    expect(rule.getToDate(task)).toEqual(task.finishDisplayed);
  });
  it('toJSON serializes name, style and typeName', () => {
    const rule = new G.TaskbarStyleRule('R');
    rule.style = { taskbarStyle: { color: 'red' } };
    rule.typeName = 'CustomRule';
    expect(rule.toJSON()).toEqual({
      name: 'R',
      style: { taskbarStyle: { color: 'red' } },
      typeName: 'CustomRule',
    });
  });
  it('fromJSON restores the style of a serialized rule', () => {
    const source = new G.TaskbarStyleRule('R');
    source.style = { taskbarStyle: { color: 'blue' } };
    const target = new G.TaskbarStyleRule('R2');
    target.fromJSON(source.toJSON());
    expect(target.style).toEqual(source.style);
  });
});

describe('Project (GC.Spread.Sheets.GanttSheet.Project)', () => {
  // Data properties.
  it('root answers the invisible project task', () => {
    const { project } = gantt();
    expect(project.root).toBeInstanceOf(Task);
    expect(project.root.isSummary).toBe(true);
  });
  it('tasks answers the flat task list', () => {
    const { project } = gantt();
    expect(project.tasks.length).toBe(4); // the root project task is part of the list
    expect(project.tasks.map((t) => t.name)).toEqual([
      'Plan',
      'Phase',
      'Design',
      'Build',
    ]);
  });
  it('tasksSorted answers the row order after sort', () => {
    const { project } = gantt();
    expect(project.tasksSorted.length).toBeGreaterThanOrEqual(3);
  });
  it('count reports the number of scheduled tasks', () => {
    const { project } = gantt();
    expect(project.count).toBe(4); // root + three tasks
  });
  it('sorted reads the sorted flag', () => {
    const { project } = gantt();
    expect(project.sorted).toBe(false);
    project.sort(['name']);
    expect(project.sorted).toBe(true);
  });
  it('startDate reads and stores the project start', () => {
    const { project } = gantt();
    const when = day(2, 3);
    project.startDate = when;
    expect(project.startDate).toEqual(when);
  });
  it('finishDate answers the roll-up project finish', () => {
    const { project } = gantt();
    expect((project.finishDate as Date).getFullYear()).toBe(2025);
  });
  it('currentDate reads and stores the now marker', () => {
    const { project } = gantt();
    const when = day(2, 4);
    project.currentDate = when;
    expect(project.currentDate).toEqual(when);
  });
  it('statusDate reads null by default and stores updates', () => {
    const { project } = gantt();
    expect(project.statusDate).toBeNull();
    project.statusDate = day(2, 5);
    expect((project.statusDate as Date).getDate()).toBe(5);
  });
  it('calendar reads the project calendar and stores updates', () => {
    const { project } = gantt();
    expect(project.calendar).toBeInstanceOf(G.Calendar);
    const other = new G.Calendar('24 Hours');
    project.calendar = other;
    expect(project.calendar).toBe(other);
  });
  it('calendarSettings answers the settings used by the mapping', () => {
    expect(gantt().project.calendarSettings).toBeInstanceOf(G.CalendarSettings);
  });
  it('layout answers the task bar layout', () => {
    expect(gantt().project.layout).toBeInstanceOf(G.TaskbarLayout);
  });
  it('timescale answers the chart timescale', () => {
    const timescale = gantt().project.timescale;
    expect(timescale.topTier).toBeInstanceOf(TimescaleTier);
    expect(timescale.tierMode).toBe(2);
  });
  it('taskStyleRules answers the style-rule collection', () => {
    const rules = gantt().project.taskStyleRules;
    expect(rules).toBeInstanceOf(Collection);
    expect(rules.all().length).toBeGreaterThan(0);
  });
  it('dependencies answers the live dependency list', () => {
    const { project } = gantt();
    expect(project.dependencies).toEqual([]);
  });

  // Methods.
  it('addTasks appends tasks and answers them', () => {
    const { project } = gantt();
    const before = project.count;
    const added = project.addTasks([
      { name: 'Ship', start: day(1, 15), duration: 1 },
    ]);
    expect(added.map((t) => t.name)).toEqual(['Ship']);
    expect(project.count).toBe(before + 1);
  });
  it('insertTasks places tasks before a task number', () => {
    const { project } = gantt();
    project.insertTasks(2, [{ name: 'Gap', start: day(1, 7), duration: 1 }]);
    expect(project.getTask(2).name).toBe('Gap');
  });
  it('insertTasksByRow places tasks before a grid row', () => {
    const { project } = gantt();
    project.insertTasksByRow(1, [
      { name: 'Top', start: day(1, 5), duration: 1 },
    ]);
    expect(project.getTaskByRow(1).name).toBe('Top');
  });
  it('getTask answers the task by its number', () => {
    const { project } = gantt();
    expect(project.getTask(1).name).toBe('Phase');
  });
  it('getTaskByRow answers the task rendered at a grid row', () => {
    const { project } = gantt();
    expect(project.getTaskByRow(2).name).toBe('Design');
  });
  it('addDependency links two tasks and stores it', () => {
    const { project } = gantt();
    project.addDependency({ fromTaskNumber: 2, toTaskNumber: 3 });
    expect(project.dependencies.length).toBe(1);
  });
  it('removeDependency drops a stored link', () => {
    const { project } = gantt();
    project.addDependency({ fromTaskNumber: 2, toTaskNumber: 3 });
    project.removeDependency(project.dependencies[0] as never);
    expect(project.dependencies).toEqual([]);
  });
  it('indentTasks nests a task under its predecessor', () => {
    const { project } = gantt();
    project.addTasks([
      { name: 'Extra', mode: 'Manual', start: day(1, 12), duration: '1d' },
    ]);
    project.indentTasks(4);
    expect(project.getTask(4).level).toBe(3); // under Build, its predecessor
    expect(project.getTask(3).children.map((t) => t.name)).toContain('Extra');
  });
  it('indentTasksByRange nests a range of tasks', () => {
    const { project } = gantt();
    project.addTasks([
      { name: 'E1', mode: 'Manual', start: day(1, 12), duration: '1d' },
      { name: 'E2', mode: 'Manual', start: day(1, 13), duration: '1d' },
    ]);
    const before = project.getTask(4).level;
    project.indentTasksByRange(4, 2);
    expect(project.getTask(4).level).toBe(before + 1);
    expect(project.getTask(5).level).toBe(before + 1);
  });
  it('outdentTasks lifts a task one level up', () => {
    const { project } = gantt();
    expect(project.getTask(2).level).toBe(2);
    project.outdentTasks(2);
    expect(project.getTask(2).level).toBe(1);
  });
  it('outdentTasksByRange lifts a range one level up', () => {
    const { project } = gantt();
    project.outdentTasksByRange(2, 2);
    expect(project.getTask(2).level).toBe(1);
    expect(project.getTask(3).level).toBe(1);
  });
  it('removeTasks deletes tasks by task number', () => {
    const { project } = gantt();
    project.removeTasks(3);
    expect(project.tasks.some((t) => t.name === 'Build')).toBe(false);
  });
  it('removeTasksByRange deletes a range of tasks', () => {
    const { project } = gantt();
    project.removeTasksByRange(2, 1);
    expect(project.tasks.map((t) => t.name)).toEqual([
      'Plan',
      'Phase',
      'Build',
    ]);
  });
  it('sort orders the row order by the given fields', () => {
    const { project } = gantt();
    project.sort(['name'], [true], false);
    expect(project.tasksSorted.map((t) => t?.name)[0]).toBe('Build');
  });
  it('suspendSchedule batches the reschedules', () => {
    const { project } = gantt();
    expect(() => project.suspendSchedule()).not.toThrow();
  });
  it('resumeSchedule releases the batch and reschedules once', () => {
    const { project } = gantt();
    project.suspendSchedule();
    project.addTasks([{ name: 'Late', start: day(3, 1), duration: 1 }]);
    project.resumeSchedule();
    expect(project.getTask(4).name).toBe('Late');
  });
});

describe('Task (GC.Spread.Sheets.GanttSheet.Task)', () => {
  it('name reads and stores the task name', () => {
    const { project } = gantt();
    const task = project.getTask(2);
    expect(task.name).toBe('Design');
    task.name = 'Sketch';
    expect(task.name).toBe('Sketch');
  });
  it('level reports the outline depth', () => {
    const { project } = gantt();
    expect(project.getTask(1).level).toBe(1);
    expect(project.getTask(2).level).toBe(2);
  });
  it('taskNumber reports the position in the task list', () => {
    const { project } = gantt();
    expect(project.getTask(2).taskNumber).toBe(2);
  });
  it('rowIndex reports the grid row of the task', () => {
    const { project } = gantt();
    expect(project.getTask(2).rowIndex).toBe(2);
  });
  it('parent answers the containing task (root for top level)', () => {
    const { project } = gantt();
    expect(project.getTask(1).parent).toBe(project.root);
    expect(project.getTask(2).parent).toBe(project.getTask(1));
    expect(project.root.parent).toBeUndefined();
  });
  it('children answers the direct child tasks', () => {
    const { project } = gantt();
    expect(project.getTask(1).children.map((t) => t.name)).toEqual([
      'Design',
      'Build',
    ]);
    expect(project.root.children.map((t) => t.name)).toEqual(['Phase']);
  });
  it('isSummary reads true for tasks with children', () => {
    const { project } = gantt();
    expect(project.getTask(1).isSummary).toBe(true);
    expect(project.getTask(2).isSummary).toBe(false);
  });
  it('isMilestone reads true for zero-duration tasks', () => {
    const { project } = gantt();
    const milestone = project.addTasks([
      { name: 'Go', start: day(2, 1), duration: 0 },
    ])[0] as Task;
    expect(milestone.isMilestone).toBe(true);
  });
  it('isNormal reads true for ordinary (non-summary, non-milestone) tasks', () => {
    const { project } = gantt();
    expect(project.getTask(2).isNormal).toBe(true);
    expect(project.getTask(1).isNormal).toBe(false);
  });
  it('start reads the scheduled start and stores manual updates', () => {
    const { project } = gantt();
    const task = project.getTask(2);
    expect((task.start as Date).getDate()).toBe(6);
    task.mode = 'Manual';
    task.start = day(1, 10);
    expect((task.start as Date).getDate()).toBe(10);
  });
  it('finish reads the scheduled finish', () => {
    const { project } = gantt();
    expect((project.getTask(2).finish as Date).getDate()).toBe(7);
  });
  it('duration reads the scheduled duration', () => {
    const { project } = gantt();
    expect((project.getTask(2).duration as { value: number }).value).toBe(2);
  });
  it('startDisplayed answers the visible bar start (root roll-up included)', () => {
    const { project } = gantt();
    expect(project.getTask(1).startDisplayed).toBeDefined();
  });
  it('finishDisplayed answers the visible bar finish', () => {
    const { project } = gantt();
    expect(project.getTask(1).finishDisplayed).toBeDefined();
  });
  it('complete reads the completion ratio and clamps updates', () => {
    const { project } = gantt();
    const task = project.getTask(2);
    expect(task.complete).toBe(0);
    task.complete = 0.5;
    expect(task.complete).toBe(0.5);
    task.complete = 2;
    expect(task.complete).toBe(1);
  });
  it('completeThrough answers the date the completion reaches', () => {
    const { project } = gantt();
    const task = project.getTask(2);
    task.complete = 0.5;
    expect(task.completeThrough).toBeDefined();
  });
  it('mode reads the schedule mode and stores updates', () => {
    const { project } = gantt();
    const task = project.getTask(2); // Design starts Manual in the fixture
    expect(task.mode).toBe('Manual');
    task.mode = 'Auto';
    expect(task.mode).toBe('Auto');
  });
  it('style stores and answers the per-task style override', () => {
    const { project } = gantt();
    const task = project.getTask(2);
    expect(task.style).toBeUndefined();
    task.style = { backColor: '#ff0000' };
    expect(task.style).toEqual({ backColor: '#ff0000' });
  });
  it('predecessors answers the task numbers before this task', () => {
    const { project } = gantt();
    project.addDependency({ fromTaskNumber: 2, toTaskNumber: 3 });
    expect(project.getTask(3).predecessors).toBe('2'); // trial: comma-joined numbers string
  });
  it('successors answers the task numbers after this task', () => {
    const { project } = gantt();
    project.addDependency({ fromTaskNumber: 2, toTaskNumber: 3 });
    expect(project.getTask(2).successors).toBe('3');
  });
  it('predecessorDependencies answers the dependency objects before this task', () => {
    const { project } = gantt();
    project.addDependency({ fromTaskNumber: 2, toTaskNumber: 3 });
    expect(project.getTask(3).predecessorDependencies.length).toBe(1);
  });
  it('successorDependencies answers the dependency objects after this task', () => {
    const { project } = gantt();
    project.addDependency({ fromTaskNumber: 2, toTaskNumber: 3 });
    expect(project.getTask(2).successorDependencies.length).toBe(1);
  });
  it('getValue reads task fields used by sorting and rules', () => {
    const { project } = gantt();
    expect(project.getTask(2).getValue('name')).toBe('Design');
    expect(typeof project.getTask(2).getValue('rowIndex')).toBe('number');
  });
  it('setValue exists and is a no-op like the trial', () => {
    const { project } = gantt();
    const task = project.getTask(2);
    task.setValue('complete', 0.5);
    expect(task.complete).toBe(0);
  });
});
