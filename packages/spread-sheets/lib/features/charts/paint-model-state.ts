import type { JsonRecord } from './types.ts';
import type { PaintGroup } from './paint-model-types.ts';

export interface PaintModelState {
  model: PaintGroup[];
  dataMin: number;
  dataMax: number;
  xMin: number;
  xMax: number;
  primaryValueAxis: JsonRecord;
  primaryPercent: boolean;
  primaryAreaStacked: boolean;
  secMin: number;
  secMax: number;
  primaryCategoryAxis: JsonRecord;
  scatter: boolean;
  radar: boolean;
  secondaryStockSeen: boolean;
  bubbleMax: number;
}
