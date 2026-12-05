import type { InteractionState } from './interaction-state.ts';
export const interactionDateChordMethods = {
  /** TASK 110 trial behaviour of the date chord: type today's m/d/yyyy into the cell editor. */
  insertDateChord(): void {
    const now = new Date();
    this.startEdit(
      false,
      `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`,
    );
  },
} satisfies ThisType<InteractionState>;
