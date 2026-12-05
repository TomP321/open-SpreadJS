import { type Worksheet } from '../worksheet.ts';
import { _setColumnVisible, _setRowVisible } from '../sheet-layout.ts';
import { type JsonRecord } from '../serialization.ts';
import { GC } from '../generated/enums.ts';
import { type OutlineItem, type GroupRun } from './outline-types.ts';
import { OutlineInfo } from './outline-info.ts';
import { outlineTree, outlineFind } from './outline-tree.ts';
import {
  outlineGroup,
  outlineUngroupRange,
  outlineTouchSummaryMarker,
} from './outline-grouping.ts';
import {
  outlineSetCollapsed,
  outlineCollapsedNestedRows,
} from './outline-collapse.ts';
import {
  outlineExpand,
  outlineExpandGroup,
  outlineApplySpan,
} from './outline-expand.ts';
import { outlineShift } from './outline-shift.ts';
import {
  outlineGroups,
  outlineRuns,
  outlineSerialGroups,
} from './outline-runs.ts';
import { outlineToJSON, outlineFromJSON } from './outline-json.ts';

/**
 * Gestisce gruppi annidati lungo un asse del foglio. Usa rowOutlines o
 * columnOutlines sul foglio per modificare insieme raggruppamento e visibilità.
 * @example
 * sheet.rowOutlines.group(2, 4);
 * sheet.rowOutlines.setCollapsed(2, true);
 */
