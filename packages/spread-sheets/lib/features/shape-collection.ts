import { type ShapeControl } from './shape-geometry.ts';
import { type Worksheet } from '../worksheet.ts';
import { type JsonRecord } from '../serialization.ts';
import { ModelShape } from './shape-model.ts';
import { Shape } from './shape-handle.ts';
import { CameraShape } from './shape-camera.ts';
import { PictureShape } from './shape-picture.ts';
import { FormControlShape } from './shape-form-control.ts';
import { ConnectorShape } from './shape-connector.ts';
import { type TopShape } from './shape-top-level.ts';
import { GroupShape } from './shape-group.ts';
import {
  shapeCollectionAddCameraShape,
  shapeCollectionAddFormControl,
  shapeCollectionAddConnector,
  shapeCollectionAddPictureShape,
  shapeCollectionAddTextBox,
} from './shape-collection-factories.ts';
import {
  shapeCollectionRemove,
  shapeCollectionClear,
} from './shape-collection-remove.ts';
import {
  shapeCollectionGroup,
  shapeCollectionUngroup,
} from './shape-collection-group.ts';
import {
  shapeCollectionNextGroupName,
  shapeCollectionNextName,
  shapeCollectionUniqueName,
} from './shape-collection-names.ts';
import {
  shapeCollectionAny,
  shapeCollectionOwnerOf,
  shapeCollectionMoveZ,
} from './shape-collection-lookup.ts';
import {
  shapeCollectionHitTest,
  shapeCollectionGetUsedRange,
} from './shape-collection-bounds.ts';
import {
  shapeCollectionImportShapes,
  shapeCollectionFromJSON,
} from './shape-collection-import.ts';
import {
  shapeCollectionBuildHandle,
  shapeCollectionFoldLegacyGroups,
} from './shape-collection-build.ts';

/**
 * Raccolta degli oggetti grafici del foglio, accessibile tramite sheet.shapes.
 * I metodi di creazione inseriscono e ancorano subito le forme. Il raggruppamento sostituisce le voci di primo livello con un gruppo,
 * mentre la ricerca per nome continua a trovare gli elementi annidati.
 * @example
 * const a = sheet.shapes.add('a', GC.Spread.Sheets.Shapes.AutoShapeType.rectangle, 0, 0, 80, 40);
 * const b = sheet.shapes.add('b', GC.Spread.Sheets.Shapes.AutoShapeType.rectangle, 100, 0, 80, 40);
 * const group = sheet.shapes.group([a, b]);
 * sheet.shapes.ungroup(group);
 */
export class ShapeCollection {
  /** Top-level entries only — grouped members live inside their `GroupShape` handle (TASK 81). */
  private items: TopShape[] = [];
  private groups = new Map<string, GroupShape>();
  /** All live group handles on this sheet (collection-attached or constructor-only) — feeds `nextGroupName`. */
  private knownGroups = new Set<GroupShape>();
  private disposed = false;
  constructor(private sheet?: Worksheet) {}

