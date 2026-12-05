import { cellStateTypeLabel } from './CellStatesDialogs.tsx';

/** The label of a state rule's state, mirroring the trial's column. */
export const cfStateLabel = (state: number): string =>
  cellStateTypeLabel(state);
