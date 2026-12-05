import { type Workbook } from '../workbook.ts';
import { type EventInfo, type ModelEvent } from '../events.ts';
import { FormulaHints } from './formula-hints.ts';
import {
  type FunctionDescription,
  FormulaTextBox,
} from './formula-text-box.ts';

interface FormulaTextBoxMembers {
  wb?: Workbook;
  automatic: boolean;
  help: boolean;
  input?: HTMLInputElement | HTMLTextAreaElement | HTMLElement;
  hints?: FormulaHints;
  descriptions: Map<string, FunctionDescription>;
  abort: AbortController;
  host: HTMLElement;
  bound: () => void;
  editChanged: (_event: ModelEvent, info: EventInfo) => void;
  caret(): number;
  setOffset(offset: number): void;
  paint(caret?: number): void;
  key(event: KeyboardEvent): void;
  showSuggestions(): void;
}

export type FormulaTextBoxState = Omit<FormulaTextBox, never> &
  FormulaTextBoxMembers;
