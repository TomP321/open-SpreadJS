import { commentAppearanceMethods } from './comment-appearance.ts';
import { commentJsonMethods } from './comment-json.ts';
import { commentSheetRecordMethods } from './comment-sheet-record.ts';
import { commentRenderMethods } from './comment-render-values.ts';
import type { JsonRecord } from './serialization.ts';
import type { PaddingLike } from './comment-padding.ts';

declare module './comment-class.ts' {
  interface Comment {
    /** @remarks Partial: stores the flag; the note overlay does not automatically size to content. */
    autoSize(value?: boolean): unknown;
    /** @remarks Partial: stored color; the current note overlay uses a fixed background. */
    backColor(value?: string): unknown;
    /** @remarks Partial: stored color; the current overlay uses a fixed border. */
    borderColor(value?: string): unknown;
    /** @remarks Partial: stored style; the current overlay uses a solid border. */
    borderStyle(value?: string): unknown;
    /** @remarks Partial: stores the width; the current overlay uses a fixed one-pixel border. */
    borderWidth(value?: number): unknown;
    /** Select the note interaction state with Comments.CommentState. Direct writes store the state without emitting an event. */
    commentState(value?: number): number | this;
    /** Select persistent or hover visibility with Comments.DisplayMode; direct writes do not themselves refresh the overlay. */
    displayMode(value?: number): number | this;
    /** @remarks Partial: stores the flag; no dynamic note positioning is applied by the overlay. */
    dynamicMove(value?: boolean): unknown;
    /** @remarks Partial: stores the flag; no dynamic note resizing is applied by the overlay. */
    dynamicSize(value?: boolean): unknown;
    /** @remarks Partial: stored font family; the current overlay uses a fixed font. */
    fontFamily(value?: string): unknown;
    /** @remarks Partial: stored CSS font size; the current overlay uses a fixed font size. */
    fontSize(value?: string): unknown;
    /** @remarks Partial: stored font style; the current overlay does not apply it. */
    fontStyle(value?: string): unknown;
    /** @remarks Partial: stored font weight; the current overlay does not apply it. */
    fontWeight(value?: string): unknown;
    /** @remarks Partial: stored color; the current note overlay does not apply it. */
    foreColor(value?: string): unknown;
    /** Height in pixels; an explicit value is used when building the overlay. */
    height(value?: number): unknown;
    /** @remarks Partial: stores alignment; the current overlay does not apply it. */
    horizontalAlign(value?: number): unknown;
    /** Color of the canvas marker on a cell containing a classic note. */
    indicatorColor(value?: string): unknown;
    /** Size of the canvas marker in pixels; zero falls back to the default. */
    indicatorSize(value?: number): unknown;
    /** Box offset record in pixels; returns a copy. @remarks Partial: the overlay computes its own anchor. */
    location(value?: { x: number; y: number }): { x: number; y: number } | this;
    /** @remarks Partial: stores the lock flag; the note overlay does not enforce it. */
    locked(value?: boolean): unknown;
    /** @remarks Partial: stores the flag; the note editor does not enforce it. */
    lockText(value?: boolean): unknown;
    /** @remarks Partial: stores opacity; the current overlay does not apply it. */
    opacity(value?: number): unknown;
    /** Stores the supplied padding object as-is; initially undefined. @remarks Partial: the current overlay uses fixed padding. */
    padding(value?: PaddingLike | null): unknown;
    /** @remarks Partial: stores the shadow flag; the current overlay does not apply it. */
    showShadow(value?: boolean): unknown;
    /** @remarks Partial: stores text decoration; the current overlay does not apply it. */
    textDecoration(value?: number): unknown;
    /** Width in pixels; an explicit value is used when building the overlay. */
    width(value?: number): unknown;
    /** Stored stacking-order value; the manager renumbers entries on set. @remarks Partial: overlay stacking is not derived from it. */
    zIndex(value?: number): unknown;
    /** Serialize text, position and stored appearance; dynamicMove, dynamicSize and fontSize are omitted. */
    toJSON(): JsonRecord;
    /** Replace the note data from a serialized record; does not attach the note to a sheet. */
    fromJSON(data: JsonRecord): void;
    /** Comments created/edited through the UI (or with explicit styling) also serialize into `c`. */
    _materialize(): void;
    _isMaterialized(): boolean;
    /** True when a property was set explicitly (not the built-in default). */
    _explicit(key: string): boolean;
    /** Serialize into the official sheet `c` record (all defaults present). */
    _toSheetRecord(): JsonRecord;
    /** Load from an official sheet `c` record. */
    _fromSheetRecord(record: JsonRecord): void;
    /** Comment box font shorthand for the renderer. */
    _font(): string;
    _padding(): { top: number; right: number; bottom: number; left: number };
  }
}
/** Install extracted methods once, in their original order with class descriptors. */
export function installCommentMethods(prototype: object): void {
  for (const methods of [commentAppearanceMethods, commentJsonMethods, commentSheetRecordMethods, commentRenderMethods]) {
    const descriptors = Object.getOwnPropertyDescriptors(methods);
    for (const descriptor of Object.values(descriptors)) descriptor.enumerable = false;
    Object.defineProperties(prototype, descriptors);
  }
}
