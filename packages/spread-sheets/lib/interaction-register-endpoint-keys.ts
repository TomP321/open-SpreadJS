import type { InteractionState } from './interaction-state.ts';
import type { CommandManager } from './commands.ts';
import type { Worksheet } from './worksheet.ts';
export function registerEndpointKeys(
  this: InteractionState,
  cm: CommandManager,
  commandJump: (s: Worksheet, r: number, c: number) => void,
): void {
  const endpoint = (
    end: boolean,
    ctrl: boolean,
    extend: boolean,
    usedLast = false,
  ) => {
    const s = this.view.sheet!;
    // TASK 106 (black-box, designer-compare): the Ctrl+End KEY moves to the last cell of the
    // USED RANGE, Excel-style — measured A1 on a fresh sheet and [29,7] with data through row 29
    // and column 7 (ours used to land on the sheet's last cell [199,19]). Shift+Ctrl+End keeps
    // extending to the sheet's last row/column (measured [0,0,200,20] from A1), and so does
    // `commandManager().execute({cmd:'navigationLast'})` (measured row 199 on a fresh sheet),
    // which is why the key runs its own command name. Home/End stay in the current row band.
    const used =
      ctrl && end && !usedLast
        ? { row: s.getRowCount() - 1, col: s.getColumnCount() - 1 }
        : s._usedRange();
    let row: number;
    if (ctrl) row = end ? used.row : 0;
    else row = s.getActiveRowIndex();
    let col = 0;
    if (end) col = ctrl ? used.col : s.getColumnCount() - 1;
    if (ctrl && !extend) {
      commandJump(s, row, col);
      return true;
    }
    // TASK 138 (battery `s-ctrl-shift-home`/`s-ctrl-shift-end`, Windows): unlike the Ctrl+Shift+
    // ARROW extensions (which stay silent and answer with the ACC pair, see `commandExtend`),
    // Ctrl+Shift+Home/End announce the normal public `SelectionChanging`/`SelectionChanged` pair.
    this.selectTo(row, col, extend);
    // TASK 106: scroll to the END of the move, not to the active cell — with Shift+Ctrl+End the
    // active cell stays on the anchor but the trial still scrolls the new selection end into view.
    this.view.showCell(row, col);
    return true;
  };
  const endpointKeys: [boolean, number][] = [
    [false, 36],
    [true, 35],
  ];
  for (const [end, key] of endpointKeys)
    for (const ctrl of [false, true])
      for (const extend of [false, true]) {
        let suffix: string;
        if (ctrl) suffix = end ? 'Last' : 'First';
        else suffix = end ? 'End' : 'Home';
        const name = `${extend ? 'selection' : 'navigation'}${suffix}`;
        if (name === 'navigationLast')
          cm.register(name, { execute: () => endpoint(true, true, false) });
        else
          cm.register(
            name,
            { execute: () => endpoint(end, ctrl, extend) },
            key,
            ctrl,
            extend,
          );
      }
  // Ctrl+End -> last cell of the used range (the trial's keyboard behaviour).
  cm.register(
    'navigationLastCell',
    { execute: () => endpoint(true, true, false, true) },
    35,
    true,
  );
  const pageKeys: [boolean, number][] = [
    [false, 33],
    [true, 34],
  ];
  for (const [down, key] of pageKeys)
    for (const extend of [false, true]) {
      const name = `${extend ? 'selection' : 'navigation'}Page${down ? 'Down' : 'Up'}`;
      cm.register(
        name,
        {
          execute: () => {
            this.pageScroll(down ? 1 : -1, extend);
            return true;
          },
        },
        key,
        false,
        extend,
      );
    }
}
