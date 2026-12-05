import type { TableElementStyle } from '../dialogs/TableStyleDialogs.tsx';
import type { CellStateRow } from '../dialogs/CellStatesDialogs.tsx';

/** The dialog draft: element key -> the style the user formatted (trial: only the
 *  touched elements are written into the theme). */
export interface TableStyleDraft {
  name: string;
  element: number;
  styles: Record<string, TableElementStyle>;
  sizes: Record<string, number>;
}

/* ---------------------------------------------------------- cell states --- */

export interface CellStatesDraft {
  rows: CellStateRow[] | null;
  creating: CellStateRow | null;
}

/* --------------------------------------- TASK 93: New Pivot Table Style --- */

/** The draft `showNewPivotTableStyleDialog` keeps across the Format... round-trip. */
export interface PivotStyleDraft extends TableStyleDraft {
  /** The custom theme being modified (undefined for a fresh style). */
  original?: string;
}
