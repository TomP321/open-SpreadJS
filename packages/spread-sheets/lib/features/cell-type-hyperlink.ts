import { asRecord } from '../object-access.ts';
import { canvasColor as resolveColor } from '../colors.ts';
import { Style, canvasFont, clone } from '../primitives.ts';
import { deserializeValue, type JsonRecord } from '../serialization.ts';
import { Base } from './cell-type-base.ts';

export class HyperLink extends Base {
  override typeName = '8';
  private props: JsonRecord = {
    text: '',
    linkColor: '#0066cc',
    visitedLinkColor: '#3399ff',
    linkToolTip: '',
    target: 0,
    activeOnClick: true,
  };
  private prop(key: string, value?: unknown): unknown {
    if (value === undefined) return this.props[key];
    this.props[key] = value;
    return this;
  }
  text(value?: string): unknown { return this.prop('text', value); }
  linkColor(value?: string): unknown { return this.prop('linkColor', value); }
  visitedLinkColor(value?: string): unknown { return this.prop('visitedLinkColor', value); }
  linkToolTip(value?: string): unknown { return this.prop('linkToolTip', value); }
  target(value?: number): unknown { return this.prop('target', value); }
  activeOnClick(value?: boolean): unknown { return this.prop('activeOnClick', value); }
  onClickAction(value?: (...args: unknown[]) => unknown): unknown { return this.prop('onClickAction', value); }
  override fromJSON(settings: unknown): void {
    const json = asRecord(deserializeValue(settings));
    for (const key of ['text', 'linkColor', 'visitedLinkColor', 'linkToolTip', 'target', 'activeOnClick'])
      if (json[key] !== undefined) this.props[key] = json[key];
  }
  override toJSON(): JsonRecord {
    const result: JsonRecord = { typeName: this.typeName };
    const linkDefaults: JsonRecord = { linkColor: '#0066cc', visitedLinkColor: '#3399ff' };
    for (const key of ['text', 'linkColor', 'visitedLinkColor', 'linkToolTip', 'activeOnClick', 'onClickAction'])
      if (this.props[key] !== undefined && this.props[key] !== '' && this.props[key] !== linkDefaults[key] && !(key === 'activeOnClick' && this.props[key] === true))
        result[key] = key === 'onClickAction' ? undefined : clone(this.props[key]);
    if (this.props.target) result.target = this.props.target;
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
    const link = asRecord(context)?.hyperlink;
    // Style stores raw formatter values; the virtual format method must receive the original value unchanged.
    const text = String(this.props.text ?? '') || this.format(value, (style.formatter as string) ?? 'General');
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w - 1, h - 1);
    ctx.clip();
    ctx.font = canvasFont(style);
    ctx.fillStyle = resolveColor(String(this.props.linkColor ?? '#0066cc'));
    ctx.textBaseline = 'top';
    ctx.fillText(text, x, y + 3);
    const width = ctx.measureText(text).width;
    ctx.fillRect(x, y + 15, width, 1);
    ctx.restore();
    void link;
  }
}
