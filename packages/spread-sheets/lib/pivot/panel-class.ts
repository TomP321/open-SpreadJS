import type { PivotTable } from './pivot-table.ts';
import type { PivotDataType } from './types.ts';
import { PanelSection, PanelLayout, type PanelField } from './panel-model.ts';
import { installPanelMethods } from './panel-methods.ts';

export class PivotPanel {
  private static readonly byHost = new Map<HTMLElement, PivotPanel>();

  /** Trial contract: find the panel instance hosted by an element/id/selector. */
  static findControl(host: HTMLElement | string): PivotPanel {
    let element: HTMLElement | null = null;
    if (typeof host === 'string')
      element = document.getElementById(host) ?? document.querySelector<HTMLElement>(host);
    else element = host;
    const panel = element ? PivotPanel.byHost.get(element) : undefined;
    // The public signature is non-nullable; an unregistered host still yields undefined.
    return panel as PivotPanel;
  }

  private nameValue: string;
  private pivot: PivotTable | null;
  private host: HTMLElement;
  private root: HTMLElement | null = null;
  private visibility = PanelSection.fields + PanelSection.area + PanelSection.viewList;
  private layout = PanelLayout.stack;
  private deferred = false;
  private dirty = false;
  private search = '';
  private dragging: { name: string; from: number } | null = null;

  constructor(name: string, pivotTable: PivotTable, host: HTMLElement) {
    this.nameValue = String(name ?? '');
    this.pivot = pivotTable ?? null;
    this.host = host;
    pivotTable?._panelInstances?.add(this);
    this.render();
  }

  /** @internal trial surface: the panel keeps its host element. */
  name(): string { return this.nameValue; }

  panelLayout(value?: number): number | void {
    if (value === undefined) return this.layout;
    if (value !== PanelLayout.stack && value !== PanelLayout.flow) return;
    this.layout = value;
    // Only the CSS class switches; no re-render (the trial keeps the DOM).
    const panel = this.root?.querySelector<HTMLElement>('.gc-panel');
    panel?.classList.toggle('gc-panel-flow', this.layout === PanelLayout.flow);
    panel?.classList.toggle('gc-panel-stack', this.layout === PanelLayout.stack);
  }

  sectionVisibility(value?: number): number | void {
    if (value === undefined) return this.visibility;
    this.visibility = Number(value) | 0;
    this.render();
  }

  attach(pivotTable: PivotTable): void {
    this.pivot = pivotTable;
    // Keep a back-reference so the pivot re-renders the panel when its model
    // changes outside the panel (dialog renames, subtotal changes, ribbon commands).
    pivotTable._panelInstances?.add(this);
    this.render();
  }

  /** @internal called by the pivot after every model change (`_apply`). */
  _onModelChanged(): void {
    if (this.root && this.pivot) this.render();
  }

  detach(): void {
    this.pivot?._panelInstances?.delete(this);
    this.root?.remove();
    this.root = null;
  }

  destroy(): void {
    this.detach();
    PivotPanel.byHost.delete(this.host);
    this.pivot = null;
  }

  /** @internal the panel's outermost element (null after detach). */
  _element(): HTMLElement | null { return this.root; }

  declare private fields: () => PanelField[];
  declare private render: () => void;
  declare private fieldsSection: (fields: PanelField[]) => HTMLElement;
  declare private fieldItem: (field: PanelField) => HTMLElement;
  declare private refreshFieldList: (section: HTMLElement, fields: PanelField[]) => void;
  declare private areasSection: (fields: PanelField[]) => HTMLElement;
  declare private areaItem: (field: PanelField, areaType: number) => HTMLElement;
  declare private placeField: (sourceName: string, dataType: PivotDataType, area?: number) => void;
  declare private viewsSection: () => HTMLElement;
  declare private change: (run: () => void) => void;
  declare private releaseHolds: () => void;

  private holds = 0;
}

installPanelMethods(PivotPanel.prototype);
