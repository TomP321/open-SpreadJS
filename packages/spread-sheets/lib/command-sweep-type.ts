import type { CommandOptions } from './commands.ts';

/** A command constant; the trial returns raw values (objects/undefined) so the sweep type is wider than `Command`. */
export interface SweepCommand {
  canUndo?: boolean;
  execute(context: unknown, options: CommandOptions, isUndo?: boolean): unknown;
}
