import type { TableSheet } from '../../tablesheet/index.ts';
import { Project } from '../project.ts';
import { GanttGridlines } from '../appearance.ts';
import type { GanttColumn } from './types.ts';
import type { GanttSheet } from './index.ts';

export function upgradeGanttSheet(sheet: TableSheet, section: Record<string, unknown>, prototype: GanttSheet): void {
  Object.setPrototypeOf(sheet, prototype);
  // `gridlines` and `_isGanttSheet` are declared data properties: their prototype
  // descriptors are the coverage stubs, and normal construction shadows them with own
  // class fields. Mirror that here with own enumerable fields so the stub never fires.
  const defineOwn = (name: string, value: unknown): void => {
    Object.defineProperty(sheet, name, { value, writable: true, enumerable: true, configurable: true });
  };
  defineOwn('_isGanttSheet', true);
  defineOwn('projectValue', new Project(sheet.name()));
  (sheet as unknown as { projectValue: Project }).projectValue.timescale._onChange = () => sheet._invalidate();
  defineOwn('progressLine', undefined);
  defineOwn('ganttOptions', {});
  defineOwn('columnsValue', [] as GanttColumn[]);
  defineOwn('gridlines', new GanttGridlines());
  defineOwn('gridRows', -1);
  defineOwn('_taskbarColumnWidth', 452);
  defineOwn('_pendingGanttSection', section);
}
