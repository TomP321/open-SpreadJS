import type { Interaction } from './interaction.ts';
import type { InteractionFields } from './interaction-private-fields.ts';
import type { InteractionPrivateMethods } from './interaction-private-methods.ts';
/** The implementation sees private state without changing the nominal class contract. */
export type InteractionState = Omit<Interaction, never> &
  InteractionFields &
  InteractionPrivateMethods;
