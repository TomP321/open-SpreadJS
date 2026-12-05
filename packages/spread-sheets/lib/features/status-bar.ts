import { type Workbook } from '../workbook.ts';
import { Events, type EventInfo, type ModelEvent } from '../events.ts';
import { controls, hostElement } from './control-registry.ts';
import { StatusItem } from './status-item.ts';
import { statusBarRender } from './status-bar-render.ts';
import { statusBarUpdate } from './status-bar-update.ts';

function defaultItemValue(name: string): string | number | undefined {
  switch (name) {
    case 'cellMode': return 'Ready';
    case 'progress': return 0;
    case 'zoomSlider': return 100;
    case 'zoomPanel': return '100%';
    default: return undefined;
  }
}

/**
 * Displays workbook selection summaries, editing mode, zoom and custom StatusItems below the grid.
 * Progress items are present but hidden; the core does not display calculation progress here.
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
  private editStarted = (_event: ModelEvent, info: EventInfo) => { this.mode = info.editMode === 'Enter' ? 'Enter' : 'Edit'; this.update(); };
  private editEnded = () => { this.mode = 'Ready'; this.update(); };
  constructor(host: HTMLElement, options?: { items?: StatusItem[] }) {
    this.host = hostElement(host); this.original = [...host.childNodes]; controls.set(host, this); this.view = document.createElement('div'); this.view.className = 'opensheets-status-bar'; this.host.replaceChildren(this.view);
    const defaultNames: Record<string, string> = { cellMode: 'Cell Mode', progress: 'Progress', average: 'Average', count: 'Count', numericalCount: 'Numerical Count', min: 'Min', max: 'Max', sum: 'Sum', zoomSlider: 'Zoom Slider', zoomPanel: 'Zoom' };
    this.items = options?.items ?? ['cellMode', 'progress', 'calcProgress', 'average', 'count', 'numericalCount', 'min', 'max', 'sum', 'zoomSlider', 'zoomPanel'].map(name => new StatusItem(name, { menuContent: defaultNames[name], align: name === 'cellMode' || name === 'progress' ? 'left' : 'right', visible: !['numericalCount', 'min', 'max'].includes(name), value: defaultItemValue(name) })); this.render();
  }
  private render(): void {
    statusBarRender(this);
  }
  /** Returns a shallow copy of the item list; each item remains live. */
  all(): StatusItem[] { return [...this.items]; }
  get(name: string): StatusItem | undefined { return this.items.find(item => item.name === name); }
  /** Inserts at a zero-based position, rejects duplicate names, binds the item if needed, and rebuilds the view. */
  add(item: StatusItem, position: number): boolean { if (this.get(item.name)) return false; this.items.splice(Math.max(0, position), 0, item); if (this.workbook) item.onBind(this.workbook); this.render(); return true; }
  /** Unbinds and disposes the named item; returns false if no item matches. */
  remove(name: string): boolean { const item = this.get(name); if (!item) return false; item.onUnbind(); item.onDispose(); this.items = this.items.filter(i => i !== item); return true; }
  /** Replaces any previous workbook binding and refreshes selection and zoom values. */
  bind(workbook: Workbook): void { this.unbind(); this.workbook = workbook; for (const event of [Events.SelectionChanged, Events.ActiveSheetChanged, Events.ValueChanged, Events.ViewZoomed]) workbook.bind(event, this.bound); workbook.bind('EditStarted', this.editStarted); workbook.bind(Events.EditEnded, this.editEnded); this.items.forEach(item => item.onBind(workbook)); this.update(); }
  /** Stops workbook subscriptions, resets edit mode and calls each item’s unbind hook. */
  unbind(): void { if (this.workbook) { for (const event of [Events.SelectionChanged, Events.ActiveSheetChanged, Events.ValueChanged, Events.ViewZoomed]) this.workbook.unbind(event, this.bound); this.workbook.unbind('EditStarted', this.editStarted); this.workbook.unbind(Events.EditEnded, this.editEnded); } this.mode = 'Ready'; this.items.forEach(item => item.onUnbind()); this.workbook = undefined; }
  /** Updates summaries of selected stored cells (finite numbers for numeric aggregates) and current zoom; summaries are hidden for a single value. */
  update(): void {
    statusBarUpdate(this);
  }
  /** Unbinds the workbook, disposes items, restores original children and unregisters the host. */
  dispose(): void { this.unbind(); this.items.forEach(item => item.onDispose()); this.host.replaceChildren(...this.original); controls.delete(this.host); }
}
