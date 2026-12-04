import type { PivotTable } from './pivot-table.ts';
import type { PivotDataType } from './types.ts';
import type { PanelField } from './panel-model.ts';

/** Internal view of the panel state; the public class retains its private members. */
export interface PanelState {
  pivot: PivotTable | null;
  host: HTMLElement;
  root: HTMLElement | null;
  visibility: number;
  layout: number;
  deferred: boolean;
  dirty: boolean;
  search: string;
  dragging: { name: string; from: number } | null;
  holds: number;
  fields(): PanelField[];
  render(): void;
  fieldsSection(fields: PanelField[]): HTMLElement;
  fieldItem(field: PanelField): HTMLElement;
  refreshFieldList(section: HTMLElement, fields: PanelField[]): void;
  areasSection(fields: PanelField[]): HTMLElement;
  areaItem(field: PanelField, areaType: number): HTMLElement;
  placeField(sourceName: string, dataType: PivotDataType, area?: number): void;
  viewsSection(): HTMLElement;
  change(run: () => void): void;
  releaseHolds(): void;
}
