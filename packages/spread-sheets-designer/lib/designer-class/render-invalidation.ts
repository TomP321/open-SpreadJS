import type { Designer } from "../designer.ts";
import { designerPrivateState } from "./private-state.ts";

export function designerInvalidate(designer: Designer): void {
  const state = designerPrivateState(designer);
  if (state.disposed || state.frame) return;
  state.frame = requestAnimationFrame(() => {
    state.frame = 0;
    if (state.disposed) return;
    state.version++;
    for (const subscriber of state.subscribers) subscriber();
  });
}

export function designerInvalidateNow(designer: Designer): void {
  const state = designerPrivateState(designer);
  if (state.disposed) return;
  if (state.frame) {
    cancelAnimationFrame(state.frame);
    state.frame = 0;
  }
  state.version++;
  for (const subscriber of state.subscribers) subscriber();
}
