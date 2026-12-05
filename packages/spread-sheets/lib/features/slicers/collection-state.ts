import type { Slicer } from './slicer.ts';
import type { Worksheet } from '../../worksheet.ts';
import type { SlicerCollection } from './collection.ts';

export type CollectionState = Omit<SlicerCollection, never> & {
  sheet: Worksheet;
  items: Slicer[];
  addPivot(
    slicerName: string,
    ptName: string,
    field: string,
    style: unknown,
    timeline: boolean,
  ): Slicer;
};
