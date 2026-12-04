import type { JsonRecord } from './serialization.ts';

export interface CommentState {
  content: string;
  row: number;
  col: number;
  props: JsonRecord;
  locationValue: { x: number; y: number };
  locationSet: boolean;
  explicit: Set<string>;
  materialized: boolean;
  prop(key: string, value?: unknown): unknown;
}