export class Outline {
  private items: (OutlineItem | null)[] = [];
  private axis: 'row' | 'col' = 'row';
  private sheet?: Worksheet;
  private suspended = false;
  /** `OutlineDirection.forward` (summary below/right), the trial's default. */
  private directionValue = 1;
  private rootInfo: OutlineInfo | null = null;
  /** Axis length from the constructor; internal, the trial does not expose it. */
  private _count: number;
  constructor(count = 0) {
    this._count = count;
  }
  _attach(sheet: Worksheet, axis: 'row' | 'col'): void {
    this.sheet = sheet;
    this.axis = axis;
    this.rootInfo = null;
  }
  private setVisible(index: number, visible: boolean): void {
    if (!this.sheet) return;
    // TASK 75 (Show/Hide Detail probes): outline mechanics change visibility without
    // materialising a `visible` record — only an explicit user show/hide serialises one.
    if (this.axis === 'row')
      _setRowVisible(this.sheet, index, visible, undefined, false);
    else _setColumnVisible(this.sheet, index, visible, undefined, false);
  }
  /** Legge o imposta il lato del riepilogo (OutlineDirection); modificarlo non espande né comprime i gruppi. */
  direction(direction?: number): number | this {
    if (direction === undefined) return this.directionValue;
    this.directionValue = direction;
    return this;
  }
  /** Restituisce la profondità del gruppo all'indice dell'asse, a partire da 0, oppure -1 fuori dai gruppi. */
  getLevel(index: number): number {
    return this.items[index]?.level ?? -1;
  }
  /** Legge lo stato di compressione memorizzato all'indice (spesso la voce di riepilogo), non la visibilità effettiva. */
  getCollapsed(index: number): boolean {
    return this.items[index]?.collapsed ?? false;
  }
  /** Legge lo stato di compressione della vista all'indice, compreso l'occultamento dovuto a un gruppo contenitore. */
  isCollapsed(index: number): boolean {
    return this.items[index]?.viewCollapsed ?? false;
  }
  /** Livello più profondo dei gruppi (a partire da 0), oppure -1 se non ci sono gruppi. */
  getMaxLevel(): number {
    let max = -1;
    for (const item of this.items) if (item) max = Math.max(max, item.level);
    return max;
  }
  private ensure(index: number): OutlineItem {
    while (this.items.length <= index) this.items.push(null);
    let item = this.items[index];
    if (!item)
      this.items[index] = item = {
        level: 0,
        collapsed: false,
        viewCollapsed: false,
      };
    return item;
  }
  /** The extent of the group whose level is the level of `index`. */
  private span(
    index: number,
  ): { start: number; end: number; level: number } | null {
    const level = this.getLevel(index);
    if (level < 0) return null;
    let start = index;
    while (start > 0 && this.getLevel(start - 1) >= level) start--;
    let end = index;
    while (this.getLevel(end + 1) >= level) end++;
    return { start, end, level };
  }
  /**
   * The entry that carries a group's collapsed flag. With the default
   * `forward` direction (summary below/right) it is the entry directly after the
   * group run; with `backward` (summary above/left) the one directly before it.
   * `-1` means there is no room for the flag (the group touches the axis start).
   */
  private markerIndex(group: { start: number; end: number }): number {
    return this.directionValue === 0 ? group.start - 1 : group.end + 1;
  }
  /** Rebuilds the group tree lazily (every mutation invalidates it). */
  private tree(): OutlineInfo {
    return outlineTree(this);
  }
  private invalidateTree(): void {
    this.rootInfo = null;
  }
  /** Aggiunge un livello di raggruppamento a count elementi consecutivi dall'indice dell'asse a partire da 0; invalida il layout. */
  group(index: number, count: number): void {
    outlineGroup(this, index, count);
  }
  /** Azzera il modello dei gruppi e la cache del layout; non ripristina esplicitamente righe o colonne nascoste. */
  ungroup(): void {
    this.items = [];
    this.invalidateTree();
    this.sheet?.invalidateLayout();
  }
  /** Elimina un livello nell'intervallo con indice iniziale a partire da 0; non ripristina esplicitamente la visibilità dell'asse. */
  ungroupRange(index: number, count: number): void {
    outlineUngroupRange(this, index, count);
  }
  /**
   * Collapses or expands the whole group `index` belongs to. Collapsing hides
   * every entry of the group and stores the collapsed flag on the entry on the
   * summary side of the run (created with level -1 when missing), matching the
   * trial's serialised items; the summary side follows `direction`.
   * `setCollapsed` additionally marks the entry it is called on. Expanding
   * reveals the group except for entries that still belong to a collapsed
   * nested group.
   */
  setCollapsed(index: number, collapsed: boolean): void {
    outlineSetCollapsed(this, index, collapsed);
  }
  /** Entries inside `group` that belong to a nested group stored as collapsed. */
  private collapsedNestedRows(
    group: { start: number; end: number },
    level: number,
  ): Set<number> {
    return outlineCollapsedNestedRows(this, group, level);
  }
  /** Espande o comprime ogni gruppo che inizia al livello indicato (a partire da 0), aggiornando la visibilità dell'asse. */
  expand(level: number, expand: boolean): void {
    outlineExpand(this, level, expand);
  }
  /**
   * @internal Designer Show-Detail semantics (TASK 75 r3 probe): expanding through the
   * ribbon also materialises the summary-side marker (`level: -1`, `collapsed: false`)
   * even when the group was never collapsed. The public `expand`/`expandGroup` keep the
   * trial's no-new-entry behaviour, so the designer calls this on top of them.
   */
  _touchSummaryMarker(index: number): void {
    outlineTouchSummaryMarker(this, index);
  }
  /** Espande o comprime l'intervallo del gruppo; durante l'espansione i gruppi annidati compressi possono restare nascosti. */
  expandGroup(groupInfo: OutlineInfo, expand: boolean): void {
    outlineExpandGroup(this, groupInfo, expand);
  }
  private applySpan(
    group: { start: number; end: number; level: number },
    expand: boolean,
    level: number,
  ): void {
    outlineApplySpan(this, group, expand, level);
  }
  /**
   * The group at `level` that contains `index` (`null` when there is none).
   * Nested groups form a tree, so the same group always yields the same object.
   */
  find(index: number, level: number): OutlineInfo | null {
    return outlineFind(this, index, level);
  }
  /** Restituisce OutlineState in base agli stati di compressione all'inizio del gruppo e sul lato del riepilogo. */
  getState(groupInfo: OutlineInfo): number {
    // A collapsed group is flagged on the entry on its summary side.
    const marker = this.markerIndex(groupInfo);
    return (marker >= 0 && this.getCollapsed(marker)) ||
      this.getCollapsed(groupInfo.start)
      ? 1
      : 0;
  }
  /** Verifica parziale della fine del gruppo: true solo con livello di elaborazione positivo e nessuna sequenza di gruppo che inizi all'indice. */
  isGroupEnd(index: number, processLevel: number): boolean {
    const run = this.groupAt(index);
    return !run && processLevel > 0;
  }
  /** Invalida la cache dell'albero dei gruppi e il layout del foglio. */
  refresh(): void {
    this.invalidateTree();
    this.sheet?.invalidateLayout();
  }
  /** Impedisce alle righe o colonne inserite di ereditare il livello di raggruppamento dell'elemento precedente. */
  suspendAdding(): void {
    this.suspended = true;
  }
  /** Resumes automatic outline-level inheritance on row/column insertion (TASK 105,
   *  trial probe): while NOT suspended, a row inserted inside or just past a group
   *  joins it - it takes the level of the row directly above the insertion point;
   *  suspended (or inserting where the row above is ungrouped) the new row stays out. */
  resumeAdding(): void {
    this.suspended = false;
  }
  /** Adjusts outline entries for inserted or removed axes. */
  _shift(index: number, amount: number, remove: boolean): void {
    outlineShift(this, index, amount, remove);
  }
  /**
   * TASK 158 (trial `.probe/t158/v5-strip4.json`): the groups that own a strip button.
   * The trial does NOT hang a button on every equal-level run — a run whose following
   * row is DEEPER is only part of a larger group. A level's group starts at a row whose
   * level is exactly that level and runs while the rows are at least that deep; its
   * summary row is the first shallower row after it. Several levels can share one
   * summary row (nested groups), and then the trial paints/hits/clicks a SINGLE button
   * for the shallowest of them (`rg` at summary 4 reported `level: 0`, and clicking it
   * collapsed rows 1-3, not just the inner 2-3).
   */
  _groups(): { start: number; end: number; level: number; summary: number }[] {
    return outlineGroups(this);
  }
  /**
   * TASK 158 (trial outline strip level buttons, `.probe/t158/v5-strip4.json`): the strip's
   * `1`, `2`, … buttons show that outline level — groups deeper than or at the button are
   * collapsed, shallower ones expanded ("1" collapses everything, "2" keeps the level-1
   * group hidden but the level-0 groups open, exactly like the trial's clicks).
   */
  _showLevel(level: number): void {
    const max = this.getMaxLevel();
    for (let value = 0; value <= max; value++)
      this.expand(value, value < level);
  }
  /** Group runs used for rendering; collapse state does not split a group. */
  _runs(): GroupRun[] {
    return outlineRuns(this);
  }
  /** True when the group run starting at `index` is currently collapsed. */
  _collapsedAt(index: number): boolean {
    const item = this.items[index];
    return !!item && (item.collapsed || item.viewCollapsed);
  }
  _item(index: number): OutlineItem | null | undefined {
    return this.items[index];
  }
  _hasAny(): boolean {
    return this.items.some((item) => item !== null);
  }
  toJSON(): JsonRecord {
    return outlineToJSON(this);
  }
  /** Ripristina gli elementi di raggruppamento e nasconde quelli con stato di compressione della vista memorizzato. */
  fromJSON(data: unknown): void {
    outlineFromJSON(this, data);
  }
  _clear(): void {
    this.items = [];
    this.invalidateTree();
  }
  private groups(): GroupRun[] {
    return outlineSerialGroups(this);
  }
  private groupAt(index: number): GroupRun | undefined {
    return this.groups().find(
      (run) => run.index === index && run.info.level >= 0,
    );
  }
}

void GC;

export type { OutlineItem } from './outline-types.ts';

export { OutlineInfo } from './outline-info.ts';
