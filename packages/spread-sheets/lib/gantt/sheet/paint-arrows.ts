import type { Project, Task } from '../project.ts';
import type { GanttChartTask } from '../view/chart.ts';
import type { GanttArrow } from '../view/arrows.ts';

export function chartArrows(
  project: Project,
  tasks: GanttChartTask[],
): GanttArrow[] {
  // Dependency connectors between the visible task rows (painted under the taskbars).
  const rowIndex = new Map<Task, number>();
  for (const { task, row } of tasks) rowIndex.set(task, row);
  const arrows: GanttArrow[] = [];
  for (const dependency of project.dependencies) {
    const fromRow = rowIndex.get(dependency.from);
    const toRow = rowIndex.get(dependency.to);
    if (fromRow !== undefined && toRow !== undefined)
      arrows.push({ dependency, fromRow, toRow });
  }
  return arrows;
}
