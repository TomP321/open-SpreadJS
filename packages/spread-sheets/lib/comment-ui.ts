import type { WorkbookRenderer } from './rendering.ts';
import type { Worksheet } from './worksheet.ts';
import type { Comment } from './comments.ts';
import type { ThreadedComment, IContentBlock } from './threaded-comments.ts';
import { installCommentUiMethods } from './comment-ui-methods.ts';
import type { CellPos } from './comment-ui-dom.ts';
import type { IconName } from './comment-ui-icons.ts';

/**
 * DOM overlays for comments: classic note boxes/editors and threaded comment
 * cards. Mirrors the official look (yellow note with connector, 261px thread
 * card with avatar, editor, resolve actions) using our own markup and styles.
 */
export { typedTextToBlocks } from './comment-ui-text.ts';

export class CommentUi {
  private layer?: HTMLElement;
  /** One SVG above the grid carrying every visible comment's connector line (TASK 92 item 3). */
  private connectorSvg?: SVGSVGElement;
  private box?: {
    row: number;
    col: number;
    host: HTMLElement;
    textarea?: HTMLTextAreaElement;
    kind: 'comment' | 'thread';
  };
  private pointerHook?: (row: number, col: number) => void;
  private card?: HTMLElement;
  private cardCell?: { row: number; col: number };
  private pointerInUi = false;
  private pendingNewThread = false;

  constructor(readonly view: WorkbookRenderer) {}
  declare private readonly sheet: Worksheet | undefined;
  declare private ensureLayer: () => HTMLElement;
  declare private paintConnectors: () => void;
  declare private cellPos: (row: number, col: number) => CellPos | undefined;
  declare private showCommentBox: (row: number, col: number) => void;
  declare private openEditor: (row: number, col: number, state: number) => void;
  declare private buildCommentHost: (
    comment: Comment,
    edit?: string,
    onEditor?: (t: HTMLTextAreaElement) => void,
  ) => HTMLElement;
  declare private commentAnchor: (
    row: number,
    col: number,
    boxWidth: number,
    boxHeight: number,
  ) => { left: number; top: number };
  declare private closeBox: () => void;
  declare private refreshAlwaysShown: () => void;
  declare private positionBox: () => void;
  declare private showCard: (
    row: number,
    col: number,
    focusEditor?: boolean,
  ) => void;
  declare private buildNewThreadHeader: (
    thread: ThreadedComment,
  ) => HTMLElement;
  declare private buildResolvedHeader: (thread: ThreadedComment) => HTMLElement;
  declare private reopenCard: () => void;
  declare private buildReply: (
    authorId: string,
    message: IContentBlock[],
    createdAt: Date,
    thread: ThreadedComment | undefined,
  ) => HTMLElement;
  declare private showThreadMenu: (
    event: MouseEvent,
    thread: ThreadedComment,
  ) => void;
  declare private editReply: (thread: ThreadedComment) => void;
  declare private buildEditor: (
    row: number,
    col: number,
    thread?: ThreadedComment,
  ) => HTMLElement;
  declare private post: (
    row: number,
    col: number,
    input: HTMLElement,
    thread?: ThreadedComment,
  ) => void;
  declare private svgButton: (
    name: IconName,
    title: string,
    onClick: (event: MouseEvent) => void,
  ) => HTMLElement;
  declare private hasCardFocus: () => boolean;
  declare private closeCard: () => void;
  declare private positionCard: () => void;
}

installCommentUiMethods(CommentUi.prototype);
