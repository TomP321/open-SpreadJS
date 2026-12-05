import type { InteractionState } from './interaction-state.ts';
export const interactionEditingStatusMethods = {
  get isEditing(): boolean {
    return !!this.editing;
  },
} satisfies ThisType<InteractionState>;
export interface InteractionEditingStatusApi {
  readonly isEditing: boolean;
}
