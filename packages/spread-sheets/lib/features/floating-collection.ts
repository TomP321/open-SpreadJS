import { type Worksheet } from '../worksheet.ts';
import { type JsonRecord } from '../serialization.ts';
import { FloatingObject, Picture } from './floating-object.ts';

export class FloatingObjectCollection {
  private items: FloatingObject[] = [];
  constructor(private sheet?: Worksheet, private typeName = '0') {}
  add(objectOrName: FloatingObject | string, src?: string, x?: number, y?: number, width?: number, height?: number): FloatingObject {
    const item = typeof objectOrName === 'string' ? new Picture(objectOrName, src ?? '', x, y, width, height) : objectOrName;
    if (this.get(String(item.name()))) throw new Error('Floating object name already exists');
    item._sheet = this.sheet; item._captureAnchors(); this.items.push(item); this.sheet?._view()?.schedule(); return item;
  }
  all(): FloatingObject[] { return [...this.items]; }
  get(name: string): FloatingObject | undefined { return this.items.find(item => item.name() === name); }
  remove(name: string): void { const item = this.get(name); item?._dispose(); this.items = this.items.filter(item => item.name() !== name); this.sheet?._view()?.schedule(); }
  clear(): void { this.items.forEach(item => item._dispose()); this.items = []; this.sheet?._view()?.schedule(); }
  zIndex(name: string, zIndex?: number): unknown { const item = this.get(name); if (!item) return -1; if (zIndex === undefined) return 700 + this.items.indexOf(item); this.items.splice(this.items.indexOf(item), 1); this.items.splice(Math.max(0, Math.min(this.items.length, zIndex)), 0, item); this.sheet?._view()?.schedule(); return this; }
  _fromJSON(json: JsonRecord[]): void { this.clear(); for (const data of json) { if (String(data.typeName) !== this.typeName) continue; const item = this.typeName === '1' ? new Picture(String(data.name), String(data.src ?? ''), Number(data.x), Number(data.y), Number(data.width), Number(data.height)) : new FloatingObject(String(data.name), Number(data.x), Number(data.y), Number(data.width), Number(data.height)); item.fromJSON(data); this.add(item); } }
}
