import { notImplemented } from '../../not-implemented.ts';
import { Slicer } from './slicer.ts';
import {
  PivotTableItemSlicer,
  PivotTableTimelineSlicer,
} from './pivot-slicer.ts';
import { GC } from '../../generated/enums.ts';
import { ensureData } from './collection-lookup.ts';
import type { SlicerCollection } from './collection.ts';
import type { CollectionState } from './collection-state.ts';

const SlicerType = GC.Spread.Sheets.Slicers.SlicerType;

export function slicerCollectionAdd(
  receiver: SlicerCollection,
  slicerName: string,
  targetName: string,
  itemName: string,
  style?: unknown,
  type?: unknown,
): Slicer {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as CollectionState;
  const slicerType = type ?? SlicerType.table;
  if (
    slicerType === SlicerType.pivotTable ||
    slicerType === SlicerType.pivotTimeline
  )
    return state.addPivot(
      slicerName,
      targetName,
      itemName,
      style,
      slicerType === SlicerType.pivotTimeline,
    );
  if (slicerType !== SlicerType.table)
    notImplemented(
      'GC.Spread.Sheets.Slicers.SlicerCollection.add(pivot slicers)',
    );
  const table = state.sheet.tables.findByName(targetName);
  if (!table) throw new Error(`The table ${targetName} does not exist.`);
  const existing = state.get(slicerName);
  const slicer = new Slicer(slicerName);
  slicer._bindSheet(state.sheet);
  const data = ensureData(table);
  slicer.bindData(data, itemName);
  slicer.customProps.slicerCacheName = slicer.nameInFormula();
  // Collection.add accepts unknown style values, forwarding the original value and receiver.
  if (style !== undefined && style !== null)
    (slicer.style as (v: unknown, cb?: boolean) => unknown)(style, false);
  else slicer.customProps.style = 'SlicerStyleLight1';
  if (existing) state.items = state.items.filter((item) => item !== existing);
  state.items.push(slicer);
  slicer._captureAnchors();
  state.sheet._view()?.schedule();
  return slicer;
}

export function slicerCollectionAddPivot(
  receiver: SlicerCollection,
  slicerName: string,
  ptName: string,
  field: string,
  style: unknown,
  timeline: boolean,
): Slicer {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as CollectionState;
  if (!state.sheet.pivotTables?.get(String(ptName)))
    throw new Error(`The pivot table ${ptName} does not exist.`);
  const existing = state.get(slicerName);
  const slicer = timeline
    ? new PivotTableTimelineSlicer(slicerName)
    : new PivotTableItemSlicer(slicerName);
  slicer._bindPivot(state.sheet, String(ptName), String(field));
  // Collection.add accepts unknown style values, forwarding the original value and receiver.
  if (style !== undefined && style !== null)
    (slicer.style as (v: unknown, cb?: boolean) => unknown)(style, false);
  else
    slicer.customProps.style = timeline
      ? 'TimeSlicerStyleLight1'
      : 'SlicerStyleLight1';
  if (existing) state.items = state.items.filter((item) => item !== existing);
  state.items.push(slicer);
  slicer._captureAnchors();
  state.sheet._view()?.schedule();
  return slicer;
}
