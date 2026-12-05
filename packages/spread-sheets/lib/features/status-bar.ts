import { type Workbook } from '../workbook.ts';
import { Events, type EventInfo, type ModelEvent } from '../events.ts';
import { controls, hostElement } from './control-registry.ts';
import { StatusItem } from './status-item.ts';
import { statusBarRender } from './status-bar-render.ts';
import { statusBarUpdate } from './status-bar-update.ts';

function defaultItemValue(name: string): string | number | undefined {
  switch (name) {
    case 'cellMode':
      return 'Ready';
    case 'progress':
      return 0;
    case 'zoomSlider':
      return 100;
    case 'zoomPanel':
      return '100%';
    default:
      return undefined;
  }
}

/**
 * Visualizza sotto la griglia i riepiloghi della selezione nel workbook, la modalità di modifica, lo zoom e gli StatusItem personalizzati.
 * Gli elementi di avanzamento sono presenti ma nascosti; il core non mostra qui l'avanzamento del calcolo.
 * @example
 * const bar = new GC.Spread.Sheets.StatusBar.StatusBar(host);
 * bar.bind(workbook);
 * bar.update();
 */
export class StatusBar {
  private items: StatusItem[];
  private workbook?: Workbook;
  private host: HTMLElement;
  private view: HTMLElement;
  private original: Node[];
  private bound = () => this.update();
  private mode: 'Ready' | 'Enter' | 'Edit' = 'Ready';
  private editStarted = (_event: ModelEvent, info: EventInfo) => {
    this.mode = info.editMode === 'Enter' ? 'Enter' : 'Edit';
    this.update();
  };
  private editEnded = () => {
    this.mode = 'Ready';
    this.update();
  };
  constructor(host: HTMLElement, options?: { items?: StatusItem[] }) {
    this.host = hostElement(host);
    this.original = [...host.childNodes];
    controls.set(host, this);
    this.view = document.createElement('div');
    this.view.className = 'sheetsmith-status-bar';
    this.host.replaceChildren(this.view);
    const defaultNames: Record<string, string> = {
      cellMode: 'Cell Mode',
      progress: 'Progress',
      average: 'Average',
      count: 'Count',
      numericalCount: 'Numerical Count',
      min: 'Min',
      max: 'Max',
      sum: 'Sum',
      zoomSlider: 'Zoom Slider',
      zoomPanel: 'Zoom',
    };
    this.items =
      options?.items ??
      [
        'cellMode',
        'progress',
        'calcProgress',
        'average',
        'count',
        'numericalCount',
        'min',
        'max',
        'sum',
        'zoomSlider',
        'zoomPanel',
      ].map(
        (name) =>
          new StatusItem(name, {
            menuContent: defaultNames[name],
            align:
              name === 'cellMode' || name === 'progress' ? 'left' : 'right',
            visible: !['numericalCount', 'min', 'max'].includes(name),
            value: defaultItemValue(name),
          }),
      );
    this.render();
  }
  private render(): void {
    statusBarRender(this);
  }
  /** Restituisce una copia superficiale della lista degli elementi; ogni elemento resta attivo. */
  all(): StatusItem[] {
    return [...this.items];
  }
  get(name: string): StatusItem | undefined {
    return this.items.find((item) => item.name === name);
  }
  /** Inserisce un elemento in una posizione con indice a partire da zero, rifiuta nomi duplicati, associa l'elemento se necessario e ricostruisce la vista. */
  add(item: StatusItem, position: number): boolean {
    if (this.get(item.name)) return false;
    this.items.splice(Math.max(0, position), 0, item);
    if (this.workbook) item.onBind(this.workbook);
    this.render();
    return true;
  }
  /** Scollega e rilascia l'elemento con il nome indicato; restituisce false se non trova corrispondenze. */
  remove(name: string): boolean {
    const item = this.get(name);
    if (!item) return false;
    item.onUnbind();
    item.onDispose();
    this.items = this.items.filter((i) => i !== item);
    return true;
  }
  /** Sostituisce qualsiasi associazione precedente al workbook e aggiorna i valori della selezione e dello zoom. */
  bind(workbook: Workbook): void {
    this.unbind();
    this.workbook = workbook;
    for (const event of [
      Events.SelectionChanged,
      Events.ActiveSheetChanged,
      Events.ValueChanged,
      Events.ViewZoomed,
    ])
      workbook.bind(event, this.bound);
    workbook.bind('EditStarted', this.editStarted);
    workbook.bind(Events.EditEnded, this.editEnded);
    this.items.forEach((item) => item.onBind(workbook));
    this.update();
  }
  /** Interrompe le sottoscrizioni al workbook, reimposta la modalità di modifica e chiama l'hook unbind di ogni elemento. */
  unbind(): void {
    if (this.workbook) {
      for (const event of [
        Events.SelectionChanged,
        Events.ActiveSheetChanged,
        Events.ValueChanged,
        Events.ViewZoomed,
      ])
        this.workbook.unbind(event, this.bound);
      this.workbook.unbind('EditStarted', this.editStarted);
      this.workbook.unbind(Events.EditEnded, this.editEnded);
    }
    this.mode = 'Ready';
    this.items.forEach((item) => item.onUnbind());
    this.workbook = undefined;
  }
  /** Aggiorna i riepiloghi delle celle memorizzate selezionate (numeri finiti per gli aggregati numerici) e lo zoom corrente; i riepiloghi sono nascosti quando c'è un solo valore. */
  update(): void {
    statusBarUpdate(this);
  }
  /** Scollega il workbook, rilascia gli elementi, ripristina i figli originali e rimuove l'host dal registro. */
  dispose(): void {
    this.unbind();
    this.items.forEach((item) => item.onDispose());
    this.host.replaceChildren(...this.original);
    controls.delete(this.host);
  }
}
