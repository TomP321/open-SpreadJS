import type { InteractionState } from './interaction-state.ts';
export const interactionDestroyMethods = {
  destroy(): void {
    this.hints.close();
    this.formulaLayer?.remove();
    for (const layer of this.referenceLayers) layer.remove();
    this.abort.abort();
    if (this.ants) clearInterval(this.ants);
    this.closeMenu();
    this.commentUi.destroy();
  },
} satisfies ThisType<InteractionState>;
export interface InteractionDestroyApi {
  destroy(): void;
}
