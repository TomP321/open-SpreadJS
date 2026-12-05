import { instanceProperties } from '../not-implemented.ts';

/**
 * Stili delle linee del grafico, distinti per indicatore di data, fascia di riga o fascia della scala temporale.
 * @remarks Vengono disegnate solo le linee della data corrente e delle righe; le altre voci sono conservate come metadati.
 * Le linee della data corrente rispettano il motivo vuoto, mentre quelle delle righe dipendono dal colore.
 */
export class GanttGridlines {
  bottomTierColumn = { lineColor: '', lineType: 0 };
  currentDate = { lineColor: '#8BBF8A', lineType: 1 };
  ganttRows = { lineColor: 'transparent', lineType: 1 };
  middleTierColumn = { lineColor: '#FFFFFF', lineType: 1 };
  projectFinish = { lineColor: '#808080', lineType: 4 };
  projectStart = { lineColor: '#808080', lineType: 4 };
  declare statusDate: { lineColor: string; lineType: number } | undefined;
  topTierColumn = { lineColor: '', lineType: 0 };
}
// TASK 102: `statusDate` is a declared data property with no default line (the trial draws it
// only after the project has a status date): prototype accessor, instance stores the value.
instanceProperties(
  GanttGridlines,
  'statusDate',
  'bottomTierColumn',
  'currentDate',
  'ganttRows',
  'middleTierColumn',
  'projectFinish',
  'projectStart',
  'topTierColumn',
);
/** Sfondo dei fine settimana. @remarks Il renderer usa color e drawMode; pattern è un metadato e le settimane lavorative personalizzate non modificano lo sfondo. */
export class NonWorkingTimeStyle {
  color = '#F7F7F7';
  drawMode: 'Behind' | 'None' = 'Behind';
  pattern = 'solidFill';
}
// TASK 102: declared data properties; instances store the values their initializers set.
instanceProperties(NonWorkingTimeStyle, 'color', 'drawMode', 'pattern');
/** Preferenze di aspetto delle barre delle attività. @remarks Vengono conservate e serializzate; il renderer e il tooltip attuali usano layout e formattazione fissi. */
export class TaskbarLayout {
  barHeight = 12;
  barTextDateFormat = 'yyyy/mm/dd hh:mm';
  linkLineMode: 'noLinks' | 'toEnd' | 'toTop' = 'toTop';
  roundBarsToWholeDays = true;
  tipDateFormat = 'yyyy/mm/dd hh:mm';
}
instanceProperties(
  TaskbarLayout,
  'barHeight',
  'barTextDateFormat',
  'linkLineMode',
  'roundBarsToWholeDays',
  'tipDateFormat',
);
/** Impostazioni di una fascia di etichette del calendario: raggruppamento delle tacche, allineamento delle etichette e formattazione del testo. */
export class TimescaleTier {
  count = 1;
  /** Formato della data o callback; solo i formati stringa vengono mantenuti nel JSON. La callback attualmente riceve null per il progetto. */
  declare formatter:
    string | ((date: Date, project: unknown) => string) | undefined;
  labelAlign: 'Left' | 'Center' | 'Right' = 'Left';
  showTickLines = true;
  /** Unità delle tacche del calendario; ore e minuti usano comunque i confini delle colonne dei giorni. */
  declare unit: number | undefined;
}
// TASK 102: `formatter`/`unit` are declared data properties; a standalone tier starts without
// either (the owning Timescale assigns `unit`), so both live behind the standard lazy
// prototype accessor and instances store whatever value they are given.
instanceProperties(
  TimescaleTier,
  'formatter',
  'unit',
  'count',
  'labelAlign',
  'showTickLines',
);
