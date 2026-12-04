import type { Slicer } from './slicer.ts';
import type { PivotSlicerTarget } from './pivot-slicer-target.ts';
import type { PivotSlicerData } from './pivot-item-data.ts';
import type { PivotTimelineData } from './pivot-timeline-data.ts';

export interface PivotConnectionState extends Slicer {
  names(): string[];
  pivots(): PivotSlicerTarget[];
  fieldName(): string;
  pushSelection(): void;
  _refreshData(): void;
  _pending?: number[] | null;
  _applySelectionIndexes(indexes: readonly number[]): void;
  _dataKeys(): readonly string[];
}

export interface PivotItemState extends PivotConnectionState {
  pivotData: PivotSlicerData | null;
}

export interface PivotTimelineState extends PivotConnectionState {
  timelineData: PivotTimelineData | null;
  initExtent(): void;
  selectedFrom: number | null;
  selectedTo: number | null;
  scrollTime: number;
}
