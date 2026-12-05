import type { JsonRecord } from './serialization.ts';
import type { CommentState } from './comment-model-state.ts';

export const commentRenderMethods = {
  /** Comment box font shorthand for the renderer. */
  _font(): string {
    return `${String(this.prop('fontStyle'))} ${String(this.prop('fontWeight'))} ${String(this.prop('fontSize'))} ${String(this.prop('fontFamily'))}`;
  },
  _padding(): { top: number; right: number; bottom: number; left: number } {
    // Padding is stored in the open property map; its sides are coerced below.
    const padding = this.props.padding as JsonRecord | undefined;
    return {
      top: Number(padding?.top ?? 4),
      right: Number(padding?.right ?? 4),
      bottom: Number(padding?.bottom ?? 4),
      left: Number(padding?.left ?? 4),
    };
  },
} satisfies ThisType<CommentState>;
