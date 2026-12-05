import { instanceProperties } from '../not-implemented.ts';
import type { Outline } from './outlines.ts';

/**
 * Nodo dell'albero dei gruppi di Outline, ottenuto normalmente tramite Outline.find.
 * Gli estremi sono indici inclusivi dell'asse a partire da 0; il livello -1 è la radice.
 * L'albero resta in cache finché la struttura a cui appartiene non cambia.
 */
export class OutlineInfo {
  children: OutlineInfo[] = [];
  parent: OutlineInfo | null = null;
  model: Outline;
  start: number;
  end: number;
  level: number;
  constructor(model: Outline, start: number, end: number, level: number) {
    this.model = model;
    this.start = start;
    this.end = end;
    this.level = level;
  }
  /** Collega un nodo figlio e ne imposta il genitore; non raggruppa direttamente righe o colonne del foglio. */
  addChild(child: object): void {
    // The public signature accepts object; children are structural OutlineInfo instances at runtime.
    const info = child as OutlineInfo;
    info.parent = this;
    this.children.push(info);
  }
  contains(index: number): boolean {
    return index >= this.start && index <= this.end;
  }
  /** Legge OutlineState o modifica lo stato di compressione nel modello proprietario; 1 compresso, 0 espanso. */
  state(value?: number): number | this {
    if (value === undefined) return this.model.getState(this);
    this.model.setCollapsed(this.start, value === 1);
    return this;
  }
}

instanceProperties(
  OutlineInfo,
  'children',
  'parent',
  'model',
  'start',
  'end',
  'level',
);
