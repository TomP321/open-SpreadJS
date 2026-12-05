import { CalendarSettings, type DurationUnit } from './calendar.ts';
import { formatDate, parseDate } from './mapping-date.ts';

export type Duration = { value: number; unit: DurationUnit; time: number };

/** Converte i campi delle attività collegati ai dati da e verso i valori visualizzati, usando le impostazioni di durata fornite. */
export class GanttMapping {
  constructor(private settings = new CalendarSettings()) {}
  formatBoolean(value: boolean): string {
    return value ? 'true' : 'false';
  }
  parseBoolean(value: unknown): boolean | null | undefined {
    if (value == null) return value;
    if (typeof value === 'string') {
      const lower = value.toLowerCase();
      if (lower === 'true') return true;
      if (lower === 'false') return false;
      return undefined;
    }
    return Boolean(value);
  }
  formatInt(value: number): string | undefined {
    return typeof value === 'number' && !Number.isNaN(value)
      ? String(value)
      : undefined;
  }
  parseInt(value: unknown): number | undefined {
    const result =
      typeof value === 'number' ? value : Number.parseInt(String(value), 10);
    return Number.isNaN(result) ? undefined : result;
  }
  formatMode(value: string): 'Auto' | 'Manual' | undefined {
    return this.parseMode(value);
  }
  parseMode(value: unknown): 'Auto' | 'Manual' | undefined {
    if (typeof value !== 'string') return undefined;
    const lower = value.toLowerCase();
    if (lower === 'auto') return 'Auto';
    if (lower === 'manual') return 'Manual';
    return undefined;
  }
  formatDuration(value: unknown): string {
    if (typeof value === 'string') return value;
    if (!value || typeof value !== 'object') return '';
    // Bound values can be partial durations; keep permissive property reads and coercion.
    const duration = value as Partial<Duration>;
    const units: DurationUnit[] = ['Minute', 'Hour', 'Day', 'Week', 'Month'];
    const index = Math.max(
      0,
      units.indexOf(duration.unit ?? this.settings.defaultDurationUnit),
    );
    const digits = Math.max(
      0,
      Math.round(this.settings.defaultDurationDecimalDigits),
    );
    const number =
      Math.round(Number(duration.value) * 10 ** digits) / 10 ** digits;
    const labels =
      number === 1 ? this.settings.unitLabels : this.settings.unitLabelsPlurals;
    return `${number} ${labels[index]}`;
  }
  /**
   * Interpreta una stringa che inizia con un numero e un'unità opzionale, un numero o un oggetto durata parziale.
   * Le unità testuali mancanti o sconosciute usano quella predefinita; il testo finale viene ignorato.
   * @returns {Duration | null} - Durata con tempo in millisecondi, o null se il valore non è interpretabile.
   */
  parseDuration(input: unknown): Duration | null {
    if (input == null) return null;
    let value: number | undefined;
    let unit = this.settings.defaultDurationUnit;
    let time: number | undefined;
    switch (typeof input) {
      case 'string': {
        const match = /^\s*(\d+(?:\.\d+)?|\.\d+)\s*([a-z]*)/i.exec(input);
        if (!match) return null;
        value = Number(match[1]);
        const suffix = match[2]!.toLowerCase();
        switch (true) {
          case /^(m|min|mins|minute|minutes)$/.test(suffix):
            unit = 'Minute';
            break;
          case /^(h|hr|hrs|hour|hours)$/.test(suffix):
            unit = 'Hour';
            break;
          case /^(w|wk|wks|week|weeks)$/.test(suffix):
            unit = 'Week';
            break;
          case /^(mo|mon|mons|month|months)$/.test(suffix):
            unit = 'Month';
            break;
        }
        break;
      }
      case 'number':
        value = input;
        break;
      case 'object': {
        // Preserve the existing partial-duration input semantics without stricter runtime validation.
        const duration = input as Partial<Duration>;
        unit = duration.unit ?? unit;
        value = duration.value;
        time = duration.time;
        break;
      }
      default:
        return null;
    }
    const factors: Record<DurationUnit, number> = {
      Minute: 60000,
      Hour: 3600000,
      Day: this.settings.hoursPerDay * 3600000,
      Week: this.settings.hoursPerWeek * 3600000,
      Month: this.settings.daysPerMonth * this.settings.hoursPerDay * 3600000,
    };
    const factor = factors[unit];
    if (!factor) return null;
    value = Math.max(0, value ?? (time === undefined ? 0 : time / factor));
    return { value, unit, time: value * factor };
  }
  formatDate(
    value: unknown,
    format = 'yyyy/mm/dd hh:mm',
    culture?: string,
  ): string | null {
    return formatDate(value, format, culture);
  }
  parseDate(
    value: unknown,
    format = 'yyyy/mm/dd hh:mm',
    culture?: string,
  ): Date | undefined {
    return parseDate(value, format, culture);
  }
}
