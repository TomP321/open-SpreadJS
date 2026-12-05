import type { InteractionState } from './interaction-state.ts';
import type { CommandManager } from './commands.ts';
export function registerNavigationKeys(
  this: InteractionState,
  cm: CommandManager,
): void {
  // The 6th tuple field `cyc` marks the Enter/Tab moves (TASK 106): with a multi-cell block
  // selected they cycle the ACTIVE cell through the block (Excel's "Enter moves down through the
  // selection") instead of collapsing it, like the official. The arrow keys stay plain moves.
  const keys: [string, number, number, number, boolean?, boolean?][] = [
    ['navigationLeft', 37, 0, -1],
    ['navigationUp', 38, -1, 0],
    ['navigationRight', 39, 0, 1],
    ['navigationDown', 40, 1, 0],
    ['moveToNextCell', 9, 0, 1, false, true],
    ['moveToPreviousCell', 9, 0, -1, true, true],
    ['commitInputNavigationDown', 13, 1, 0, false, true],
    ['commitInputNavigationUp', 13, -1, 0, true, true],
  ];
  for (const [name, key, dr, dc, shift, cyc] of keys)
    cm.register(
      name,
      {
        execute: () => {
          if (!cyc || !this.moveActiveInBlock(dr, dc)) this.navigate(dr, dc);
          return true;
        },
      },
      key,
      false,
      shift ?? false,
    );
}
