import type { JsonRecord } from './types.ts';
import type { ChartLike } from './series-model.ts';
import { groupsOf, flattenSeries } from './series-model.ts';
import { reindexOrders, targetGroup } from './series-group.ts';
import { applySeriesOptions } from './series-options.ts';

/**
 * Modifica le serie del grafico nei gruppi per tipo di grafico e asse. Gli indici si riferiscono
 * all’ordine di visualizzazione a partire da zero, non all’identificatore persistente di creazione.
 * @example
 * chart.series().set(0, { name: 'Sheet1!A1', yValues: 'Sheet1!A2:A5' });
 */
export class SeriesCollection {
  constructor(private chart: ChartLike) {}

  /** Aggiunge una o più serie, creando ove necessario gruppi per tipo di grafico e asse. Le modifiche manuali possono invalidare i getter dell’intervallo e del tipo di grafico. */
  add(seriesOrList: JsonRecord | JsonRecord[]): void {
    const list = Array.isArray(seriesOrList) ? seriesOrList : [seriesOrList];
    let nextIdx =
      flattenSeries(this.chart).reduce(
        (max, item) => Math.max(max, Number(item.ser.idx ?? -1)),
        -1,
      ) + 1;
    for (const options of list) {
      const chartType = Number(options?.chartType ?? this.chart.chartType());
      const axisGroup = Number(options?.axisGroup ?? 0);
      const groupBefore = groupsOf(this.chart).length;
      const group = targetGroup(this.chart, chartType, axisGroup);
      const created = this.chart._buildSeries(
        chartType,
        [toSeriesRef(options)],
        nextIdx,
        false,
      );
      const ser = created[0];
      if (
        options &&
        Object.prototype.hasOwnProperty.call(options, 'name') &&
        ser.tx
      )
        ser.tx = { strRef: { f: String(options.name ?? '') } };
      applySeriesOptions(this.chart, group, ser, options ?? {});
      group.ser.push(ser);
      nextIdx += 1;
      this.chart._markSeriesOp(
        groupsOf(this.chart).length > groupBefore ? 'add-new-group' : 'add',
      );
    }
    this.chart._markSeriesManual();
    this.chart._changed();
  }

  /** Restituisce un descrittore pubblico della serie, null per un indice d’ordine sconosciuto, oppure tutti i descrittori se omesso. */
  get(index?: number): JsonRecord | JsonRecord[] | null | undefined {
    const flat = flattenSeries(this.chart);
    if (index === undefined)
      return flat.map((item) => this.chart._seriesView(item.group, item.ser));
    const item = flat.find(
      (entry, position) =>
        Number(entry.ser.order ?? position) === Number(index),
    );
    if (!item) return null;
    return this.chart._seriesView(item.group, item.ser);
  }

  /** Rimuove una serie per ordine di visualizzazione, elimina i gruppi vuoti e ricalcola gli indici di quelli rimanenti; ignora gli indici sconosciuti. */
  remove(index: number): void {
    const flat = flattenSeries(this.chart);
    const item = flat.find(
      (entry, position) =>
        Number(entry.ser.order ?? position) === Number(index),
    );
    if (!item) return;
    const list: JsonRecord[] = item.group.ser;
    list.splice(list.indexOf(item.ser), 1);
    if (!list.length) {
      const groups = groupsOf(this.chart);
      groups.splice(groups.indexOf(item.group), 1);
    }
    reindexOrders(this.chart);
    this.chart._markSeriesManual();
    this.chart._markSeriesOp('remove');
    this.chart._changed();
  }

  /** Aggiorna direttamente la serie corrispondente. Le modifiche ai riferimenti possono invalidare chart.dataRange(); ignora le serie mancanti. */
  set(index: number, series: JsonRecord): void {
    const flat = flattenSeries(this.chart);
    const item = flat.find(
      (entry, position) =>
        Number(entry.ser.order ?? position) === Number(index),
    );
    if (!item || !series) return;
    applySeriesOptions(this.chart, item.group, item.ser, series);
    this.chart._markSeriesManual();
    // Only ref-carrying sets break the trial's internal dataRange cache.
    const touchesRefs =
      series.name !== undefined ||
      series.xValues !== undefined ||
      series.yValues !== undefined;
    if (touchesRefs) this.chart._markSeriesOp('set');
    this.chart._changed();
  }

  /** Restituisce i descrittori pubblici nell’ordine dei gruppi appiattito; usa set() invece di modificare un descrittore restituito. */
  all(): JsonRecord[] {
    return flattenSeries(this.chart).map((entry) =>
      this.chart._seriesView(entry.group, entry.ser),
    );
  }
}

function toSeriesRef(options: JsonRecord): {
  name: string;
  category: string;
  value: string;
} {
  return {
    name: String(options?.name ?? ''),
    category: String(options?.xValues ?? ''),
    value: String(options?.yValues ?? ''),
  };
}

export type { ChartLike } from './series-model.ts';
export { groupsOf, flattenSeries, axisGroupOf } from './series-model.ts';
export { groupPublicType } from './series-type.ts';
export { seriesGetter } from './series-getter.ts';
export { applySeriesOptions } from './series-options.ts';
