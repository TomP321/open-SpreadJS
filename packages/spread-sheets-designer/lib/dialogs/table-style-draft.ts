import type { DesignerApi as Designer } from '../designer-api.ts';
import { recordView } from '../core-internals.ts';
import type { TableElementStyle } from './table-element-style.ts';

/* ----------------------------------------------------------------- dialog --- */

export interface TableStyleDraft {
  name: string;
  element: number;
  styles: Record<string, TableElementStyle>;
  sizes: Record<string, number>;
}

/** The draft `showNewTableStyle` keeps on the designer across the Format... round-trip. */
export function tableStyleDraft(designer: Designer): TableStyleDraft | undefined {
  return recordView(designer)._tableStyleDraft as TableStyleDraft | undefined;
}
