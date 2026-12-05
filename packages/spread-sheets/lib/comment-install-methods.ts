import { commentAppearanceMethods } from './comment-appearance.ts';
import { commentJsonMethods } from './comment-json.ts';
import { commentSheetRecordMethods } from './comment-sheet-record.ts';
import { commentRenderMethods } from './comment-render-values.ts';
import type { JsonRecord } from './serialization.ts';
import type { PaddingLike } from './comment-padding.ts';

declare module './comment-class.ts' {
  interface Comment {
    /** @remarks Parziale: memorizza il flag; l'overlay della nota non si ridimensiona automaticamente in base al contenuto. */
    autoSize(value?: boolean): unknown;
    /** @remarks Parziale: colore memorizzato; l'overlay attuale della nota usa uno sfondo fisso. */
    backColor(value?: string): unknown;
    /** @remarks Parziale: colore memorizzato; l'overlay attuale usa un bordo fisso. */
    borderColor(value?: string): unknown;
    /** @remarks Parziale: stile memorizzato; l'overlay attuale usa un bordo continuo. */
    borderStyle(value?: string): unknown;
    /** @remarks Parziale: memorizza la larghezza; l'overlay attuale usa un bordo fisso di un pixel. */
    borderWidth(value?: number): unknown;
    /** Seleziona lo stato di interazione della nota con Comments.CommentState. Le scritture dirette memorizzano lo stato senza emettere eventi. */
    commentState(value?: number): number | this;
    /** Seleziona la visibilità persistente o al passaggio del puntatore con Comments.DisplayMode; le scritture dirette non aggiornano l'overlay. */
    displayMode(value?: number): number | this;
    /** @remarks Parziale: memorizza il flag; l'overlay non applica il posizionamento dinamico della nota. */
    dynamicMove(value?: boolean): unknown;
    /** @remarks Parziale: memorizza il flag; l'overlay non applica il ridimensionamento dinamico della nota. */
    dynamicSize(value?: boolean): unknown;
    /** @remarks Parziale: famiglia del font memorizzata; l'overlay attuale usa un font fisso. */
    fontFamily(value?: string): unknown;
    /** @remarks Parziale: dimensione CSS del font memorizzata; l'overlay attuale usa una dimensione fissa. */
    fontSize(value?: string): unknown;
    /** @remarks Parziale: stile del font memorizzato; l'overlay attuale non lo applica. */
    fontStyle(value?: string): unknown;
    /** @remarks Parziale: peso del font memorizzato; l'overlay attuale non lo applica. */
    fontWeight(value?: string): unknown;
    /** @remarks Parziale: colore memorizzato; l'overlay attuale della nota non lo applica. */
    foreColor(value?: string): unknown;
    /** Altezza in pixel; un valore esplicito viene usato per costruire l'overlay. */
    height(value?: number): unknown;
    /** @remarks Parziale: memorizza l'allineamento; l'overlay attuale non lo applica. */
    horizontalAlign(value?: number): unknown;
    /** Colore dell'indicatore sul canvas di una cella che contiene una nota classica. */
    indicatorColor(value?: string): unknown;
    /** Dimensione dell'indicatore sul canvas in pixel; con 0 usa il valore predefinito. */
    indicatorSize(value?: number): unknown;
    /** Record degli offset del riquadro in pixel; restituisce una copia. @remarks Parziale: l'overlay calcola il proprio punto di ancoraggio. */
    location(value?: { x: number; y: number }): { x: number; y: number } | this;
    /** @remarks Parziale: memorizza il flag di blocco; l'overlay della nota non lo fa rispettare. */
    locked(value?: boolean): unknown;
    /** @remarks Parziale: memorizza il flag; l'editor della nota non lo fa rispettare. */
    lockText(value?: boolean): unknown;
    /** @remarks Parziale: memorizza l'opacità; l'overlay attuale non la applica. */
    opacity(value?: number): unknown;
    /** Memorizza l'oggetto padding fornito così com'è; inizialmente undefined. @remarks Parziale: l'overlay attuale usa un padding fisso. */
    padding(value?: PaddingLike | null): unknown;
    /** @remarks Parziale: memorizza il flag dell'ombra; l'overlay attuale non lo applica. */
    showShadow(value?: boolean): unknown;
    /** @remarks Parziale: memorizza la decorazione del testo; l'overlay attuale non la applica. */
    textDecoration(value?: number): unknown;
    /** Larghezza in pixel; un valore esplicito viene usato per costruire l'overlay. */
    width(value?: number): unknown;
    /** Valore memorizzato dell'ordine di sovrapposizione; il manager rinumera le voci all'impostazione. @remarks Parziale: l'ordine degli overlay non deriva da questo valore. */
    zIndex(value?: number): unknown;
    /** Serializza testo, posizione e aspetto memorizzato; dynamicMove, dynamicSize e fontSize vengono omessi. */
    toJSON(): JsonRecord;
    /** Sostituisce i dati della nota da un record serializzato; non la associa a un foglio. */
    fromJSON(data: JsonRecord): void;
    /** Comments created/edited through the UI (or with explicit styling) also serialize into `c`. */
    _materialize(): void;
    _isMaterialized(): boolean;
    /** True when a property was set explicitly (not the built-in default). */
    _explicit(key: string): boolean;
    /** Serialize into the official sheet `c` record (all defaults present). */
    _toSheetRecord(): JsonRecord;
    /** Load from an official sheet `c` record. */
    _fromSheetRecord(record: JsonRecord): void;
    /** Comment box font shorthand for the renderer. */
    _font(): string;
    _padding(): { top: number; right: number; bottom: number; left: number };
  }
}
/** Install extracted methods once, in their original order with class descriptors. */
export function installCommentMethods(prototype: object): void {
  for (const methods of [
    commentAppearanceMethods,
    commentJsonMethods,
    commentSheetRecordMethods,
    commentRenderMethods,
  ]) {
    const descriptors = Object.getOwnPropertyDescriptors(methods);
    for (const descriptor of Object.values(descriptors))
      descriptor.enumerable = false;
    Object.defineProperties(prototype, descriptors);
  }
}
