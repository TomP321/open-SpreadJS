import { PAPER_SIZES } from './paper-sizes.ts';
import { GC } from '../generated/enums.ts';

const Print = GC.Spread.Sheets.Print;

/**
 * Dimensioni fisiche della carta in centesimi di pollice. Il costruttore
 * senza argomenti parte sempre dal formato Letter; passa un PaperKind per selezionare una voce
 * della tabella o due dimensioni per una pagina personalizzata. L’orientamento si imposta su PrintInfo.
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
  /** Cerca un formato carta senza modificare l’istanza; i codici sconosciuti e personalizzati restituiscono dimensioni pari a zero. */
  getPageSize(kind: number): { width: number; height: number } {
    const size = PAPER_SIZES[kind];
    return { width: size ? size[0] : 0, height: size ? size[1] : 0 };
  }
  /** Il passaggio a un formato noto non personalizzato sostituisce entrambe le dimensioni. */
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
  /** Larghezza in centesimi di pollice; assegnarla non cambia il formato carta. */
  width(): number;
  width(value: number): this;
  width(value?: number): number | this {
    if (value === undefined) return this._width;
    this._width = value;
    return this;
  }
  /** Altezza in centesimi di pollice; assegnarla non cambia il formato carta. */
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
  static _fromJSON(
    json: Partial<{ width: number; height: number; kind: number }> | undefined,
  ): PaperSize {
    const size = new PaperSize();
    if (!json) return size;
    if (json.kind !== undefined) size._kind = Number(json.kind);
    if (json.width !== undefined) size._width = Number(json.width);
    if (json.height !== undefined) size._height = Number(json.height);
    return size;
  }
}
