import type { IButtonGroup } from '../types.ts';
import { undoGroup } from './home-undo.ts';
import { clipboardGroup } from './home-clipboard.ts';
import { fontGroup } from './home-font.ts';
import { alignmentGroup } from './home-alignment.ts';
import { numberGroup } from './home-number.ts';
import { stylesGroup } from './home-styles.ts';
import { cellsGroup } from './home-cells.ts';
import { editingGroup } from './home-editing.ts';

export const homeGroups: IButtonGroup[] = [
  undoGroup,
  clipboardGroup,
  fontGroup,
  alignmentGroup,
  numberGroup,
  stylesGroup,
  cellsGroup,
  editingGroup,
];
