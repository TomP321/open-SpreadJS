import type { TableSheet } from './index.ts';
import { Workbook } from '../workbook.ts';
import { clearWorkbookHost } from '../features/controls.ts';
import type {
  PanelOptions,
  ViewColumn,
  SummaryField,
  GroupEntry,
} from './panel-types.ts';
import { panelState } from './panel-state.ts';
import { build, layout } from './panel-build.ts';
import { createMini } from './panel-mini-create.ts';
import { updateMini, addCalculateRow } from './panel-mini-update.ts';
import { bindDocumentDrag, markMoveSpan } from './panel-drag.ts';
import { addGroup, removeGroup, beginRename } from './panel-group-model.ts';
import { renderGroups } from './panel-group-list.ts';
import { renderSummary } from './panel-summary.ts';
import { commitSummary, writeSummaries } from './panel-summary-model.ts';

/**
 * Pannello DOM dei campi per un TableSheet associato, con un workbook incorporato per
 * la visibilità dei campi, i controlli di raggruppamento e un editor dei riepiloghi.
 * @remarks Il pannello sostituisce il contenuto del suo host; distruggilo allo smontaggio.
 * Non implementato: il raggruppamento incrociato (la sezione è nascosta).
 * @example
 * const panel = new GC.Spread.Sheets.TableSheet.TableSheetPanel('fields', sheet, host);
 * // Quando l'host non serve più:
 * panel.destroy();
 */
export class TableSheetPanel {
  private static controls = new WeakMap<HTMLElement, TableSheetPanel | null>();
  private sheet?: TableSheet;
  private unsubscribe?: () => void;
  private unsubscribeSheet?: () => void;
  /** HTML5 drag state (kept for programmatic drops). */
  private drag?: { field: string; index: number; group: boolean };
  /** Mouse-drag state started on the field mini-workbook or a group item. */
  private pointerDrag?: {
    field: string;
    index: number;
    group: boolean;
    x: number;
    y: number;
    active: boolean;
  };
  private mini?: Workbook;
  private documentDragCleanup?: () => void;
  private root!: HTMLElement;
  private fieldContainer!: HTMLElement;
  private fieldPanel!: HTMLElement;
  private groupPanel!: HTMLElement;
  private groupList!: HTMLUListElement;
  private summary!: HTMLElement;
  private selectedGroup = 0;
  /** Uncommitted summary rows created through the "Add Summary Field" button. */
  private summaryDrafts: SummaryField[] = [];
  private resize?: ResizeObserver;
  private readonly hostDragOver = (event: DragEvent): void => {
    if (this.drag?.group) event.preventDefault();
  };
  private readonly hostDrop = (event: DragEvent): void => {
    if (!this.drag?.group || !this.sheet) return;
    event.preventDefault();
    this.removeGroup(this.drag.field);
    this.drag = undefined;
    this.renderGroups();
    this.renderSummary();
  };

  /** Crea il pannello nell'host fornito e si sottoscrive al foglio e alla sua vista corrente. */
  constructor(
    private name: string,
    sheet: TableSheet,
    private host: HTMLElement,
    private options: PanelOptions = {},
  ) {
    TableSheetPanel.controls.set(host, this);
    this.build();
    this.attach(sheet);
  }

  /** Create the panel skeleton once; the content areas are refreshed by render*(). */
  private build(): void {
    build.call(panelState(this));
  }

  /**
   * Region heights follow the host: fields 40%, groups 30%, summary the remaining
   * 30% minus a 10px bottom gap (measured at 300/500, 520/900 and 450/300 hosts).
   */
  private layout(): void {
    layout.call(panelState(this));
  }

  /** Cambia il foglio associato e le sottoscrizioni. Usalo mentre il pannello è montato; detach rimuove la UI dell'host invece di sospendere soltanto gli aggiornamenti. */
  attach(sheet: TableSheet): void {
    this.unsubscribe?.();
    this.unsubscribeSheet?.();
    this.sheet = sheet;
    this.unsubscribeSheet = sheet._onDataViewChanged(() =>
      this.subscribeView(),
    );
    this.subscribeView();
  }

  private subscribeView(): void {
    const view = this.sheet?.getDataView();
    if (this.mini && view && view === this.subscribedView) {
      // The view object is unchanged (e.g. only grouping changed): refresh in place.
      this.updateMini();
      this.renderGroups();
      this.renderSummary();
      return;
    }
    this.unsubscribe?.();
    this.unsubscribe = view?.onChanged(() => {
      this.updateMini();
      this.renderGroups();
      this.renderSummary();
    });
    this.subscribedView = view;
    this.createMini();
    this.renderGroups();
    this.renderSummary();
  }
  private subscribedView?: object;

