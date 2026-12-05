import type { Workbook } from '../workbook.ts';
import type { Worksheet } from '../worksheet.ts';
import type {
  ThreadedCommentFilterType,
  ThreadedComment,
  ThreadedCommentManager,
} from '../threaded-comments.ts';
import type { ModelEvent, EventInfo } from '../events.ts';

export interface DraftCard {
  row: number;
  col: number;
  element: HTMLElement;
}

export interface CardSpec {
  row: number;
  col: number;
  thread?: ThreadedComment;
  draft?: boolean;
}

export interface PanelState {
  host: HTMLElement;
  root: HTMLElement;
  listElement?: HTMLElement;
  countElement?: HTMLElement;
  badgeElement?: HTMLElement;
  scrollElement?: HTMLElement;
  navigateElement?: HTMLElement;
  filterButton?: HTMLElement;
  dropdown?: HTMLElement;
  wb?: Workbook;
  boundSheet?: Worksheet;
  filter: ThreadedCommentFilterType;
  draft?: DraftCard;
  changed: () => void;
  sheetChanged: (event: ModelEvent, info: EventInfo) => void;
  manager(): ThreadedCommentManager | undefined;
  filtered(): ThreadedComment[];
  bindSheet(): void;
  unbindSheet(): void;
  detachEvents(): void;
  updateFilterUi(): void;
  openDraftCard(): void;
  post(
    editor: HTMLElement,
    thread: ThreadedComment | undefined,
    draft: { row: number; col: number } | undefined,
  ): void;
  buildCard(spec: CardSpec): HTMLElement;
  updateMentions(
    editor: HTMLElement,
    list: HTMLElement,
    hide: () => void,
  ): void;
  insertMention(editor: HTMLElement, userId: string, name: string): void;
  hideButtons(editor: HTMLElement): void;
  render(): void;
  updateNavigate(): void;
}

export function panelState(panel: unknown): PanelState {
  // The extracted helpers access the existing panel's private fields and methods on the same receiver.
  return panel as PanelState;
}
