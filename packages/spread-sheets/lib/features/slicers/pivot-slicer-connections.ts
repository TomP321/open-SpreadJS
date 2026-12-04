import type { PivotBoundSlicer } from './pivot-bound-slicer.ts';
import { findPivotTarget } from './pivot-slicer-target.ts';
import type { PivotSlicerTarget } from './pivot-slicer-target.ts';
import type { PivotConnectionState } from './pivot-connection-state.ts';

export function pivotConnectionNames(receiver: PivotBoundSlicer): string[] {
    const list = receiver.customProps.pivotTables;
    if (!Array.isArray(list)) { receiver.customProps.pivotTables = []; return []; }
    // The same raw array is mutated by connect/disconnect; no copy or normalization.
    return list as string[];
  }

export function pivotConnectionTargets(receiver: PivotBoundSlicer): PivotSlicerTarget[] {
  // Internal view of the original receiver, keeping the private fields and prototype methods intact.
  const state = receiver as unknown as PivotConnectionState;
    const out: PivotSlicerTarget[] = [];
    for (const name of state.names()) {
      const pivot = findPivotTarget(state._sheet, name);
      if (pivot) out.push(pivot);
    }
    return out;
  }

export function connectPivotSlicer(receiver: PivotBoundSlicer, ptName: string): void {
  // Internal view of the original receiver, keeping the private fields and prototype methods intact.
  const state = receiver as unknown as PivotConnectionState;
    const name = String(ptName);
    if (state.names().includes(name)) return;
    if (!findPivotTarget(state._sheet, name)) throw new Error(`The pivot table ${name} does not exist.`);
    state.names().push(name);
    state.pushSelection();
  }

export function disconnectPivotSlicer(receiver: PivotBoundSlicer, ptName: string): void {
  // Internal view of the original receiver, keeping the private fields and prototype methods intact.
  const state = receiver as unknown as PivotConnectionState;
    const name = String(ptName);
    const list = state.names();
    if (!list.includes(name)) return;
    // Trial: disconnecting keeps the pivot's current filter (the slicer keeps
    // its own selection and re-applies it on a later connect).
    state.customProps.pivotTables = list.filter(item => item !== name);
  }

export function connectPivotObject(receiver: PivotBoundSlicer, pivot: object): void {
  // Internal view of the original receiver, keeping the private fields and prototype methods intact.
  const state = receiver as unknown as PivotConnectionState;
    // Duck-typed pivot registration requires the name getter.
    const name = (pivot as { name(): string }).name();
    if (state.names().includes(name)) return;
    if (!findPivotTarget(state._sheet, name)) return;
    state.names().push(name);
    state.pushSelection();
  }
