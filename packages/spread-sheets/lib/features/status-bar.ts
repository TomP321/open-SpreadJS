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
  all(): StatusItem[] { return [...this.items]; }
  get(name: string): StatusItem | undefined { return this.items.find(item => item.name === name); }
  add(item: StatusItem, position: number): boolean { if (this.get(item.name)) return false; this.items.splice(Math.max(0, position), 0, item); if (this.workbook) item.onBind(this.workbook); this.render(); return true; }
  remove(name: string): boolean { const item = this.get(name); if (!item) return false; item.onUnbind(); item.onDispose(); this.items = this.items.filter(i => i !== item); return true; }
  bind(workbook: Workbook): void { this.unbind(); this.workbook = workbook; for (const event of [Events.SelectionChanged, Events.ActiveSheetChanged, Events.ValueChanged, Events.ViewZoomed]) workbook.bind(event, this.bound); workbook.bind('EditStarted', this.editStarted); workbook.bind(Events.EditEnded, this.editEnded); this.items.forEach(item => item.onBind(workbook)); this.update(); }
  unbind(): void { if (this.workbook) { for (const event of [Events.SelectionChanged, Events.ActiveSheetChanged, Events.ValueChanged, Events.ViewZoomed]) this.workbook.unbind(event, this.bound); this.workbook.unbind('EditStarted', this.editStarted); this.workbook.unbind(Events.EditEnded, this.editEnded); } this.mode = 'Ready'; this.items.forEach(item => item.onUnbind()); this.workbook = undefined; }
  update(): void {
    statusBarUpdate(this);
  }
  dispose(): void { this.unbind(); this.items.forEach(item => item.onDispose()); this.host.replaceChildren(...this.original); controls.delete(this.host); }
}
