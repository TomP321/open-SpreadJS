import type { Spec } from "./spec.ts";
import { rc } from "./resources.ts";

export const createUndoSpecs = (): Record<string, Spec> => ({
  undo: {
    title: rc("undo"),
    iconClass: "gc-accessbar-undo",
    direction: "vertical",
  },
  redo: { title: rc("redo"), iconClass: "gc-accessbar-redo" },
  /* The trial labels its Undo/Redo list containers with the raw command key in every language
   * (aria-label/title = 'undoList'/'redoList') — keep the literals for parity (shell.spec). */
  undoList: { title: "undoList", type: "dropdown" },
  redoList: { title: "redoList", type: "dropdown" },
});
