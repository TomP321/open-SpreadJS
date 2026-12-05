import { expect, it } from 'vitest';
import * as GC from '@mescius/spread-sheets';
import * as ganttAddon from '@sheetsmith/spread-sheets-ganttsheet';

const { Workbook, SheetType, GanttSheet } = GC.Spread.Sheets;

it('binds project tasks to a Gantt tab through the public package entry', async () => {
  expect(Object.keys(ganttAddon)).toEqual([]);
  const workbook = new Workbook(undefined, { sheetCount: 0 });
  try {
    const table = workbook.dataManager().addTable('plan', {
      data: [
        { name: 'Design', duration: '2d' },
        { name: 'Build', duration: '1w' },
      ],
      schema: {
        columns: {
          name: { dataType: 'string' },
          duration: { dataType: 'string' },
        },
      },
    });
    const view = table.addView('tasks', ['name', 'duration']);
    await view.fetch();

    const sheet: unknown = workbook.addSheetTab(
      0,
      'Plan',
      SheetType.ganttSheet,
    );
    expect(sheet).toBeInstanceOf(GanttSheet.GanttSheet);
    if (!(sheet instanceof GanttSheet.GanttSheet)) {
      throw new Error('Expected a Gantt sheet');
    }

    // Grid dimensions exist at runtime but are not declared on the public GanttSheet type.
    // Narrow the runtime methods without changing the contract or the grid assertions.
    if (
      !('getRowCount' in sheet) ||
      typeof sheet.getRowCount !== 'function' ||
      !('getColumnCount' in sheet) ||
      typeof sheet.getColumnCount !== 'function'
    ) {
      throw new Error('Expected grid dimension methods');
    }

    expect(sheet.project.count).toBe(1);
    expect(sheet.getRowCount()).toBe(0);
    expect(sheet.getColumnCount()).toBe(0);
    sheet.bindGanttView(view);
    expect(sheet.project.count).toBe(3);
    expect(sheet.getRowCount()).toBe(3);
    expect(sheet.getTaskByRow(0)).toBe(sheet.project.root);
    expect(sheet.getTaskByRow(1).name).toBe('Design');
    expect(sheet.getTaskByRow(2).name).toBe('Build');
    expect(sheet.getTaskByRow(2).duration).toMatchObject({
      value: 1,
      unit: 'Week',
    });
    expect(sheet.project.getTask(1).duration).toMatchObject({
      value: 2,
      unit: 'Day',
    });
  } finally {
    workbook.destroy();
  }
});
