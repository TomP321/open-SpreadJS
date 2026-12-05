import { commentLayerMethods } from './comment-ui-layer.ts';
import { commentConnectorMethods } from './comment-ui-connectors.ts';
import { commentPointerMethods } from './comment-ui-pointer.ts';
import { commentEditMethods } from './comment-ui-edit.ts';
import { commentThreadActions } from './comment-ui-thread-actions.ts';
import { commentBoxMethods } from './comment-ui-box.ts';
import { commentBoxLayoutMethods } from './comment-ui-box-layout.ts';
import { commentCardMethods } from './comment-ui-card.ts';
import { commentReplyMethods } from './comment-ui-reply.ts';
import { commentMenuMethods } from './comment-ui-menu.ts';
import { commentEditorMethods } from './comment-ui-editor.ts';
import { commentPostMethods } from './comment-ui-post.ts';
import type { ThreadedComment } from './threaded-comments.ts';

declare module './comment-ui.ts' {
  interface CommentUi {
    /** TASK 136: set by the interaction so a click on the comment box can reset the copy. */
    setPointerHook(fn: (row: number, col: number) => void): void;
    /** True while the given pointer event targets our overlay (grid must ignore it). */
    consumes(target: EventTarget | null): boolean;
    isOpen(): boolean;
    /** Handle hover over a viewport cell from the grid pointer handler. */
    hover(row: number, col: number): void;
    /** Called when the grid pointer left any comment/thread cell. */
    hoverOut(): void;
    /** Show the comment box / thread card for a clicked cell. */
    reveal(row: number, col: number): void;
    /** Commit any open classic-comment editor (state -> idle). Clicking the same cell keeps it open. */
    commit(keepRow?: number, keepCol?: number): void;
    /** Escape handling; returns true when consumed. */
    keydown(event: KeyboardEvent): boolean;
    /** Insert a classic comment at the active cell and open its editor. */
    insertComment(): void;
    /** Edit the classic comment at the active cell (state 2). */
    editComment(): void;
    /** Toggle display mode of all comments (Show/Hide Comments command). */
    toggleComments(): void;
    /** Open the threaded card (New/Reply ribbon commands). */
    openThread(activeCell?: boolean): void;
    deleteThread(): void;
    /** Cycle the active cell to the previous/next thread; returns the thread found. */
    stepThread(next: boolean): ThreadedComment | undefined;
    /** Reposition overlays after scroll/zoom. */
    sync(): void;
    destroy(): void;
  }
}
/** Install extracted methods once, in their original order with class descriptors. */
export function installCommentUiMethods(prototype: object): void {
  for (const methods of [
    commentLayerMethods,
    commentConnectorMethods,
    commentPointerMethods,
    commentEditMethods,
    commentThreadActions,
    commentBoxMethods,
    commentBoxLayoutMethods,
    commentCardMethods,
    commentReplyMethods,
    commentMenuMethods,
    commentEditorMethods,
    commentPostMethods,
  ]) {
    const descriptors = Object.getOwnPropertyDescriptors(methods);
    for (const descriptor of Object.values(descriptors))
      descriptor.enumerable = false;
    Object.defineProperties(prototype, descriptors);
  }
}
