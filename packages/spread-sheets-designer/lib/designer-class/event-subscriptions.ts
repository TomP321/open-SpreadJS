import type { Designer } from '../designer.ts';
import type { DesignerEventHandler } from '../designer-api.ts';
import { globalEvents } from '../designer-registry.ts';
import { designerPrivateState } from './private-state.ts';

export function designerBind(
  designer: Designer,
  type: string,
  fn?: DesignerEventHandler,
): void {
  const state = designerPrivateState(designer);
  if (!fn) return;
  for (const handler of globalEvents.get(type) ?? [])
    if (handler === fn) return;
  const set = globalEvents.get(type) ?? new Set<DesignerEventHandler>();
  set.add(fn);
  globalEvents.set(type, set);
  (state.events[type] ??= []).push(fn);
}

export function designerUnbind(
  designer: Designer,
  type: string,
  fn?: DesignerEventHandler,
): void {
  const state = designerPrivateState(designer);
  const set = globalEvents.get(type);
  if (!set) return;
  if (fn) set.delete(fn);
  else set.clear();
  state.events[type] = [...set];
}

export function designerUnbindAll(designer: Designer): void {
  const state = designerPrivateState(designer);
  // TASK 129: drop every handler this designer registered from the module-level
  // `globalEvents` bus too. Clearing only `this.events` kept destroyed designers
  // reachable from the global bus (each create/destroy cycle grew the listener set).
  for (const type of Object.keys(state.events)) {
    const set = globalEvents.get(type);
    if (!set) continue;
    for (const fn of state.events[type] ?? []) set.delete(fn);
    if (!set.size) globalEvents.delete(type);
  }
  state.events = {};
}
