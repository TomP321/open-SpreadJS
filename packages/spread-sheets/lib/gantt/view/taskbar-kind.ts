import type { Task } from '../project.ts';

/** Which trial built-in rule paints this task. */
export type GanttBarKind =
  | 'projectSummary'
  | 'summary'
  | 'milestone'
  | 'manualMilestone'
  | 'manual'
  | 'task';

export function ganttBarKind(task: Task): GanttBarKind {
  if (task.taskNumber === 0) return 'projectSummary';
  if (task.isSummary) return 'summary';
  if (task.isMilestone)
    return task.mode === 'Manual' ? 'manualMilestone' : 'milestone';
  return task.mode === 'Manual' ? 'manual' : 'task';
}
