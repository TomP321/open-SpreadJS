import { asRecord } from '../object-access.ts';
import { canvasColor as resolveColor } from '../colors.ts';
import { Style, canvasFont, clone } from '../primitives.ts';
import { deserializeValue, type JsonRecord } from '../serialization.ts';
import { ItemListBase } from './cell-type-list-base.ts';
import { CHECK_BOX_MODES, TOGGLE_DEFAULTS } from './cell-type-checkbox-defaults.ts';
import { drawCheckBox } from './cell-type-checkbox-glyphs.ts';
import { drawToggle } from './cell-type-toggle-paint.ts';

/**
 * Draws several selectable checkbox or toggle labels in one cell, wrapping by available width.
 * Selection matches labels or zero-based indexes in an array or comma-separated value.
 * @remarks Clicks use an approximate horizontal hit index; layout limits, direction,
 * text alignment and custom item spacing are not enforced by this painter.
 */
export class CheckBoxList extends ItemListBase {
  override typeName = '12';

  constructor() {
    super();
    this.props.mode = 'checkbox';
  }

  /** Sets checkbox, toggle or modern; modern is stored but uses ordinary checkbox artwork in this list. */
  mode(value?: string): unknown {
    if (value === undefined) return this.props.mode;
    if (!CHECK_BOX_MODES.includes(String(value))) return this;
    this.props.mode = String(value);
    return this;
  }
  /** Toggle-switch artwork; a partial object is merged over the trial defaults. */
  toggleOptions(value?: JsonRecord): unknown {
    if (value === undefined) return { ...TOGGLE_DEFAULTS, ...(asRecord(this.props.toggleOptions) ?? {}) };
    // Trial behaviour (probe f40ct-checkboxlist): a null artwork is rejected.
    if (value === null) throw new TypeError("Cannot read properties of null (reading 'width')");
    this.props.toggleOptions = { ...(asRecord(this.props.toggleOptions) ?? {}), ...value };
    return this;
  }

  /** Normalizes primitive items to text/value records and shallow-copies object entries. */
  override items(value?: unknown[]): unknown { return super.items(value); }
  /** @remarks Stored direction; not enforced by this painter. */
  override direction(value?: number): unknown { return super.direction(value); }
  /** @remarks Stored option; does not control wrapping in this painter. */
  override isFlowLayout(value?: boolean): unknown { return super.isFlowLayout(value); }
  /** @remarks Stored column limit; not enforced by this painter. */
  override maxColumnCount(value?: number): unknown { return super.maxColumnCount(value); }
  /** @remarks Stored row limit; not enforced by this painter. */
  override maxRowCount(value?: number): unknown { return super.maxRowCount(value); }
  /** @remarks Stored spacing; painter uses fixed spacing. */
  override itemSpacing(value?: JsonRecord): unknown { return super.itemSpacing(value); }
  /** Size in pixels; zero selects the default. */
  override boxSize(value?: number | string): unknown { return super.boxSize(value); }
  /** @remarks Stored alignment; not applied by this painter. */
  override textAlign(value?: number): unknown { return super.textAlign(value); }
  override toJSON(): JsonRecord {
    const result: JsonRecord = { typeName: this.typeName };
    if (asRecord(this.props.items).length) result.items = clone(this.props.items);
    if (this.props.mode !== 'checkbox') result.mode = this.props.mode;
    if (this.props.toggleOptions) result.toggleOptions = clone(this.toggleOptions());
    if (this.props.boxSize) result.boxSize = this.props.boxSize;
    if (this.props.direction) result.direction = this.props.direction;
    if (this.props.isFlowLayout === false) result.isFlowLayout = false;
    if (this.props.maxColumnCount) result.maxColumnCount = this.props.maxColumnCount;
    if (this.props.maxRowCount) result.maxRowCount = this.props.maxRowCount;
    if (this.props.textAlign !== 2) result.textAlign = this.props.textAlign;
    const spacing = asRecord(this.props.itemSpacing);
    if (spacing && (spacing.horizontal !== 5 || spacing.vertical !== 5)) result.itemSpacing = clone(spacing);
    return result;
  }
  override fromJSON(settings: unknown): void {
    super.fromJSON(settings);
    const json = asRecord(deserializeValue(settings));
    if (json.mode !== undefined) this.props.mode = json.mode;
    if (json.toggleOptions !== undefined) this.props.toggleOptions = json.toggleOptions;
  }
  override paint(ctx: CanvasRenderingContext2D, value: unknown, x: number, y: number, w: number, h: number, style: Style): void {
    const selected = this.valueSet(value).map(String);
    // The list setter supplies an array; JSON restore also preserves raw items rather than normalizing them.
    const items = this.props.items as unknown[];
    const size = Number(this.props.boxSize) || 13;
    const toggleMode = String(this.props.mode) === 'toggle';
    const artwork = asRecord(this.props.toggleOptions) ?? {};
    const boxWidth = toggleMode ? Number(artwork.width ?? TOGGLE_DEFAULTS.width) || 30 : size;
    const boxHeight = toggleMode ? Number(artwork.height ?? TOGGLE_DEFAULTS.height) || 15 : size;
    ctx.save();
    ctx.font = canvasFont(style);
    ctx.fillStyle = resolveColor(String(style.foreColor ?? 'black'));
    ctx.textBaseline = 'middle';
    let px = x + 1;
    let line = y + 3;
    items.forEach((item, index) => {
      const text = String(asRecord(item)?.text ?? item);
      const checked = selected.includes(String(text)) || selected.includes(String(index));
      const advance = boxWidth + 6 + ctx.measureText(text).width + 18;
      // The trial flows the items to the next line inside the cell and clips what falls out.
      if (px + advance > x + w && px > x + 1) {
        px = x + 1;
        line += Math.max(size, boxHeight) + 6;
      }
      if (line > y + h) return;
      if (toggleMode) drawToggle(ctx, px, line + (size - boxHeight) / 2, artwork, checked);
      else drawCheckBox(ctx, px, line, size, checked, '#ffffff', String(style.foreColor ?? '#000000'));
      ctx.fillStyle = resolveColor(String(style.foreColor ?? 'black'));
      ctx.fillText(text, px + boxWidth + 4, line + size / 2 + 2);
      px += advance;
    });
    ctx.restore();
  }
}
