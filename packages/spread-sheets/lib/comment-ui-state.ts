import type { Worksheet } from './worksheet.ts';
import type { Comment } from './comments.ts';
import type { ThreadedComment, IContentBlock } from './threaded-comments.ts';
import type { CommentUi } from './comment-ui.ts';
import type { CellPos } from './comment-ui-dom.ts';
import type { IconName } from './comment-ui-icons.ts';

export interface CommentUiState extends Pick<CommentUi, keyof CommentUi> {
  layer?: HTMLElement;
  connectorSvg?: SVGSVGElement;
  box?: {
    row: number;
    col: number;
    host: HTMLElement;
    textarea?: HTMLTextAreaElement;
    kind: 'comment' | 'thread';
  };
  pointerHook?: (row: number, col: number) => void;
  card?: HTMLElement;
  cardCell?: { row: number; col: number };
  pointerInUi: boolean;
  pendingNewThread: boolean;
  readonly sheet: Worksheet | undefined;
  ensureLayer(): HTMLElement;
  paintConnectors(): void;
  cellPos(row: number, col: number): CellPos | undefined;
  showCommentBox(row: number, col: number): void;
  openEditor(row: number, col: number, state: number): void;
  buildCommentHost(
    comment: Comment,
    edit?: string,
    onEditor?: (t: HTMLTextAreaElement) => void,
  ): HTMLElement;
  commentAnchor(
    row: number,
    col: number,
    boxWidth: number,
    boxHeight: number,
  ): { left: number; top: number };
  closeBox(): void;
  refreshAlwaysShown(): void;
  positionBox(): void;
  showCard(row: number, col: number, focusEditor?: boolean): void;
  buildNewThreadHeader(thread: ThreadedComment): HTMLElement;
  buildResolvedHeader(thread: ThreadedComment): HTMLElement;
  reopenCard(): void;
  buildReply(
    authorId: string,
    message: IContentBlock[],
    createdAt: Date,
    thread: ThreadedComment | undefined,
  ): HTMLElement;
  showThreadMenu(event: MouseEvent, thread: ThreadedComment): void;
  editReply(thread: ThreadedComment): void;
  buildEditor(row: number, col: number, thread?: ThreadedComment): HTMLElement;
  post(
    row: number,
    col: number,
    input: HTMLElement,
    thread?: ThreadedComment,
  ): void;
  svgButton(
    name: IconName,
    title: string,
    onClick: (event: MouseEvent) => void,
  ): HTMLElement;
  hasCardFocus(): boolean;
  closeCard(): void;
  positionCard(): void;
}
