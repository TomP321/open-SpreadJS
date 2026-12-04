import { commentAppearanceMethods } from './comment-appearance.ts';
import { commentJsonMethods } from './comment-json.ts';
import { commentSheetRecordMethods } from './comment-sheet-record.ts';
import { commentRenderMethods } from './comment-render-values.ts';
import type { JsonRecord } from './serialization.ts';
import type { PaddingLike } from './comment-padding.ts';

declare module './comment-class.ts' {
  interface Comment {
    autoSize(value?: boolean): unknown;
    backColor(value?: string): unknown;
    borderColor(value?: string): unknown;
    borderStyle(value?: string): unknown;
    borderWidth(value?: number): unknown;
    commentState(value?: number): number | this;
    displayMode(value?: number): number | this;
    dynamicMove(value?: boolean): unknown;
    dynamicSize(value?: boolean): unknown;
    fontFamily(value?: string): unknown;
    fontSize(value?: string): unknown;
    fontStyle(value?: string): unknown;
    fontWeight(value?: string): unknown;
    foreColor(value?: string): unknown;
    height(value?: number): unknown;
    horizontalAlign(value?: number): unknown;
    indicatorColor(value?: string): unknown;
    indicatorSize(value?: number): unknown;
    location(value?: { x: number; y: number }): { x: number; y: number } | this;
    locked(value?: boolean): unknown;
    lockText(value?: boolean): unknown;
    opacity(value?: number): unknown;
    /** Padding of the comment box: reads back exactly what was set (`undefined` when never set). */
    padding(value?: PaddingLike | null): unknown;
    showShadow(value?: boolean): unknown;
    textDecoration(value?: number): unknown;
    width(value?: number): unknown;
    zIndex(value?: number): unknown;
    toJSON(): JsonRecord;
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
