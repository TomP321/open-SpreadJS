import { originalDeclarationDoc } from './contract-docs.ts';

/** Raccoglie la documentazione del modello di pianificazione e della configurazione del grafico Gantt. */
export function ganttContractDocs(): Map<string, string> {
  const sources = {
    'gantt/calendar.ts': [
      'Calendar',
      'CalendarSettings',
      'WorkWeek',
      'CustomWorkWeek',
    ],
    'gantt/collection.ts': ['Collection'],
    'gantt/dependency.ts': ['TaskDependency'],
    'gantt/mapping.ts': ['GanttMapping'],
    'gantt/appearance-styles.ts': [
      'GanttGridlines',
      'NonWorkingTimeStyle',
      'TaskbarLayout',
      'TimescaleTier',
    ],
    'gantt/appearance-timescale.ts': ['Timescale'],
    'gantt/taskbar-style-rule.ts': ['TaskbarStyleRule'],
    'gantt/project.ts': ['Project'],
    'gantt/task.ts': ['Task'],
    'gantt/sheet/index.ts': ['GanttSheet'],
    'generated/enums.ts': [
      'DayOfWeek',
      'GanttGridlineType',
      'TimescaleTierMode',
      'TimescaleUnit',
    ],
  };
  const docs = new Map<string, string>();
  for (const [file, names] of Object.entries(sources)) {
    for (const name of names) {
      const path = `GC.Spread.Sheets.GanttSheet.${name}`;
      docs.set(
        path,
        originalDeclarationDoc(
          file === 'generated/enums.ts' ? path : name,
          file,
        ),
      );
    }
  }
  return docs;
}
