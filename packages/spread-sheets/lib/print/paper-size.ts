import { PAPER_SIZES } from './paper-sizes.ts';
import { GC } from '../generated/enums.ts';

const Print = GC.Spread.Sheets.Print;

/**
 * Physical paper dimensions in hundredths of an inch. The no-argument
 * constructor always starts with Letter; pass a PaperKind to select a table
 * entry or two dimensions for a custom page. Orientation is set on PrintInfo.
 * @example
 * sheet.printInfo().paperSize(new GC.Spread.Sheets.Print.PaperSize(500, 800));
 */
export class PaperSize {
  private _kind: number;
  private _width: number;
  private _height: number;
  constructor(widthOrKind?: number, height?: number) {
    if (widthOrKind === undefined) {
      this._kind = Print.PaperKind.letter;
      [this._width, this._height] = PAPER_SIZES[this._kind];
    } else if (height !== undefined) {
      this._kind = Print.PaperKind.custom;
      this._width = widthOrKind;
      this._height = height;
    } else {
      this._kind = widthOrKind;
      const size = PAPER_SIZES[this._kind];
      this._width = size ? size[0] : 0;
      this._height = size ? size[1] : 0;
    }
  }
  /** Look up a paper kind without changing this instance; unknown and custom codes return zero dimensions. */
  getPageSize(kind: number): { width: number; height: number } {
    const size = PAPER_SIZES[kind];
    return { width: size ? size[0] : 0, height: size ? size[1] : 0 };
  }
  /** Changing to a known non-custom kind replaces both dimensions. */
  kind(): number;
  kind(value: number): this;
  kind(value?: number): number | this {
    if (value === undefined) return this._kind;
    this._kind = value;
    const size = PAPER_SIZES[value];
    if (size && value !== Print.PaperKind.custom) {
      this._width = size[0];
      this._height = size[1];
    }
    return this;
  }
  /** Width in hundredths of an inch; assigning it does not change the paper kind. */
  width(): number;
  width(value: number): this;
  width(value?: number): number | this {
    if (value === undefined) return this._width;
    this._width = value;
    return this;
  }
  /** Height in hundredths of an inch; assigning it does not change the paper kind. */
  height(): number;
  height(value: number): this;
  height(value?: number): number | this {
    if (value === undefined) return this._height;
    this._height = value;
    return this;
  }
  /** Serialise to the sheet JSON shape `{ width, height, kind }`. */
  _toJSON(): { width: number; height: number; kind: number } {
    return { width: this._width, height: this._height, kind: this._kind };
  }
  static _fromJSON(json: Partial<{ width: number; height: number; kind: number }> | undefined): PaperSize {
    const size = new PaperSize();
    if (!json) return size;
    if (json.kind !== undefined) size._kind = Number(json.kind);
    if (json.width !== undefined) size._width = Number(json.width);
    if (json.height !== undefined) size._height = Number(json.height);
    return size;
  }
}
