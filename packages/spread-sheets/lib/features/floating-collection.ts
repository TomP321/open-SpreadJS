import { type Worksheet } from '../worksheet.ts';
import { type JsonRecord } from '../serialization.ts';
import { FloatingObject, Picture } from './floating-object.ts';

/**
 * Registro del foglio per elementi DOM sovrapposti o immagini. Accedi tramite sheet.floatingObjects o sheet.pictures.
 * @example
 * const picture = sheet.pictures.add('logo', '/logo.png', 10, 10, 80, 40);
 * sheet.pictures.remove('logo');
 */
export class FloatingObjectCollection {
  private items: FloatingObject[] = [];
  constructor(
    private sheet?: Worksheet,
    private typeName = '0',
  ) {}
  /** Collega l'oggetto ricevuto o costruisce un'immagine da nome e URL; lancia un errore in caso di nomi duplicati. */
  add(
    objectOrName: FloatingObject | string,
    src?: string,
    x?: number,
    y?: number,
    width?: number,
    height?: number,
  ): FloatingObject {
    const item =
      typeof objectOrName === 'string'
        ? new Picture(objectOrName, src ?? '', x, y, width, height)
        : objectOrName;
    if (this.get(String(item.name())))
      throw new Error('Floating object name already exists');
    item._sheet = this.sheet;
    item._captureAnchors();
    this.items.push(item);
    this.sheet?._view()?.schedule();
    return item;
  }
  /** Copia superficiale della lista ordinata; gli elementi sono le istanze originali. */
  all(): FloatingObject[] {
    return [...this.items];
  }
  /** Restituisce undefined per un nome sconosciuto. */
  get(name: string): FloatingObject | undefined {
    return this.items.find((item) => item.name() === name);
  }
  remove(name: string): void {
    const item = this.get(name);
    item?._dispose();
    this.items = this.items.filter((item) => item.name() !== name);
    this.sheet?._view()?.schedule();
  }
  clear(): void {
    this.items.forEach((item) => item._dispose());
    this.items = [];
    this.sheet?._view()?.schedule();
  }
  /** Legge il numero di sovrapposizione (700 più l'indice nella lista) o sposta a un indice a partire da 0, limitato alla lista. Restituisce -1 per nomi assenti. */
  zIndex(name: string, zIndex?: number): unknown {
    const item = this.get(name);
    if (!item) return -1;
    if (zIndex === undefined) return 700 + this.items.indexOf(item);
    this.items.splice(this.items.indexOf(item), 1);
    this.items.splice(
      Math.max(0, Math.min(this.items.length, zIndex)),
      0,
      item,
    );
    this.sheet?._view()?.schedule();
    return this;
  }
  _fromJSON(json: JsonRecord[]): void {
    this.clear();
    for (const data of json) {
      if (String(data.typeName) !== this.typeName) continue;
      const item =
        this.typeName === '1'
          ? new Picture(
              String(data.name),
              String(data.src ?? ''),
              Number(data.x),
              Number(data.y),
              Number(data.width),
              Number(data.height),
            )
          : new FloatingObject(
              String(data.name),
              Number(data.x),
              Number(data.y),
              Number(data.width),
              Number(data.height),
            );
      item.fromJSON(data);
      this.add(item);
    }
  }
}
