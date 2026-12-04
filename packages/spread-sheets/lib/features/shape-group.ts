import { type Worksheet } from '../worksheet.ts';
import { type WorkbookRenderer } from '../rendering.ts';
import { type JsonRecord } from '../serialization.ts';
import { ShapeBase } from './shape-base.ts';
import { attachRotationHandle } from './shape-rotation-handle.ts';
import { ModelShape } from './shape-model.ts';
import { Shape } from './shape-handle.ts';
import { type TopShape } from './shape-top-level.ts';
import { ShapeCollection } from './shape-collection.ts';
import { groupShapeAdd, groupShapeRemove, groupShapeFind, groupShapeZIndex, groupShapeRotate, groupShapeBounds, groupShapeExtreme, groupShapeSide } from './shape-group-members.ts';
import { groupShapeSnapshotFromMembers, groupShapeRatios } from './shape-group-snapshot.ts';
import { groupShapeIncludeMember, groupShapeApplyLayout, groupShapeSetMappedBox } from './shape-group-layout.ts';
import { groupShapeMoveMembers, groupShapeShift, groupShapeSyncBoxAnchors } from './shape-group-move.ts';
import { groupShapePaintTo } from './shape-group-paint.ts';
import { groupShapeToJSON, groupShapeApplyGroupJSON } from './shape-group-json.ts';

/**
 * Handle over a grouped set of shapes (TASK 81: the trial's nested `grpSp` model).
 * A group is a first-class entry of the collection: `shapes.all()` answers the group handle
 * instead of its members (probe 2026-11-20: grouping two rects leaves exactly ONE entry
 * `GroupShape 1` in `all()`), members can themselves be groups (`group([inner, c])` nests),
 * the group's geometry reads the bounding box of its members, and moving or resizing the
 * group moves or stretches every member. Measured rules (live trial, 2026-11-20 probes):
 * - `group(...)` ALWAYS creates a handle — an empty selection groups nothing and yields an
 *   empty group at index 0 answering x/y/width/height `-1` and `rotate()` `0`; a single shape
 *   groups alone;
 * - a non-empty group takes the slot of its highest member minus the members left of it;
 * - `ungroup(group)` releases the members back to the group's slot, in member order, and an
 *   inner group stays a group when its outer group is ungrouped;
 * - `group.add(shape)` moves a top-level shape into the group (it leaves `shapes.all()`);
 * - `group.remove(shape)` detaches AND drops the shape: neither `all()` nor `get(name)`
 *   answers it afterwards;
 * - `shapes.get(name)` still finds nested members.
 * The trial exposes it as a `ShapeBase`, so the group carries its own flags (`alt`, `canPrint`,
 * ...) that do NOT touch the members, and it answers no text/type/fill/style accessors.
 */
export class GroupShape extends ShapeBase {
  private members: TopShape[] = [];
  private collection: ShapeCollection | undefined;
  private canvas?: HTMLCanvasElement;

  /** `new GroupShape(worksheet, name?)`: an empty group with the trial's `GroupShape N` auto name. */
  constructor(sheet?: Worksheet, name?: string) {
    super(name ?? (sheet ? sheet.shapes.nextGroupName() : 'GroupShape 1'));
    this._sheet = sheet;
    this.bound = true;
    // Trial probe 2026-11-21 (C2/C9): a handle built with the constructor counts as a live
    // group for the auto-name counter even while it is not attached to the collection.
    if (sheet) sheet.shapes._registerGroup(this);
  }

  /** Disposing a group handle frees its auto name (ungroup/remove/clear paths). */
  override _dispose(): void {
    super._dispose();
    if (this._sheet) this._sheet.shapes._unregisterGroup(this);
  }

  /** Membership key the members carry: the group's own name (our model; the trial keeps it internal). */
  groupId(value?: string | null): string | null | this {
    // The no-argument name accessor returns the stored name rather than the receiver.
    if (value === undefined) return this.name() as string;
    if (typeof value === 'string' && value && value !== this.name()) this.name(value);
    return this;
  }

  /** Renaming a group re-keys the collection index and the ModelShape members' membership key. */
  override name(value?: string): unknown {
    if (value === undefined) return super.name();
    const next = String(value);
    const old = String(super.name());
    if (next && next !== old) {
      super.name(next);
      this.collection?._renameGroup(old, next, this);
      for (const member of this.members) if (!(member instanceof GroupShape)) member.groupId(next);
      this._sheet?._view()?.schedule();
    }
    return this;
  }

  /** Internal: the collection that owns this handle (membership changes go through it). */
  _own(collection: ShapeCollection): void { this.collection = collection; }

  /** The members (public typing mirrors the trial d.ts `all(): Shape[]`, which answers group handles too). */
  // The public member list reports Shape[] even when it contains specialized handles or groups.
  all(): Shape[] { return [...this.members] as Shape[]; }
  /** Internal union view of the members (nested groups included). */
  _memberList(): TopShape[] { return this.members; }

