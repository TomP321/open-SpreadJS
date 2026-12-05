/**
 * `pivotTable.views` — `GC.Spread.Pivot.PivotTable.PivotTableViewManager`
 * (TASK 42 item 3). Names must match the d.ts: add/save/remove/get/all/apply.
 * The trial stores the views on the pivot table and writes them into the
 * sheet JSON `pivotTables[].views` entry.
 */
import type { IPivotTableView, ISerializeInfo } from './types.ts';

/**
 * Snapshot con nome della configurazione di una pivot, accessibili tramite `pivot.views`.
 * Il salvataggio sostituisce uno snapshot con lo stesso nome; l'applicazione ripristina le
 * impostazioni salvate invece di creare una copia dei dati sorgente.
 * @example
 * pivot.views.save('Overview');
 * pivot.views.apply('Overview');
 */
export class PivotTableViewManager {
  private list: IPivotTableView[] = [];

  constructor(
    private applyCallback: (config: ISerializeInfo) => void,
    private saveCallback: () => ISerializeInfo,
  ) {}

  /** @internal used by the sheet JSON writer. */
  _list(): IPivotTableView[] {
    return this.list.slice();
  }

  /** @internal used by the sheet JSON reader. */
  _restore(views: unknown): void {
    // The reader only filters non-objects; legacy view objects are not validated further.
    this.list = Array.isArray(views)
      ? (views.filter(
          (view) => view && typeof view === 'object',
        ) as IPivotTableView[])
      : [];
  }

  /** Registra la configurazione fornita; rifiuta nomi vuoti o duplicati (con distinzione tra maiuscole e minuscole). */
  add(view: IPivotTableView): boolean {
    if (!view || typeof view.name !== 'string' || !view.name) return false;
    if (this.get(view.name)) return false;
    this.list.push({ name: view.name, config: view.config });
    return true;
  }

  /** Salva le impostazioni correnti sostituendo una vista con lo stesso nome; restituisce false per un nome vuoto. */
  save(name: string): boolean {
    if (!name) return false;
    const config = this.saveCallback();
    const existing = this.get(name);
    if (existing) {
      existing.config = config;
      return true;
    }
    this.list.push({ name: String(name), config });
    return true;
  }

  remove(name: string): void {
    this.list = this.list.filter((view) => view.name !== name);
  }

  get(name: string): IPivotTableView | undefined {
    return this.list.find((view) => view.name === name);
  }

  /** Restituisce una copia superficiale dell'elenco delle viste, non una copia delle singole configurazioni. */
  all(): IPivotTableView[] {
    return this.list.slice();
  }

  /** Ripristina la configurazione per nome; ignora le viste inesistenti senza segnalare errori. */
  apply(name: string): void {
    const view = this.get(name);
    if (!view || !view.config) return;
    this.applyCallback(view.config);
  }
}
