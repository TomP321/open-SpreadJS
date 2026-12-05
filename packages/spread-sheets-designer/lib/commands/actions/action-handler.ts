import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { Worksheet } from '../../core-internals.ts';

/** Distinguishes a command not handled here from an action that returns void or false. */
export const unhandledAction = Symbol('unhandledAction');
export type ExtraAction = (
  d: Designer,
  name: string,
  args: Record<string, unknown>,
  sheet: Worksheet,
) => boolean | void | typeof unhandledAction;
export type BuiltinAction = (
  d: Designer,
  name: string,
  args: Record<string, unknown>,
  sheet: Worksheet,
  value: unknown,
) => boolean | void | typeof unhandledAction;