  /** Add a shape (or nested group) to this group; a top-level member leaves the collection's top level. */
  add(shape: ModelShape | GroupShape): void {
    groupShapeAdd(this, shape);
  }

  /**
   * Remove a shape from the group. Trial rule (probed 2026-11-20): the detached shape is ALSO
   * dropped from the sheet — `shapes.all()` and `shapes.get(name)` stop answering it.
   */
  remove(shape: ModelShape | GroupShape): void {
    groupShapeRemove(this, shape);
  }

  /** Internal membership bookkeeping, shared with the collection's group/ungroup/restore paths. */
  _attachMember(member: TopShape): void {
    if (this.members.includes(member)) return;
    this.members.push(member);
    // A nested group keeps its own identity; only flat members carry the membership key.
    if (!(member instanceof GroupShape)) member.groupId(String(this.name()));
    member._dispose(); // grouped members have no host of their own; the group paints the composite
  }
  _detachMember(member: TopShape): void {
    const index = this.members.indexOf(member);
    if (index >= 0) this.members.splice(index, 1);
    this._entries.delete(member);
    if (!(member instanceof GroupShape) && String(member.groupId() ?? '') === String(this.name())) member.groupId(null);
  }

  /** Find a member by name; nested members are found too (trial: `get()` answers a grouped member). */
  find(name: string): Shape | undefined {
    return groupShapeFind(this, name);
  }

  /** Internal: keeps the collection's membership index and the repaint in step with a change. */
  _changed(): void {
    this.collection?._groupChanged(String(this.name()), this.members.map(item => String(item.name())));
    this._sheet?._view()?.schedule();
  }

  /** Member stacking slot inside the group; the setter answers nothing, like the trial. */
  zIndex(shapeName: string, zIndex?: number): number | void {
    return groupShapeZIndex(this, shapeName, zIndex);
  }
  /** Group rotation applies to every member; the getter answers the first member (trial rule). */
  rotate(value?: number | string): number | void {
    return groupShapeRotate(this, value);
  }
  /** `rotation()` alias for the shared rotate/align machinery (rotate in degrees). */
  rotation(value?: number): number | this {
    if (value === undefined) return Number(this.members[0]?.rotation() ?? 0);
    for (const item of this.members) item.rotation(value);
    return this;
  }
  getFormula(path: string): string | undefined { return this.members[0]?.getFormula(path); }
  setFormula(path: string, formula: string): void { for (const item of this.members) item.setFormula(path, formula); }
  /** Shape-kind probes the drawing pipeline asks of every `all()` entry; a group is none of them. */
  isCamera(): boolean { return false; }
  isPicture(): boolean { return false; }
  isFormControl(): boolean { return false; }

  /** Bounding box of the members, in sheet pixels (`undefined` for an empty group). */
  bounds(): { x: number; y: number; width: number; height: number } | undefined {
    return groupShapeBounds(this);
  }

  /** Extreme member anchor (the group reports the box the members span). */
  private extreme(pick: 'start' | 'end'): TopShape | undefined {
    return groupShapeExtreme(this, pick);
  }
  private side(pick: 'start' | 'end', name: 'Row' | 'Column' | 'RowOffset' | 'ColumnOffset'): number | undefined {
    return groupShapeSide(this, pick, name);
  }

  /**
   * The trial group frame (`shapeData.grpSp.grpSpPr.xfrm`, probe 2026-11-21): the group owns a
   * STATIC box — the member bounding box at grouping time, extended by `GroupShape.add` — which
   * does NOT re-union when members are moved individually. `x()/y()` move the whole group (the
   * frame plus every member shift together); `width()/height()` resize scales the frame and
   * re-derives every member from the grouping-time layout snapshot (`off + dx * ext/chExt`):
   * member moves since grouping are overwritten by a resize, exactly like the trial does
   * (probe `t81-movechain2.json`: a member moved to x=60 lands back at x=25 after
   * `outer.width(300)`, and unequal members scale by the same factor 300/230, nested groups
   * included). An empty group keeps the trial's `-1` box (probe 2026-11-20).
   */
  private _box = { x: -1, y: -1, width: -1, height: -1 };
  /** Layout snapshot (`chOff`/`chExt`): member boxes relative to the grouping-time span origin. */
  private _entries = new Map<TopShape, { dx: number; dy: number; w: number; h: number }>();
  private _layoutW = 0;
  private _layoutH = 0;

  /** Member's own frame (a group member answers its group box). */
  private static memberBox(item: TopShape): { x: number; y: number; w: number; h: number } {
    return { x: Number(item.x()), y: Number(item.y()), w: Number(item.width()), h: Number(item.height()) };
  }

  /** Rebuild the frame + layout snapshot from the members' current geometry (`group()` creation). */
  _snapshotFromMembers(loaded?: { x: number; y: number; width: number; height: number }): void {
    groupShapeSnapshotFromMembers(this, loaded);
  }

  /** Current resize ratios (ext / snapshot span — the OOXML `ext/chExt` factors). */
  private _ratios(): { fx: number; fy: number } {
    return groupShapeRatios(this);
  }