  /** (Re)create the embedded mini-workbook sized to the current field panel area. */
  private createMini(): void {
    createMini.call(panelState(this));
  }

  /** Document-level drag bookkeeping shared by the mini-workbook and the group list. */
  private bindDocumentDrag(): void {
    bindDocumentDrag.call(panelState(this));
  }

  private destroyMini(): void {
    this.mini?.destroy();
    this.mini = undefined;
    clearWorkbookHost(this.fieldPanel);
    this.fieldPanel.replaceChildren();
  }

  private fieldName(column?: ViewColumn): string {
    return String(column?.value ?? column?.name ?? '');
  }

  private columns(): ViewColumn[] {
    // getColumn without an index returns the array; panel columns expose the UI metadata.
    return (
      (this.sheet?.getDataView()?.getColumn() as ViewColumn[] | undefined) ?? []
    );
  }

  /** Map a base (non-group) column index to the table-sheet viewport column. */
  private viewportColumn(index: number): number {
    return (this.sheet?._groupColumnCount() ?? 0) + index;
  }

  private setVisible(index: number, value: boolean): void {
    const sheet = this.sheet;
    const column = this.columns()[index];
    if (!sheet || !column) return;
    column.visible = value;
    sheet.setColumnVisible(this.viewportColumn(index), value);
  }

  private setAllVisible(value: boolean): void {
    this.columns().forEach((_column, index) => this.setVisible(index, value));
  }

  /** Re-sync the mini-workbook rows with the data view (values only, never resizes). */
  private updateMini(): void {
    updateMini.call(panelState(this));
  }

  /** "+" button in the field header: append an editable calculated-field row. */
  private addCalculateRow(): void {
    addCalculateRow.call(panelState(this));
  }

  private groups(): GroupEntry[] {
    // groupBy exposes open records that hold the panel-specific summary descriptors.
    return (this.sheet?.groupBy() ?? []) as GroupEntry[];
  }

  private hasGroup(field: string): number {
    return this.groups().findIndex((group) => group.field === field);
  }

  private addGroup(field: string): void {
    addGroup.call(panelState(this), field);
  }

  /** Hidden span left behind by a field-to-group drag (matches the reference DOM). */
  private markMoveSpan(caption: string): void {
    markMoveSpan.call(panelState(this), caption);
  }

  private removeGroup(field: string): void {
    removeGroup.call(panelState(this), field);
  }

  private renderGroups(): void {
    renderGroups.call(panelState(this));
  }

  private beginRename(
    input: HTMLInputElement,
    group: GroupEntry,
    index: number,
  ): void {
    beginRename.call(panelState(this), input, group, index);
  }

  /** Group summary editor shown under the group list for the selected group. */
  private renderSummary(): void {
    renderSummary.call(panelState(this));
  }

  private commitSummary(
    field: string,
    index: number,
    kind: 'formula' | 'caption' | 'slice',
    value: string,
  ): void {
    commitSummary.call(panelState(this), field, index, kind, value);
  }

  private writeSummaries(
    field: string,
    update: (summaries: SummaryField[]) => SummaryField[],
  ): void {
    writeSummaries.call(panelState(this), field, update);
  }

  /** Rimuove i listener, il workbook incorporato, l'osservazione del ridimensionamento e il contenuto dell'host; conserva la voce dell'host nel registro. */
  detach(): void {
    this.unsubscribe?.();
    this.unsubscribeSheet?.();
    this.unsubscribe = undefined;
    this.unsubscribeSheet = undefined;
    this.sheet = undefined;
    this.drag = undefined;
    this.pointerDrag = undefined;
    this.destroyMini();
    this.documentDragCleanup?.();
    this.documentDragCleanup = undefined;
    this.host.removeEventListener('dragover', this.hostDragOver);
    this.host.removeEventListener('drop', this.hostDrop);
    this.resize?.disconnect();
    this.resize = undefined;
    this.host.replaceChildren();
  }

  /** Scollega il pannello e imposta a null la voce del suo host nel registro. */
  destroy(): void {
    this.detach();
    // Trial keeps the host key with a null value after panel destroy: findControl(host)
    // then returns null, not undefined (.probe/tablesheet-comparison.json findControlHosts).
    TableSheetPanel.controls.set(this.host, null);
  }

  /** Cerca per elemento host esatto o id; restituisce null dopo destroy, undefined per un host non registrato o mancante. */
  static findControl(
    host: HTMLElement | string,
  ): TableSheetPanel | null | undefined {
    const element =
      typeof host === 'string' ? document.getElementById(host) : host;
    return element ? this.controls.get(element) : undefined;
  }

  /** Internal: the embedded field mini-workbook (used by tests and comparison tooling). */
  _miniWorkbook(): Workbook | undefined {
    return this.mini;
  }
}
