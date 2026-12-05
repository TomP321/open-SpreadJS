import { asRecord } from '../object-access.ts';
import { clone, Range, type Style } from '../primitives.ts';
import type { Worksheet } from '../worksheet.ts';

interface Entry {
  range: Range;
  state: number;
  style: Partial<Style>;
  area: number;
  owner?: string;
}

/**
 * Memorizza gli stili condizionali sovrapposti agli intervalli del foglio; usa sheet.cellStates.
 * @example
 * sheet.cellStates.add(new GC.Spread.Sheets.Range(0, 0, 1, 1),
 *   GC.Spread.Sheets.CellStatesType.hover, { backColor: 'yellow' });
 * @remarks Il rendering gestisce gli stati hover, invalid, readonly, edit, active e selected;
 * dirty e invalidFormula non vengono valutati dal renderer.
 */
export class CellStateManager {
  private entries: Entry[] = [];
  constructor(private sheet: Worksheet) {}
  _hasAny(): boolean {
    return this.entries.length > 0;
  }
  /** Memorizza una copia dello stile e dell'intervallo con indici a partire da 0; l'area di default è viewport (3). Invalida il rendering. */
  add(range: Range, state: number, style: Partial<Style>, area = 3): void {
    this.entries.push({
      range: new Range(range.row, range.col, range.rowCount, range.colCount),
      state,
      style: clone(style),
      area,
    });
    this.sheet._invalidate();
  }
  /**
   * The stored states, in insertion order (trial: `cellStates.all()` answers
   * `{range, style, state}` per entry, with the range as a plain record).
   * Designer states (an `owner`) are excluded, like the trial's own list.
   */
  all(): {
    range: { row: number; col: number; rowCount: number; colCount: number };
    style: Partial<Style>;
    state: number;
  }[] {
    return this.entries
      .filter((entry) => !entry.owner)
      .map((entry) => ({
        range: {
          row: entry.range.row,
          col: entry.range.col,
          rowCount: entry.range.rowCount,
          colCount: entry.range.colCount,
        },
        style: clone(entry.style),
        state: entry.state,
      }));
  }
  /** Sottrae l'intervallo indicato dalle voci dell'area specificata, conservando le parti non coinvolte; invalida il rendering. */
  clear(range: Range, area = 3): void {
    this.entries = this.entries.flatMap((entry) => {
      if (entry.area !== area) return [entry];
      const storedRange = entry.range;
      const top = Math.max(storedRange.row, range.row),
        left = Math.max(storedRange.col, range.col);
      const bottom = Math.min(
        storedRange.row + storedRange.rowCount,
        range.row + range.rowCount,
      );
      const right = Math.min(
        storedRange.col + storedRange.colCount,
        range.col + range.colCount,
      );
      if (top >= bottom || left >= right) return [entry];
      const pieces = [
        new Range(
          storedRange.row,
          storedRange.col,
          top - storedRange.row,
          storedRange.colCount,
        ),
        new Range(
          bottom,
          storedRange.col,
          storedRange.row + storedRange.rowCount - bottom,
          storedRange.colCount,
        ),
        new Range(top, storedRange.col, bottom - top, left - storedRange.col),
        new Range(
          top,
          right,
          bottom - top,
          storedRange.col + storedRange.colCount - right,
        ),
      ];
      return pieces
        .filter((piece) => piece.rowCount > 0 && piece.colCount > 0)
        .map((piece) => ({ ...entry, range: piece }));
    });
    this.sheet._invalidate();
  }
  _at(
    row: number,
    col: number,
    area = 3,
  ): { state: number; style: Partial<Style> }[] {
    return this.entries
      .filter(
        ({ range, area: entryArea }) =>
          entryArea === area &&
          row >= range.row &&
          col >= range.col &&
          row < range.row + range.rowCount &&
          col < range.col + range.colCount,
      )
      .map(({ state, style }) => ({ state, style: clone(style) }));
  }
  _replaceOwned(
    owner: string,
    range: Range,
    states: { state: number; style: Partial<Style> }[],
  ): void {
    this.entries = this.entries.filter((entry) => entry.owner !== owner);
    for (const { state, style } of states) {
      this.entries.push({
        owner,
        range: new Range(range.row, range.col, range.rowCount, range.colCount),
        state,
        style: clone(style),
        area: 3,
      });
    }
    this.sheet._invalidate();
  }
  _clearOwned(prefix: string): void {
    this.entries = this.entries.filter(
      (entry) => !entry.owner?.startsWith(prefix),
    );
  }
  _toJSON(): Record<
    string,
    Record<string, { range: Range; style: Partial<Style> }[]>
  > {
    const result: Record<
      string,
      Record<string, { range: Range; style: Partial<Style> }[]>
    > = {};
    for (const entry of this.entries) {
      if (entry.owner) continue;
      const areas = (result[entry.state] ??= {});
      (areas[entry.area] ??= []).push({
        range: entry.range,
        style: clone(entry.style),
      });
    }
    return result;
  }
  _fromJSON(value: unknown): void {
    this.entries = [];
    if (!value || typeof value !== 'object') return;
    for (const [state, rawAreas] of Object.entries(asRecord(value))) {
      if (!rawAreas || typeof rawAreas !== 'object') continue;
      for (const [area, rawEntries] of Object.entries(asRecord(rawAreas))) {
        if (!Array.isArray(rawEntries)) continue;
        const entries: unknown[] = rawEntries;
        for (const raw of entries) {
          // Restore accepts raw range/style fields without imposing new runtime validation.
          const entry = raw as
            { range?: Range; style?: Partial<Style> } | null | undefined;
          const range = entry?.range;
          if (!range || !entry.style) continue;
          this.add(
            new Range(range.row, range.col, range.rowCount, range.colCount),
            Number(state),
            entry.style,
            Number(area),
          );
        }
      }
    }
  }
}