  /** `GroupShape.add` (trial probe t81-addmember): the frame extends to cover the new member. */
  private _includeMember(member: TopShape): void {
    groupShapeIncludeMember(this, member);
  }

  /** Re-derive every member's live geometry from the snapshot layout under the current ratios. */
  private _applyLayout(): void {
    groupShapeApplyLayout(this);
  }

  /** Nested group child: resize maps its frame, then its own layout remaps its members. */
  _setMappedBox(x: number, y: number, width: number, height: number): void {
    groupShapeSetMappedBox(this, x, y, width, height);
  }

  private box(): { x: number; y: number; width: number; height: number } {
    return this._box;
  }
  override x(value?: number | string): unknown {
    if (value === undefined) return this._box.x;
    return this.moveMembers(value, this._box.x, 'x');
  }
  override y(value?: number | string): unknown {
    if (value === undefined) return this._box.y;
    return this.moveMembers(value, this._box.y, 'y');
  }
  override width(value?: number | string): unknown {
    if (value === undefined) return this._box.width;
    return this.moveMembers(value, this._box.width, 'width');
  }
  override height(value?: number | string): unknown {
    if (value === undefined) return this._box.height;
    return this.moveMembers(value, this._box.height, 'height');
  }
  /** Group geometry MOVES (x/y: frame plus members translate together, trial probe) or RESIZES
   * (width/height: the frame takes the value and the snapshot layout re-derives every member). */
  private moveMembers(value: number | string, current: number, kind: 'x' | 'y' | 'width' | 'height'): this {
    return groupShapeMoveMembers(this, value, current, kind);
  }
  /** Translate the whole group (used by nested group moves and group-wide shifts). */
  shift(dx: number, dy: number): void {
    groupShapeShift(this, dx, dy);
  }
  /** Re-derive the host anchors from the group frame so the DOM host follows drags. */
  private _syncBoxAnchors(): void {
    groupShapeSyncBoxAnchors(this);
  }

  override startRow(value?: number): unknown { return value === undefined ? (this.side('start', 'Row') ?? super.startRow()) : super.startRow(value); }
  override startColumn(value?: number): unknown { return value === undefined ? (this.side('start', 'Column') ?? super.startColumn()) : super.startColumn(value); }
  override endRow(value?: number): unknown { return value === undefined ? (this.side('end', 'Row') ?? super.endRow()) : super.endRow(value); }
  override endColumn(value?: number): unknown { return value === undefined ? (this.side('end', 'Column') ?? super.endColumn()) : super.endColumn(value); }
  override startRowOffset(value?: number): unknown { return value === undefined ? (this.side('start', 'RowOffset') ?? super.startRowOffset()) : super.startRowOffset(value); }
  override startColumnOffset(value?: number): unknown { return value === undefined ? (this.side('start', 'ColumnOffset') ?? super.startColumnOffset()) : super.startColumnOffset(value); }
  override endRowOffset(value?: number): unknown { return value === undefined ? (this.side('end', 'RowOffset') ?? super.endRowOffset()) : super.endRowOffset(value); }
  override endColumnOffset(value?: number): unknown { return value === undefined ? (this.side('end', 'ColumnOffset') ?? super.endColumnOffset()) : super.endColumnOffset(value); }

  /** Render: a bounding-box host element carrying one canvas with every member painted inside it. */
  override _render(view: WorkbookRenderer, layer: HTMLElement, zIndex: number): void {
    if (!this.members.length) {
      for (const host of this.getHost()) host.style.display = 'none';
      return;
    }
    this._syncBoxAnchors();
    super._render(view, layer, zIndex);
    const host = this.getHost()[0];
    if (!host) return;
    if (!this.canvas) {
      this.canvas = document.createElement('canvas');
      this.canvas.className = 'opensheets-shape-canvas';
      this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      host.querySelector('.opensheets-floating-content')?.append(this.canvas);
    }
    const dpr = window.devicePixelRatio ?? 1;
    const box = this._box;
    if (box.width <= 0 || box.height <= 0) return;
    const w = Math.max(2, Math.round(box.width * view.zoom));
    const h = Math.max(2, Math.round(box.height * view.zoom));
    if (this.canvas.width !== w * dpr || this.canvas.height !== h * dpr) { this.canvas.width = w * dpr; this.canvas.height = h * dpr; }
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    this.paintTo(ctx, w, h);
    attachRotationHandle(host, () => Number(this.rotation()), (value) => { this.rotation(value); }, !!this.isSelected(), !!this.allowRotate());
  }

  /** Snapshot of the whole group: every member painted at its place inside the frame. */
  protected override paintTo(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    groupShapePaintTo(this, ctx, width, height);
  }

  override toJSON(): JsonRecord {
    return groupShapeToJSON(this);
  }
  /** Restore the group's own flags from its serialized entry (membership arrives through `children`). */
  applyGroupJSON(json: JsonRecord): void {
    groupShapeApplyGroupJSON(this, json);
  }
}
