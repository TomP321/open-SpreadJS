export type Time = { hour: number; minute: number };
export type WorkDay = { start: Time; end: Time }[];
export type DurationUnit = 'Month' | 'Week' | 'Day' | 'Hour' | 'Minute';
import { instanceProperties } from '../not-implemented.ts';

/** Fattori di conversione delle durate e orari locali predefiniti usati da un progetto e dal suo mapping. */
export class CalendarSettings {
  daysPerMonth = 20;
  defaultDurationDecimalDigits = 3;
  defaultDurationUnit: DurationUnit = 'Day';
  defaultFinishTime = { hour: 17, minute: 0 };
  defaultStartTime = { hour: 8, minute: 0 };
  hoursPerDay = 8;
  hoursPerWeek = 40;
  unitLabels = ['min', 'hr', 'day', 'wk', 'mon', 'yr'];
  unitLabelsPlurals = ['mins', 'hrs', 'days', 'wks', 'mons', 'yrs'];
  /** Metadato del primo giorno della settimana (domenica = 0); il grafico continua a posizionare le tacche settimanali di domenica. */
  weekStartOn = 0;
}

// TASK 102: declared data properties; every instance stores its own settings object.
instanceProperties(
  CalendarSettings,
  'daysPerMonth',
  'defaultDurationDecimalDigits',
  'defaultDurationUnit',
  'defaultFinishTime',
  'defaultStartTime',
  'hoursPerDay',
  'hoursPerWeek',
  'unitLabels',
  'unitLabelsPlurals',
  'weekStartOn',
);

/** Sette array di intervalli lavorativi in ora locale, indicizzati da domenica (0) a sabato (6). */
export class WorkWeek {
  constructor(private workDays: WorkDay[]) {
    if (workDays.length !== 7) throw new Error('invalidWorkDays');
  }
  /** Restituisce l'array effettivo degli intervalli del giorno della settimana, con indice a partire da 0. */
  getWorkDay(index: number): WorkDay {
    return this.workDays[index];
  }
}
/** Sostituisce la settimana ordinaria per le mezzanotti locali nell'intervallo semiaperto [start, finish). */
export class CustomWorkWeek extends WorkWeek {
  declare start: Date;
  declare finish: Date;
  constructor(workDays: WorkDay[], start: Date, finish: Date) {
    super(workDays);
    Object.defineProperties(this, {
      start: { value: start, writable: true, enumerable: true },
      finish: { value: finish, writable: true, enumerable: true },
    });
    this.start = start;
    this.finish = finish;
  }
}
// TASK 102: declared data properties; the prototype carries the standard lazy accessors so the
// member descriptors exist even when a subclass instance cannot be constructed from empty args.
instanceProperties(CustomWorkWeek, 'start', 'finish');
const interval = (start: number, end: number) => ({
  start: { hour: start, minute: 0 },
  end: { hour: end, minute: 0 },
});
const standardDays = (): WorkDay[] =>
  Array.from({ length: 7 }, (_, day) =>
    day === 0 || day === 6 ? [] : [interval(8, 12), interval(13, 17)],
  );
const nightDays = (): WorkDay[] => [
  [],
  [interval(23, 24)],
  ...Array.from({ length: 4 }, () => [
    interval(0, 3),
    interval(4, 8),
    interval(23, 24),
  ]),
  [interval(0, 3), interval(4, 8)],
];
/**
 * Calendario lavorativo con una settimana predefinita ed eccezioni per data; prevale la prima eccezione corrispondente.
 * Copia un preset condiviso prima di modificarlo, per non cambiare il calendario usato da altri consumer.
 */
export class Calendar {
  static standard = new Calendar('Standard', new WorkWeek(standardDays()));
  static hours24 = new Calendar(
    '24 Hours',
    new WorkWeek(Array.from({ length: 7 }, () => [interval(0, 24)])),
  );
  static nightShift = new Calendar('Night Shift', new WorkWeek(nightDays()));
  // TASK 102: `name` is a declared data property; standard lazy prototype accessor, instances
  // store the value their constructor was given (shadowing it).
  declare name: string;
  defaultWorkWeek: WorkWeek;
  customWorkWeeks: CustomWorkWeek[];
  constructor(
    name: string,
    defaultWorkWeek = new WorkWeek(standardDays()),
    customWorkWeeks: CustomWorkWeek[] = [],
  ) {
    Object.defineProperties(this, {
      defaultWorkWeek: {
        value: defaultWorkWeek,
        writable: true,
        enumerable: true,
      },
      customWorkWeeks: {
        value: customWorkWeeks,
        writable: true,
        enumerable: true,
      },
    });
    this.defaultWorkWeek = defaultWorkWeek;
    this.customWorkWeeks = customWorkWeeks;
    if (name !== undefined) this.name = name;
  }
  /** Copia gli oggetti degli intervalli e le date delle eccezioni in un calendario indipendente. */
  copyTo(newName: string): Calendar {
    const copyDays = (week: WorkWeek) =>
      Array.from({ length: 7 }, (_, i) =>
        week
          .getWorkDay(i)
          .map((time) => ({ start: { ...time.start }, end: { ...time.end } })),
      );
    return new Calendar(
      newName,
      new WorkWeek(copyDays(this.defaultWorkWeek)),
      this.customWorkWeeks.map(
        (week) =>
          new CustomWorkWeek(
            copyDays(week),
            new Date(week.start),
            new Date(week.finish),
          ),
      ),
    );
  }
}
instanceProperties(Calendar, 'name', 'defaultWorkWeek', 'customWorkWeeks');
