import type { IRibbonPanel } from '../types.ts';
import { chartDesignGroups } from './chart-groups.ts';
import { formulaSparklineGroups, sparklineGroups } from './sparkline-groups.ts';
import { tableDesignGroups } from './table-groups.ts';

/** The contextual tabs TASK 74 adds, in the trial's ribbon order. */
export const contextualTabs: IRibbonPanel[] = [
  {
    id: 'tableDesign',
    text: 'Table Design',
    buttonGroups: tableDesignGroups,
    contextual: true,
  },
  {
    id: 'chartDesign',
    text: 'Chart Design',
    buttonGroups: chartDesignGroups,
    contextual: true,
  },
  {
    id: 'formulaSparkLineDesign',
    text: 'Sparkline',
    buttonGroups: formulaSparklineGroups,
    contextual: true,
  },
  {
    id: 'sparkLineDesign',
    text: 'Sparkline',
    buttonGroups: sparklineGroups,
    contextual: true,
  },
];
