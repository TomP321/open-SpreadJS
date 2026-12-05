import { SparseGrid } from './structures.ts';
import type { JsonRecord } from './serialization.ts';
import type { Worksheet } from './worksheet.ts';
import { Events } from './events.ts';
import { GC } from './generated/enums.ts';
import type { Range } from './primitives.ts';
import { Comment } from './comment-class.ts';
import { installCommentManagerMethods } from './comment-manager-methods.ts';

/**
 * Raccolta sparsa di note classiche indicizzate per riga e colonna del foglio a partire da 0.
 * Usa worksheet.comments per mantenere le modifiche delle note associate al foglio.
 * @example
 * const note = sheet.comments.add(2, 1, 'Needs review');
 * sheet.comments.get(2, 1) === note;
 */
export class CommentManager {
  constructor(private sheet?: Worksheet) {}
  private store = new SparseGrid<Comment>();
  /** Crea e posiziona una nuova nota, sostituendo quella eventualmente presente nella cella. */
  add(row: number, col: number, text: string): Comment {
    const comment = new Comment(text);
    this.set(row, col, comment);
    return comment;
  }
  toJSON(): JsonRecord[] {
    return this.all().map((comment) => comment.toJSON());
  }
  /** Associa una nota, sostituendo la voce precedente ed emettendo CellChanged (proprietà comment), non CommentChanged. */
  set(row: number, col: number, comment: Comment): void {
    const previous = this.store.get(row, col);
    previous?._setOwner(undefined);
    comment._position(row, col);
    comment._setOwner(this.sheet);
    this.store.set(row, col, comment);
    const entries = [...this.store.entries()];
    entries.forEach(([, , item], index) =>
      item.zIndex(898 - (entries.length - 1 - index)),
    );
    this.sheet?._invalidate();
    // TASK 134 battery 6 (`batt6.cellTagComment`): placing a comment through the API never fires
    // `CommentChanged` (that belongs to its UI state changes) — TASK 137 measured on the official
    // trial that the actual announcement is `CellChanged` with propertyName 'comment'.
    if (this.sheet)
      this.sheet.changed(
        row,
        col,
        GC.Spread.Sheets.SheetArea.viewport,
        'comment',
        previous ?? null,
        comment,
      );
  }
  /** Restituisce la nota memorizzata, oppure null se la cella non ne contiene una. */
  get(row: number, col: number): Comment | null {
    return this.store.get(row, col) ?? null;
  }
  /** Internal: every stored comment with its cell position (used-range scan). */
  *positions(): Generator<[number, number]> {
    for (const [row, col] of this.store.entries()) yield [row, col];
  }
  /** Rimuove una nota; su un foglio associato emette CommentRemoved e poi CellChanged se la voce esiste. */
  remove(row: number, col: number): void {
    const comment = this.store.get(row, col);
    this.store.set(row, col, undefined);
    comment?._setOwner(undefined);
    this.sheet?._invalidate();
    // TASK 137 (measured on the official trial): `comments.remove(row, col)` fires NO
    // `CommentRemoving` (that is a UI-only event); the API sequence is `CommentRemoved` followed
    // by `CellChanged` with propertyName 'comment'.
    if (comment && this.sheet)
      this.sheet._emit(Events.CommentRemoved, {
        sheet: this.sheet,
        sheetName: this.sheet.name(),
        comment,
        row,
        col,
      });
    if (this.sheet)
      this.sheet.changed(
        row,
        col,
        GC.Spread.Sheets.SheetArea.viewport,
        'comment',
        comment ?? null,
        null,
      );
  }
  all(): Comment[] {
    return [...this.store.entries()].map(([, , comment]) => comment);
  }
  /** Elimina tutte le voci o solo quelle nell'intervallo indicato. A differenza di remove, non emette singoli eventi di rimozione. */
  clear(range?: Range): void {
    if (!range) this.store.clear();
    else
      for (const [r, c] of this.store.entries())
        if (range.contains(r, c)) this.store.set(r, c, undefined);
  }
  _shift(
    axis: 'row' | 'col',
    index: number,
    count: number,
    remove: boolean,
    crossStart = Number.NEGATIVE_INFINITY,
    crossEnd = Number.POSITIVE_INFINITY,
  ): void {
    this.store.shift(axis, index, count, remove, crossStart, crossEnd);
    for (const [r, c, comment] of this.store.entries()) comment._position(r, c);
  }
  _hasAny(): boolean {
    return this.store.size > 0;
  }
}

installCommentManagerMethods(CommentManager.prototype);
