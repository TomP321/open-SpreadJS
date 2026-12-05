import { type Workbook } from '../workbook.ts';
import { type EventInfo, type ModelEvent } from '../events.ts';
import type { FormulaEditor } from './formula-panel.ts';

interface FormulaEditorMembers {
  input: HTMLTextAreaElement;
  panel: HTMLElement;
  hints?: HTMLElement;
  wb?: Workbook;
  bound: (_event: ModelEvent, info: EventInfo) => void;
  detachEvents(): void;
  readCell(row: number, col: number): void;
  openHints(): void;
  closeHints(): void;
}

export type FormulaEditorState = Omit<FormulaEditor, never> &
  FormulaEditorMembers;
