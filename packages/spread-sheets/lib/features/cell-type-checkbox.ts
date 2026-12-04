import { asRecord } from '../object-access.ts';
import { Base } from './cell-type-base.ts';
import { Style, clone } from '../primitives.ts';
import { deserializeValue, type JsonRecord } from '../serialization.ts';
import { CHECK_BOX_MODES, TOGGLE_DEFAULTS } from './cell-type-checkbox-defaults.ts';
import { paintCheckBox } from './cell-type-checkbox-paint.ts';

/**
 * Draws boolean values as checkboxes or toggle switches inside a cell.
 * @example
 * const type = new GC.Spread.Sheets.CellTypes.CheckBox();
 * sheet.setCellType(0, 0, type);
 * sheet.setValue(0, 0, false);
 * @remarks The grid handles clicks on the cell itself; hit testing and caption editing options are partial.
 */
export class CheckBox extends Base {
  override typeName = '5';
  private props: JsonRecord = {
    isThreeState: false,
    caption: '',
    textTrue: '',
    textFalse: '',
    textIndeterminate: '',
    boxSize: 0,
    textAlign: 2,
    mode: 'checkbox',
    hitTestMode: 'checkbox',
    textEditable: false,
  };
  constructor() { super(); }
  private prop(key: string, value?: unknown): unknown {
    if (value === undefined) return this.props[key];
    this.props[key] = value;
    return this;
  }
  /** Box size in pixels; zero uses the default artwork size. */
  boxSize(value?: number | string): unknown { return this.prop('boxSize', value); }
  caption(value?: string): unknown { return this.prop('caption', value); }
  /** @remarks Stored option; the grid currently handles clicks on the entire cell. */
  hitTestMode(value?: string): unknown { return this.prop('hitTestMode', value); }
  /** Enables an indeterminate appearance for non-boolean values. Clicks currently do not cycle through all three states. */
  isThreeState(value?: boolean): unknown { return this.prop('isThreeState', value); }
  /** Selects checkbox, toggle or modern artwork; unknown strings leave the mode unchanged. */
  mode(value?: string): unknown {
    if (value === undefined) return this.props.mode;
    if (!CHECK_BOX_MODES.includes(String(value))) return this;
    this.props.mode = String(value);
    return this;
  }
  /** Placement code for the caption relative to the box; modern artwork omits captions. */
  textAlign(value?: number): unknown { return this.prop('textAlign', value); }
  /** @remarks Stored option; a dedicated caption editor is not implemented. */
  textEditable(value?: boolean): unknown { return this.prop('textEditable', value); }
  textFalse(value?: string): unknown { return this.prop('textFalse', value); }
  textIndeterminate(value?: string): unknown { return this.prop('textIndeterminate', value); }
  textTrue(value?: string): unknown { return this.prop('textTrue', value); }
  /** Toggle-switch artwork; a partial object is merged over the trial defaults. */
  toggleOptions(value?: JsonRecord): unknown {
    if (value === undefined) return { ...TOGGLE_DEFAULTS, ...(asRecord(this.props.toggleOptions) ?? {}) };
    // Trial behaviour (probe f40ct-checkboxlist): a null artwork is rejected.
    if (value === null) throw new TypeError("Cannot read properties of null (reading 'width')");
    this.props.toggleOptions = { ...(asRecord(this.props.toggleOptions) ?? {}), ...value };
    return this;
  }
  override fromJSON(settings: unknown): void {
    const json = asRecord(deserializeValue(settings));
    for (const key of ['caption', 'textTrue', 'textIndeterminate', 'textFalse', 'isThreeState', 'boxSize', 'textAlign', 'mode', 'hitTestMode', 'textEditable', 'toggleOptions'])
      if (json[key] !== undefined) this.props[key] = json[key];
  }
  /** @remarks Partial: the JSON omits textAlign, mode, hitTestMode and textEditable. */
  override toJSON(): JsonRecord {
    const result: JsonRecord = { typeName: this.typeName };
    for (const key of ['caption', 'textTrue', 'textIndeterminate', 'textFalse', 'isThreeState', 'boxSize', 'toggleOptions']) {
      const value = this.props[key];
      if (value === undefined) continue;
      if (key === 'isThreeState' && value === false) continue;
      if (key === 'boxSize' && value === 0) continue;
      if (typeof value === 'string' && value === '') continue;
      if (key === 'textAlign' && value === 2) continue;
      if ((key === 'mode' && value === 'checkbox') || (key === 'hitTestMode' && value === 'checkbox')) continue;
      if (key === 'textEditable' && value === false) continue;
      result[key] = clone(value);
    }
    return result;
  }
  override paint(
    ctx: CanvasRenderingContext2D,
    value: unknown,
    x: number,
    y: number,
    w: number,
    h: number,
    style: Style,
    context?: unknown,
  ): void {
    paintCheckBox(ctx, value, x, y, w, h, style, this.props);
    void context;
  }
}
