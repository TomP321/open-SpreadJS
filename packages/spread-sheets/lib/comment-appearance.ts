import { COMMENT_DEFAULTS } from './comment-defaults.ts';
import type { PaddingLike } from './comment-padding.ts';
import type { CommentState } from './comment-model-state.ts';

export const commentAppearanceMethods = {
  autoSize(value?: boolean): unknown {
    return this.prop('autoSize', value);
  },
  backColor(value?: string): unknown {
    return this.prop('backColor', value);
  },
  borderColor(value?: string): unknown {
    return this.prop('borderColor', value);
  },
  borderStyle(value?: string): unknown {
    return this.prop('borderStyle', value);
  },
  borderWidth(value?: number): unknown {
    return this.prop('borderWidth', value);
  },
  commentState<T extends CommentState>(this: T, value?: number): number | T {
    if (value === undefined)
      return Number(this.props.commentState ?? COMMENT_DEFAULTS.commentState);
    this.props.commentState = value;
    return this;
  },
  displayMode<T extends CommentState>(this: T, value?: number): number | T {
    if (value === undefined)
      return Number(this.props.displayMode ?? COMMENT_DEFAULTS.displayMode);
    this.props.displayMode = value;
    return this;
  },
  dynamicMove(value?: boolean): unknown {
    return this.prop('dynamicMove', value);
  },
  dynamicSize(value?: boolean): unknown {
    return this.prop('dynamicSize', value);
  },
  fontFamily(value?: string): unknown {
    return this.prop('fontFamily', value);
  },
  fontSize(value?: string): unknown {
    return this.prop('fontSize', value);
  },
  fontStyle(value?: string): unknown {
    return this.prop('fontStyle', value);
  },
  fontWeight(value?: string): unknown {
    return this.prop('fontWeight', value);
  },
  foreColor(value?: string): unknown {
    return this.prop('foreColor', value);
  },
  height(value?: number): unknown {
    return this.prop('height', value);
  },
  horizontalAlign(value?: number): unknown {
    return this.prop('horizontalAlign', value);
  },
  indicatorColor(value?: string): unknown {
    return this.prop('indicatorColor', value);
  },
  indicatorSize(value?: number): unknown {
    return this.prop('indicatorSize', value);
  },
  location<T extends CommentState>(
    this: T,
    value?: { x: number; y: number },
  ): { x: number; y: number } | T {
    if (value === undefined) return { ...this.locationValue };
    this.locationValue = { x: Number(value.x), y: Number(value.y) };
    this.locationSet = true;
    return this;
  },
  locked(value?: boolean): unknown {
    return this.prop('locked', value);
  },
  lockText(value?: boolean): unknown {
    return this.prop('lockText', value);
  },
  opacity(value?: number): unknown {
    return this.prop('opacity', value);
  },
  /** Padding of the comment box: reads back exactly what was set (`undefined` when never set). */
  padding(value?: PaddingLike | null): unknown {
    if (value === undefined) return this.props.padding;
    this.props.padding = value;
    return this;
  },
  showShadow(value?: boolean): unknown {
    return this.prop('showShadow', value);
  },
  textDecoration(value?: number): unknown {
    return this.prop('textDecoration', value);
  },
  width(value?: number): unknown {
    return this.prop('width', value);
  },
  zIndex(value?: number): unknown {
    return this.prop('zIndex', value);
  },
} satisfies ThisType<CommentState>;