  /** Inserisce una forma esistente o ne crea una predefinita da nome, tipo e rettangolo in pixel; lancia un errore in caso di nomi duplicati. */
  add(
    shapeOrName: ModelShape | string,
    shapeType?: number,
    x?: number,
    y?: number,
    width?: number,
    height?: number,
  ): Shape {
    const shape =
      shapeOrName instanceof ModelShape
        ? shapeOrName
        : new Shape(String(shapeOrName), shapeType ?? 1, x, y, width, height);
    // The public add contract returns Shape for every ModelShape handle.
    return this._push(shape) as Shape;
  }
  /** Shared insertion step for every factory (duplicate-name guard, sheet attach, anchor capture). */
  private _push<T extends ModelShape>(shape: T): T {
    if (this.get(String(shape.name())))
      throw new Error('Shape name already exists');
    shape._sheet = this.sheet;
    shape._captureAnchors();
    this.items.push(shape);
    this.sheet?._view()?.schedule();
    return shape;
  }
  /** Aggiunge una camera collegata a un riferimento di cella; posizione e dimensioni sono in pixel del foglio. I nomi vuoti vengono generati automaticamente. */
  addCameraShape(
    name: string,
    cellRange: string,
    x = 0,
    y = 0,
    width = 100,
    height = 100,
  ): CameraShape {
    return shapeCollectionAddCameraShape(
      this,
      name,
      cellRange,
      x,
      y,
      width,
      height,
    );
  }
  /** Aggiunge un controllo grafico da un valore enum (es. checkBox) o da un record del controllo; dimensioni in pixel del foglio. */
  addFormControl(
    name: string,
    controlOrType: ShapeControl | string,
    x = 0,
    y = 0,
    width = 120,
    height = 24,
  ): FormControlShape {
    return shapeCollectionAddFormControl(
      this,
      name,
      controlOrType,
      x,
      y,
      width,
      height,
    );
  }
  /** Crea un connettore da due estremi in pixel del foglio; il rettangolo di ingombro ha una dimensione minima di quattro pixel per asse. */
  addConnector(
    name: string,
    connectorType = 0,
    beginX = 0,
    beginY = 0,
    endX = 100,
    endY = 100,
  ): ConnectorShape {
    return shapeCollectionAddConnector(
      this,
      name,
      connectorType,
      beginX,
      beginY,
      endX,
      endY,
    );
  }
  /** Inserisce un'immagine da URL nel rettangolo della forma misurato in pixel del foglio. */
  addPictureShape(
    name: string,
    src: string,
    x = 0,
    y = 0,
    width = 100,
    height = 100,
  ): PictureShape {
    return shapeCollectionAddPictureShape(this, name, src, x, y, width, height);
  }
  /** Text box: a rectangle preset whose default style has no fill or line. */
  addTextBox(
    name: string,
    x: number,
    y: number,
    width: number,
    height: number,
  ): Shape {
    return shapeCollectionAddTextBox(this, name, x, y, width, height);
  }
  /** Restituisce una copia superficiale degli oggetti di primo livello; gli elementi raggruppati sono accessibili tramite il loro gruppo. */
  // The public collection exposes Shape[] including group and specialized handles.
  all(): Shape[] {
    return [...this.items] as Shape[];
  }
  /** Cerca l'istanza per nome al primo livello e nei gruppi annidati; restituisce undefined se assente. */
  // The public lookup reports Shape regardless of the underlying handle class.
  get(name: string): Shape | undefined {
    const item = this._any(name);
    return item ? (item as Shape) : undefined;
  }
  /** Rimuove l'oggetto indicato per nome, anche se annidato in un gruppo, e libera il relativo contenitore. */
  remove(name: string): void {
    shapeCollectionRemove(this, name);
  }
  clear(): void {
    shapeCollectionClear(this);
  }
  /** 0-based stacking order of the TOP-LEVEL entries; setting moves the shape or group. */
  zIndex(name: string, index?: number): number | this {
    const item = this._top(name);
    if (!item) return -1;
    if (index === undefined) return this.items.indexOf(item);
    this.items.splice(this.items.indexOf(item), 1);
    this.items.splice(Math.max(0, Math.min(this.items.length, index)), 0, item);
    this.sheet?._view()?.schedule();
    return this;
  }
  bringForward(name: string): void {
    this._moveZ(name, +1);
  }
  sendBackward(name: string): void {
    this._moveZ(name, -1);
  }
  bringToFront(name: string): void {
    const item = this._top(name);
    if (item) {
      this.items.splice(this.items.indexOf(item), 1);
      this.items.push(item);
      this.sheet?._view()?.schedule();
    }
  }
  sendToBack(name: string): void {
    const item = this._top(name);
    if (item) {
      this.items.splice(this.items.indexOf(item), 1);
      this.items.unshift(item);
      this.sheet?._view()?.schedule();
    }
  }
  /**
   * Group shapes into a nested `GroupShape` handle (trial rule, probed 2026-11-20): a handle is
   * ALWAYS created — zero members group nothing into an empty group at index 0, one shape groups
   * alone — and a non-empty group takes the slot of its highest member minus the members left of
   * it. The members leave the collection's top level and live inside the handle.
   */
  group(shapesOrNames: (ModelShape | GroupShape | string)[]): GroupShape {
    return shapeCollectionGroup(this, shapesOrNames);
  }
  /** Ungroup: the members return to the group's slot, in member order (trial probe 2026-11-20). */
  ungroup(groupOrShape: GroupShape | ModelShape | string): void {
    shapeCollectionUngroup(this, groupOrShape);
  }
  addToGroup(id: string, shape: ModelShape | GroupShape): void {
    this.groups.get(String(id))?.add(shape);
  }
  removeFromGroup(id: string, shape: ModelShape | GroupShape): void {
    this.groups.get(String(id))?.remove(shape);
  }
  groupMembers(id: string): Shape[] {
    return this.groups.get(String(id))?.all() ?? [];
  }
  /** Internal union view of a group's members (nested groups included). */
  _groupMemberList(id: string): TopShape[] {
    return this.groups.get(String(id))?._memberList() ?? [];
  }
  /**
   * Auto group name (trial rule, probes 2026-11-21, `.probe/t77/run/t81-groupnames*.json`):
   * while no live group handle answers the name `GroupShape 1` the next handle simply takes
   * `GroupShape 1` (fresh session, after `fromJSON`, or after that name was freed — trial probe
   * C8c: loaded groups named `GroupShape 9`/`12` make the next group `GroupShape 1`).
   * Once a `GroupShape 1` is alive, the candidate is `(#top-level entries) + 1` and a candidate
   * taken by a live group walks UP until free (grouping five rects pairwise: `GroupShape 1`,
   * `GroupShape 5`, `GroupShape 4`, and the colliding empty group lands on `GroupShape 6`).
   * Constructor-created handles count as live even while unattached (probe C9); disposed handles
   * free their name (ungroup/remove paths).
   */
  nextGroupName(): string {
    return shapeCollectionNextGroupName(this);
  }
  /** Internal: a live `GroupShape` handle (attached or constructor-only) counts for the name counter. */
  _registerGroup(group: GroupShape): void {
    this.knownGroups.add(group);
  }
  _unregisterGroup(group: GroupShape): void {
    this.knownGroups.delete(group);
  }
  /** Internal: registers a group handle under a new name (group rename). */
  _renameGroup(oldName: string, newName: string, group: GroupShape): void {
    if (this.groups.get(oldName) === group) this.groups.delete(oldName);
    this.groups.set(newName, group);
  }
  /** Internal: moves a top-level (or foreign-group) shape out of its current home, for `GroupShape.add`. */
  _adoptInto(group: GroupShape, member: TopShape): void {
    const idx = this.items.indexOf(member);
    if (idx >= 0) this.items.splice(idx, 1);
    const owner = this._ownerOf(member);
    if (owner && owner !== group) owner._detachMember(member);
  }
  /** Internal: keeps the collection's membership index in step with a group handle. */
  _groupChanged(id: string, names: string[]): void {
    if (!this.groups.has(id)) return;
    for (const name of names) {
      const item = this._any(name);
      if (item && !(item instanceof GroupShape)) item.groupId(id);
    }
    this.sheet?._view()?.schedule();
  }
  private _top(name: string): TopShape | undefined {
    const key = String(name);
    return this.items.find((item) => String(item.name()) === key);
  }
  private _any(name: string): TopShape | undefined {
    return shapeCollectionAny(this, name);
  }
  private _ownerOf(item: TopShape): GroupShape | undefined {
    return shapeCollectionOwnerOf(this, item);
  }
  private _moveZ(name: string, delta: number): void {
    shapeCollectionMoveZ(this, name, delta);
  }
  canBringForward(name: string): boolean {
    const item = this._top(name);
    return !!item && this.items.indexOf(item) < this.items.length - 1;
  }
  canSendBackward(name: string): boolean {
    const item = this._top(name);
    return !!item && this.items.indexOf(item) > 0;
  }
  /** Trova il rettangolo di ingombro visibile di primo livello più in alto alle coordinate in pixel del foglio; non verifica il tracciato della forma. */
  hitTest(x: number, y: number): Shape | undefined {
    return shapeCollectionHitTest(this, x, y);
  }
  /** Bounding box of every TOP-LEVEL entry, in sheet pixels. */
  getUsedRange(): {
    x: number;
    y: number;
    width: number;
    height: number;
  } | null {
    return shapeCollectionGetUsedRange(this);
  }
  /** Legge o memorizza la modalità di aggancio della raccolta. @remarks Parziale: il trascinamento tramite puntatore del core non applica l'aggancio. */
  snapMode(value?: number): number | this {
    if (value === undefined) return this._snap;
    this._snap = Number(value) || 0;
    return this;
  }
  private _snap = 0;
  /** Unique display name per preset family, matching the trial's "rectangle 1". */
  nextName(preset: string): string {
    return shapeCollectionNextName(this, preset);
  }
  /** Names may repeat in the trial (e.g. two "Check Box"); ensure uniqueness for us. */
  uniqueName(base: string): string {
    return shapeCollectionUniqueName(this, base);
  }
  toJSON(): JsonRecord[] {
    return this.items.map((item) => item.toJSON());
  }
  /**
   * Build handles from serialized shape records and add them at the top level (TASK 81, used by
   * the designer's paste Shapes): records with a `children` array restore as a nested
   * `GroupShape`; the caller pre-processes names (uniqueness) and geometry (paste offset).
   */
  importShapes(records: JsonRecord[]): (Shape | GroupShape)[] {
    return shapeCollectionImportShapes(this, records);
  }
  /**
   * Rebuild the shape tree from our serialized records (TASK 81): entries with a `children`
   * array restore as nested `GroupShape` handles with their members; camera/picture/form-control
   * markers restore as their public classes; entries carrying the pre-TASK-81 flat `groupId`
   * key fold back into groups.
   */
  _fromJSON(json: JsonRecord[]): void {
    shapeCollectionFromJSON(this, json);
  }
  private _buildHandle(data: JsonRecord): TopShape {
    return shapeCollectionBuildHandle(this, data);
  }
  /** Fold pre-TASK-81 flat entries that carry a shared `groupId` back into a group handle. */
  private _foldLegacyGroups(): void {
    shapeCollectionFoldLegacyGroups(this);
  }
  dispose(): void {
    this.clear();
    this.disposed = true;
  }
  isDisposed(): boolean {
    return this.disposed;
  }
}
