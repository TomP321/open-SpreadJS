import type { SlotAccess } from './sparkline-ex-slots.ts';
import type { EvalContext } from '../calc/evaluate.ts';
export type Recorder = (
  slots: SlotAccess,
  ctx: EvalContext | undefined,
) => Record<string, unknown>;
export const missing = (value: unknown): unknown =>
  value === undefined ? null : value;
