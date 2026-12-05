/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 138 dev-only battery: Windows keyboard parity in the GRID (navigation, selection,
// editing, formatting/structure chords). The SAME case list runs on `?side=official` and
// `?side=ours` with `?platform=win`; a Playwright runner clicks the anchor cell (real mouse),
// types/presses real keys, and reads `end()` state after every case. Each case compares:
// active cell, selections, workbook JSON delta vs the scenario base, editing state + editor
// text, open dialogs/menus, hidden rows/cols, spans, charts and the bound-event log
// (event name + key args). `mode: 'designer' | 'plain'` — plain installs a bare
// `new GC.Spread.Sheets.Workbook(host)` overlay so the Designer ribbon is not in the loop.
//
// Scenario `main` (shared data contract, A1-style coordinates in brackets):
//   A1:C5 region   [0,0..4,2]  header + numbers
//   F8 [7,5]=6, F12 [11,5]=9, F15 [14,5]=1 (row 14 HIDDEN), F17 [16,5]=3  -> Ctrl+Down chain + hidden-row jump
//   G13 [12,6]=7, J13 [12,9]=9                                            -> Ctrl+Right along row 12
//   C10:D11 merged [9,2,2,2]                                              -> arrows/jumps across the merge
//   H hidden column [*,7]; G21 [20,6]=5 F21 [20,5]=5                      -> arrows across hidden col
//   A6 [5,0]=21 A7:A8 empty                                               -> Ctrl+D fill target
//   D6 [5,3]='z' D7 [6,3]='z2' (D7 part of the fill row)                  -> Ctrl+R fill target
//   B6 [5,1]='=A6*2'                                                       -> fill keeps relative formula
//   sheet "Extra" with A1=1                                               -> Ctrl+PageUp/Down
// Scenario `frozen`: same data, freezePane(2,1). Scenario `table`: same data + A1:C5 as Table "tbl".

export type BattCase = {
  id: string;
  group: 'nav' | 'sel' | 'edit' | 'fmt';
  scenario: 'main' | 'frozen' | 'table';
  focus: [number, number];
  sel?: [number, number, number, number];
  type?: string;
  keys: string[];
  langIt?: boolean;
  note?: string;
};

export const CASES: BattCase[] = [
  // ---------- 1. navigation ----------
  {
    id: 'n-arrow-up',
    group: 'nav',
    scenario: 'main',
    focus: [3, 2],
    keys: ['ArrowUp'],
  },
  {
    id: 'n-arrow-down',
    group: 'nav',
    scenario: 'main',
    focus: [3, 2],
    keys: ['ArrowDown'],
  },
  {
    id: 'n-arrow-left',
    group: 'nav',
    scenario: 'main',
    focus: [3, 2],
    keys: ['ArrowLeft'],
  },
  {
    id: 'n-arrow-right',
    group: 'nav',
    scenario: 'main',
    focus: [3, 2],
    keys: ['ArrowRight'],
  },
  {
    id: 'n-ctrl-right-run',
    group: 'nav',
    scenario: 'main',
    focus: [1, 0],
    keys: ['Control+ArrowRight'],
    note: 'filled run edge',
  },
  {
    id: 'n-ctrl-right-gap',
    group: 'nav',
    scenario: 'main',
    focus: [12, 6],
    keys: ['Control+ArrowRight'],
    note: 'G13 -> J13',
  },
  {
    id: 'n-ctrl-right-edge',
    group: 'nav',
    scenario: 'main',
    focus: [12, 9],
    keys: ['Control+ArrowRight'],
    note: 'empty to sheet edge',
  },
  {
    id: 'n-ctrl-left',
    group: 'nav',
    scenario: 'main',
    focus: [12, 9],
    keys: ['Control+ArrowLeft'],
  },
  {
    id: 'n-ctrl-down-run',
    group: 'nav',
    scenario: 'main',
    focus: [7, 5],
    keys: ['Control+ArrowDown'],
    note: 'F8 -> F12 (skips nothing)',
  },
  {
    id: 'n-ctrl-down-hidden',
    group: 'nav',
    scenario: 'main',
    focus: [11, 5],
    keys: ['Control+ArrowDown'],
    note: 'over hidden row 14',
  },
  {
    id: 'n-ctrl-up',
    group: 'nav',
    scenario: 'main',
    focus: [16, 5],
    keys: ['Control+ArrowUp'],
  },
  {
    id: 'n-ctrl-right-emptystart',
    group: 'nav',
    scenario: 'main',
    focus: [12, 8],
    keys: ['Control+ArrowRight'],
    note: 'empty I13 -> J13',
  },
  {
    id: 'n-ctrl-right-merged',
    group: 'nav',
    scenario: 'main',
    focus: [10, 1],
    keys: ['Control+ArrowRight'],
    note: 'into merged C10:D11',
  },
  {
    id: 'n-arrow-right-merged',
    group: 'nav',
    scenario: 'main',
    focus: [9, 2],
    keys: ['ArrowRight'],
    note: 'merged start',
  },
  {
    id: 'n-arrow-down-merged',
    group: 'nav',
    scenario: 'main',
    focus: [9, 2],
    keys: ['ArrowDown'],
  },
  {
    id: 'n-arrow-down-merged-again',
    group: 'nav',
    scenario: 'main',
    focus: [10, 2],
    keys: ['ArrowDown'],
    note: 'inside merge -> below it',
  },
  {
    id: 'n-arrow-down-merged-last',
    group: 'nav',
    scenario: 'main',
    focus: [11, 2],
    keys: ['ArrowDown'],
    note: 'from merge last row',
  },
  {
    id: 'n-arrow-right-merged-inside',
    group: 'nav',
    scenario: 'main',
    focus: [10, 2],
    keys: ['ArrowRight'],
    note: 'merge interior rightwards',
  },
  {
    id: 'n-click-merge-interior',
    group: 'nav',
    scenario: 'main',
    focus: [10, 2],
    keys: [],
    note: 'click inside merge: span selected, active where',
  },
  {
    id: 'n-ctrl-end-again',
    group: 'nav',
    scenario: 'main',
    focus: [20, 9],
    keys: ['Control+End'],
    note: 'already at used end',
  },
  {
    id: 'n-arrow-down-hidden',
    group: 'nav',
    scenario: 'main',
    focus: [13, 5],
    keys: ['ArrowDown'],
    note: 'skip hidden row 14',
  },
  {
    id: 'n-arrow-up-hidden',
    group: 'nav',
    scenario: 'main',
    focus: [15, 5],
    keys: ['ArrowUp'],
  },
  {
    id: 'n-arrow-right-hidden-col',
    group: 'nav',
    scenario: 'main',
    focus: [20, 6],
    keys: ['ArrowRight'],
    note: 'skip hidden col H',
  },
  {
    id: 'n-home',
    group: 'nav',
    scenario: 'main',
    focus: [3, 5],
    keys: ['Home'],
  },
  { id: 'n-end', group: 'nav', scenario: 'main', focus: [3, 0], keys: ['End'] },
  {
    id: 'n-ctrl-home',
    group: 'nav',
    scenario: 'main',
    focus: [16, 8],
    keys: ['Control+Home'],
  },
  {
    id: 'n-ctrl-end',
    group: 'nav',
    scenario: 'main',
    focus: [0, 0],
    keys: ['Control+End'],
    note: 'used range end',
  },
  {
    id: 'n-page-down',
    group: 'nav',
    scenario: 'main',
    focus: [2, 2],
    keys: ['PageDown'],
  },
  {
    id: 'n-page-up-near',
    group: 'nav',
    scenario: 'main',
    focus: [10, 2],
    keys: ['PageUp'],
    note: 'PageUp < 1 page from top',
  },
  {
    id: 'n-page-up',
    group: 'nav',
    scenario: 'main',
    focus: [10, 2],
    keys: ['PageUp'],
  },
  {
    id: 'n-alt-page-down',
    group: 'nav',
    scenario: 'main',
    focus: [2, 2],
    keys: ['Alt+PageDown'],
    note: 'horizontal page scroll',
  },
  {
    id: 'n-alt-page-up',
    group: 'nav',
    scenario: 'main',
    focus: [2, 12],
    keys: ['Alt+PageUp'],
  },
  {
    id: 'n-ctrl-page-down',
    group: 'nav',
    scenario: 'main',
    focus: [1, 1],
    keys: ['Control+PageDown'],
    note: 'next sheet',
  },
  {
    id: 'n-ctrl-page-up',
    group: 'nav',
    scenario: 'main',
    focus: [1, 1],
    sel: undefined,
    keys: ['Control+PageUp'],
    note: 'previous sheet (stays on first)',
  },
  {
    id: 'n-tab-single',
    group: 'nav',
    scenario: 'main',
    focus: [18, 3],
    keys: ['Tab'],
  },
  {
    id: 'n-shift-tab-single',
    group: 'nav',
    scenario: 'main',
    focus: [18, 3],
    keys: ['Shift+Tab'],
  },
  {
    id: 'n-enter-single',
    group: 'nav',
    scenario: 'main',
    focus: [18, 3],
    keys: ['Enter'],
  },
  {
    id: 'n-shift-enter-single',
    group: 'nav',
    scenario: 'main',
    focus: [18, 3],
    keys: ['Shift+Enter'],
  },
  {
    id: 'n-tab-cycle4',
    group: 'nav',
    scenario: 'main',
    focus: [16, 8],
    sel: [16, 8, 3, 3],
    keys: ['Tab', 'Tab', 'Tab', 'Tab'],
    note: 'wrap order in 3x3 block',
  },
  {
    id: 'n-enter-cycle4',
    group: 'nav',
    scenario: 'main',
    focus: [16, 8],
    sel: [16, 8, 3, 3],
    keys: ['Enter', 'Enter', 'Enter', 'Enter'],
  },
  {
    id: 'n-shift-tab-cycle2',
    group: 'nav',
    scenario: 'main',
    focus: [16, 8],
    sel: [16, 8, 3, 3],
    keys: ['Shift+Tab', 'Shift+Tab'],
  },
  {
    id: 'n-shift-enter-cycle2',
    group: 'nav',
    scenario: 'main',
    focus: [18, 10],
    sel: [16, 8, 3, 3],
    keys: ['Shift+Enter', 'Shift+Enter'],
  },
  {
    id: 'n-frz-arrow-down',
    group: 'nav',
    scenario: 'frozen',
    focus: [1, 1],
    keys: ['ArrowDown', 'ArrowDown', 'ArrowDown'],
  },
  {
    id: 'n-frz-ctrl-home',
    group: 'nav',
    scenario: 'frozen',
    focus: [10, 5],
    keys: ['Control+Home'],
  },
  {
    id: 'n-frz-ctrl-right',
    group: 'nav',
    scenario: 'frozen',
    focus: [3, 0],
    keys: ['Control+ArrowRight'],
  },
  {
    id: 'n-frz-page-down',
    group: 'nav',
    scenario: 'frozen',
    focus: [3, 3],
    keys: ['PageDown'],
  },
  // TASK 138: a PageUp that really moves (the trial's `page` event order, live-probed from row 50).
  {
    id: 'n-page-up-moves',
    group: 'nav',
    scenario: 'main',
    focus: [50, 2],
    keys: ['PageUp'],
    note: 'PageUp that moves: ACC before LeaveCell',
  },
  // ---------- 2. selection ----------
  {
    id: 's-shift-arrow-x3',
    group: 'sel',
    scenario: 'main',
    focus: [2, 2],
    keys: ['Shift+ArrowDown', 'Shift+ArrowDown', 'Shift+ArrowRight'],
  },
  {
    id: 's-ctrl-shift-right',
    group: 'sel',
    scenario: 'main',
    focus: [12, 6],
    keys: ['Control+Shift+ArrowRight'],
  },
  {
    id: 's-ctrl-shift-down',
    group: 'sel',
    scenario: 'main',
    focus: [7, 5],
    keys: ['Control+Shift+ArrowDown'],
  },
  {
    id: 's-ctrl-shift-left',
    group: 'sel',
    scenario: 'main',
    focus: [2, 2],
    keys: ['Control+Shift+ArrowLeft'],
  },
  {
    id: 's-ctrl-shift-up',
    group: 'sel',
    scenario: 'main',
    focus: [2, 2],
    keys: ['Control+Shift+ArrowUp'],
  },
  {
    id: 's-shift-page-down',
    group: 'sel',
    scenario: 'main',
    focus: [2, 2],
    keys: ['Shift+PageDown'],
  },
  {
    id: 's-shift-page-up',
    group: 'sel',
    scenario: 'main',
    focus: [20, 2],
    keys: ['Shift+PageUp'],
  },
  {
    id: 's-shift-space',
    group: 'sel',
    scenario: 'main',
    focus: [3, 4],
    keys: ['Shift+Space'],
  },
  {
    id: 's-ctrl-space',
    group: 'sel',
    scenario: 'main',
    focus: [3, 4],
    keys: ['Control+Space'],
  },
  {
    id: 's-ctrl-a-once',
    group: 'sel',
    scenario: 'main',
    focus: [2, 1],
    keys: ['Control+a'],
    note: 'current region',
  },
  {
    id: 's-ctrl-a-twice',
    group: 'sel',
    scenario: 'main',
    focus: [2, 1],
    keys: ['Control+a', 'Control+a'],
    note: 'then whole sheet',
  },
  {
    id: 's-ctrl-a-table-once',
    group: 'sel',
    scenario: 'table',
    focus: [2, 1],
    keys: ['Control+a'],
    note: 'inside Table tbl',
  },
  {
    id: 's-ctrl-a-table-twice',
    group: 'sel',
    scenario: 'table',
    focus: [2, 1],
    keys: ['Control+a', 'Control+a'],
  },
  {
    id: 's-ctrl-a-table-thrice',
    group: 'sel',
    scenario: 'table',
    focus: [2, 1],
    keys: ['Control+a', 'Control+a', 'Control+a'],
  },
  {
    id: 's-shift-home',
    group: 'sel',
    scenario: 'main',
    focus: [3, 5],
    keys: ['Shift+Home'],
  },
  {
    id: 's-shift-end',
    group: 'sel',
    scenario: 'main',
    focus: [3, 0],
    keys: ['Shift+End'],
  },
  {
    id: 's-ctrl-shift-home',
    group: 'sel',
    scenario: 'main',
    focus: [3, 5],
    keys: ['Control+Shift+Home'],
  },
  {
    id: 's-ctrl-shift-end',
    group: 'sel',
    scenario: 'main',
    focus: [0, 0],
    keys: ['Control+Shift+End'],
  },
  {
    id: 's-f8-extend',
    group: 'sel',
    scenario: 'main',
    focus: [2, 2],
    keys: ['F8', 'ArrowDown', 'ArrowRight'],
    note: 'F8 extend mode',
  },
  {
    id: 's-f8-off',
    group: 'sel',
    scenario: 'main',
    focus: [2, 2],
    keys: ['F8', 'ArrowDown', 'F8', 'ArrowDown'],
    note: 'F8 toggles off',
  },
  {
    id: 's-f8-cancel',
    group: 'sel',
    scenario: 'main',
    focus: [2, 2],
    keys: ['F8', 'ArrowDown', 'Escape'],
  },
  // TASK 138: an arrow extension whose ACTIVE cell is not the block's top-left (the trial's silent
  // rule keys on the selection's top-left, not on the jump target).
  {
    id: 's-ctrl-shift-block-left',
    group: 'sel',
    scenario: 'main',
    focus: [2, 2],
    sel: [2, 0, 1, 3],
    keys: ['Control+Shift+ArrowLeft'],
    note: 'active not at tl: does the tl rule hold',
  },
  // ---------- 3. editing ----------
  {
    id: 'e-f2-open',
    group: 'edit',
    scenario: 'main',
    focus: [1, 1],
    keys: ['F2'],
    note: 'editor over 120',
  },
  {
    id: 'e-f2-arrow-enter',
    group: 'edit',
    scenario: 'main',
    focus: [1, 1],
    keys: ['F2', 'ArrowRight', 'Enter'],
  },
  {
    id: 'e-f2-esc',
    group: 'edit',
    scenario: 'main',
    focus: [1, 1],
    keys: ['F2', 'Escape'],
  },
  {
    id: 'e-type-replace',
    group: 'edit',
    scenario: 'main',
    focus: [1, 1],
    type: 'x',
    keys: [],
  },
  {
    id: 'e-type-commit-tab',
    group: 'edit',
    scenario: 'main',
    focus: [1, 1],
    type: '77',
    keys: ['Tab'],
  },
  {
    id: 'e-type-commit-enter',
    group: 'edit',
    scenario: 'main',
    focus: [1, 1],
    type: '77',
    keys: ['Enter'],
  },
  {
    id: 'e-type-cancel-esc',
    group: 'edit',
    scenario: 'main',
    focus: [1, 1],
    type: '77',
    keys: ['Escape'],
  },
  {
    id: 'e-alt-enter',
    group: 'edit',
    scenario: 'main',
    focus: [1, 1],
    keys: ['F2', 'Alt+Enter'],
    note: 'newline in editor',
  },
  {
    id: 'e-alt-enter-commit',
    group: 'edit',
    scenario: 'main',
    focus: [1, 1],
    keys: ['F2', 'Alt+Enter', 'type:x', 'Enter'],
    note: 'committed comment/newline value + display text',
  },
  {
    id: 'e-ctrl-enter-commit',
    group: 'edit',
    scenario: 'main',
    focus: [16, 12],
    sel: [16, 12, 3, 2],
    type: '5',
    keys: ['Control+Enter', 'Enter'],
    note: 'Ctrl+Enter then Enter',
  },
  {
    id: 'e-enter-blank',
    group: 'edit',
    scenario: 'main',
    focus: [25, 3],
    keys: ['Enter'],
    note: 'Enter on blank idle cell',
  },
  {
    id: 'e-esc-blank',
    group: 'edit',
    scenario: 'main',
    focus: [25, 3],
    keys: ['Escape'],
  },
  {
    id: 'e-tab-edit-commit',
    group: 'edit',
    scenario: 'main',
    focus: [1, 1],
    keys: ['F2', 'ArrowLeft', 'Tab'],
  },
  {
    id: 'e-ctrl-enter-fill',
    group: 'edit',
    scenario: 'main',
    focus: [16, 12],
    sel: [16, 12, 3, 2],
    type: '5',
    keys: ['Control+Enter'],
    note: 'fill selection',
  },
  {
    id: 'e-delete',
    group: 'edit',
    scenario: 'main',
    focus: [1, 1],
    keys: ['Delete'],
  },
  {
    id: 'e-delete-range',
    group: 'edit',
    scenario: 'main',
    focus: [1, 1],
    sel: [1, 0, 2, 3],
    keys: ['Delete'],
  },
  {
    id: 'e-backspace-idle',
    group: 'edit',
    scenario: 'main',
    focus: [1, 1],
    keys: ['Backspace'],
    note: 'Windows: starts edit, value stays',
  },
  {
    id: 'e-ctrl-d',
    group: 'edit',
    scenario: 'main',
    focus: [5, 0],
    sel: [5, 0, 3, 1],
    keys: ['Control+d'],
  },
  {
    id: 'e-ctrl-d-formula',
    group: 'edit',
    scenario: 'main',
    focus: [5, 1],
    sel: [5, 1, 3, 1],
    keys: ['Control+d'],
    note: 'relative fill',
  },
  {
    id: 'e-ctrl-r',
    group: 'edit',
    scenario: 'main',
    focus: [5, 3],
    sel: [5, 3, 1, 3],
    keys: ['Control+r'],
  },
  {
    id: 'e-f4-1',
    group: 'edit',
    scenario: 'main',
    focus: [17, 0],
    type: '=A1',
    keys: ['F4'],
  },
  {
    id: 'e-f4-2',
    group: 'edit',
    scenario: 'main',
    focus: [17, 0],
    type: '=A1',
    keys: ['F4', 'F4'],
  },
  {
    id: 'e-f4-3',
    group: 'edit',
    scenario: 'main',
    focus: [17, 0],
    type: '=A1',
    keys: ['F4', 'F4', 'F4'],
  },
  {
    id: 'e-f4-4',
    group: 'edit',
    scenario: 'main',
    focus: [17, 0],
    type: '=A1',
    keys: ['F4', 'F4', 'F4', 'F4'],
  },
  {
    id: 'e-undo',
    group: 'edit',
    scenario: 'main',
    focus: [17, 1],
    type: 'hello',
    keys: ['Enter', 'Control+z'],
  },
  {
    id: 'e-redo',
    group: 'edit',
    scenario: 'main',
    focus: [17, 1],
    type: 'hello',
    keys: ['Enter', 'Control+z', 'Control+y'],
  },
  {
    id: 'e-ctrl-semi',
    group: 'edit',
    scenario: 'main',
    focus: [18, 0],
    keys: ['Control+;'],
    note: 'date into editor',
  },
  {
    id: 'e-ctrl-semi-enter',
    group: 'edit',
    scenario: 'main',
    focus: [18, 0],
    keys: ['Control+;', 'Enter'],
  },
  {
    id: 'e-ctrl-shift-semi',
    group: 'edit',
    scenario: 'main',
    focus: [18, 0],
    keys: ['Control+Shift+;'],
    note: 'time into editor',
  },
  // TASK 138: what the trial caches in the committed cell's `autoFormatter` marker (its UI commit
  // also writes a cell style, which is the commit's second `CellChanged`).
  {
    id: 'e-type-date-commit',
    group: 'edit',
    scenario: 'main',
    focus: [18, 0],
    type: '1/2/2026',
    keys: ['Enter'],
    note: 'typed date: formatCached?',
  },
  {
    id: 'e-type-time-commit',
    group: 'edit',
    scenario: 'main',
    focus: [18, 1],
    type: '3:45 PM',
    keys: ['Enter'],
    note: 'typed time: formatCached?',
  },
  {
    id: 'e-type-percent-commit',
    group: 'edit',
    scenario: 'main',
    focus: [18, 2],
    type: '50%',
    keys: ['Enter'],
    note: 'typed percent: formatCached?',
  },
  {
    id: 'e-type-text-commit',
    group: 'edit',
    scenario: 'main',
    focus: [18, 3],
    type: 'plain',
    keys: ['Enter'],
    note: 'plain text commit',
  },
  // TASK 138: the trial caches the automatic number format of a typed value in
  // `style.autoFormatter.formatCached` (and paints with it). One case per shape.
  {
    id: 'e-type-pct2-commit',
    group: 'edit',
    scenario: 'main',
    focus: [18, 5],
    type: '50.25%',
    keys: ['Enter'],
  },
  {
    id: 'e-type-money-commit',
    group: 'edit',
    scenario: 'main',
    focus: [18, 6],
    type: '$1,234.56',
    keys: ['Enter'],
  },
  {
    id: 'e-type-group-commit',
    group: 'edit',
    scenario: 'main',
    focus: [18, 7],
    type: '1,234',
    keys: ['Enter'],
  },
  {
    id: 'e-type-clock-commit',
    group: 'edit',
    scenario: 'main',
    focus: [18, 8],
    type: '3:45',
    keys: ['Enter'],
  },
  {
    id: 'e-type-iso-commit',
    group: 'edit',
    scenario: 'main',
    focus: [18, 9],
    type: '2026-01-02',
    keys: ['Enter'],
  },
  {
    id: 'e-type-sci-commit',
    group: 'edit',
    scenario: 'main',
    focus: [18, 10],
    type: '1E+05',
    keys: ['Enter'],
  },
  {
    id: 'e-type-shortdate-commit',
    group: 'edit',
    scenario: 'main',
    focus: [18, 11],
    type: '1/2',
    keys: ['Enter'],
  },
  {
    id: 'e-type-decimal-commit',
    group: 'edit',
    scenario: 'main',
    focus: [18, 12],
    type: '0.5',
    keys: ['Enter'],
  },
  {
    id: 'e-type-stamp-commit',
    group: 'edit',
    scenario: 'main',
    focus: [19, 0],
    type: '1/2/2026 3:45 PM',
    keys: ['Enter'],
  },
  {
    id: 'e-type-formula-commit',
    group: 'edit',
    scenario: 'main',
    focus: [18, 4],
    type: '=A1',
    keys: ['Enter'],
    note: 'formula commit: same edit events?',
  },
  {
    id: 'e-ctrl-d-bold',
    group: 'edit',
    scenario: 'main',
    focus: [5, 0],
    sel: [5, 0, 3, 1],
    keys: ['Control+b', 'Control+d'],
    note: 'fill copies the source format (bold)',
  },
  {
    id: 'e-ctrl-semi-it',
    group: 'edit',
    scenario: 'main',
    focus: [18, 0],
    keys: ['Control+;', 'Enter'],
    langIt: true,
    note: 'it culture: dd/MM/yyyy',
  },
  {
    id: 'e-ctrl-shift-semi-it',
    group: 'edit',
    scenario: 'main',
    focus: [18, 0],
    keys: ['Control+Shift+;', 'Enter'],
    langIt: true,
  },
  // ---------- 4. formatting & structure ----------
  {
    id: 'f-ctrl-b',
    group: 'fmt',
    scenario: 'main',
    focus: [1, 1],
    keys: ['Control+b'],
  },
  {
    id: 'f-ctrl-b-twice',
    group: 'fmt',
    scenario: 'main',
    focus: [1, 1],
    keys: ['Control+b', 'Control+b'],
  },
  {
    id: 'f-ctrl-i',
    group: 'fmt',
    scenario: 'main',
    focus: [1, 1],
    keys: ['Control+i'],
  },
  {
    id: 'f-ctrl-u',
    group: 'fmt',
    scenario: 'main',
    focus: [1, 1],
    keys: ['Control+u'],
  },
  {
    id: 'f-ctrl-5',
    group: 'fmt',
    scenario: 'main',
    focus: [1, 1],
    keys: ['Control+5'],
    note: 'strikethrough',
  },
  {
    id: 'f-u-then-5',
    group: 'fmt',
    scenario: 'main',
    focus: [1, 1],
    keys: ['Control+u', 'Control+5'],
    note: 'decoration mask',
  },
  {
    id: 'f-ctrl-b-range',
    group: 'fmt',
    scenario: 'main',
    focus: [1, 0],
    sel: [1, 0, 2, 2],
    keys: ['Control+b'],
  },
  {
    id: 'f-ctrl-1',
    group: 'fmt',
    scenario: 'main',
    focus: [1, 1],
    keys: ['Control+1'],
    note: 'Format Cells dialog',
  },
  {
    id: 'f-nf-general',
    group: 'fmt',
    scenario: 'main',
    focus: [2, 1],
    keys: ['Control+Shift+`'],
    note: '~ general',
  },
  {
    id: 'f-nf-bang',
    group: 'fmt',
    scenario: 'main',
    focus: [2, 1],
    keys: ['Control+Shift+1'],
    note: '! 0.00',
  },
  {
    id: 'f-nf-at',
    group: 'fmt',
    scenario: 'main',
    focus: [2, 1],
    keys: ['Control+Shift+2'],
    note: '@ text',
  },
  {
    id: 'f-nf-hash',
    group: 'fmt',
    scenario: 'main',
    focus: [2, 1],
    keys: ['Control+Shift+3'],
    note: '# #,##0',
  },
  {
    id: 'f-nf-dollar',
    group: 'fmt',
    scenario: 'main',
    focus: [2, 1],
    keys: ['Control+Shift+4'],
    note: '$ currency',
  },
  {
    id: 'f-nf-percent',
    group: 'fmt',
    scenario: 'main',
    focus: [2, 1],
    keys: ['Control+Shift+5'],
    note: '% percent',
  },
  {
    id: 'f-nf-percent-twice',
    group: 'fmt',
    scenario: 'main',
    focus: [2, 1],
    keys: ['Control+Shift+5', 'Control+Shift+5'],
    note: 'toggle back?',
  },
  {
    id: 'f-nf-dollar-sel',
    group: 'fmt',
    scenario: 'main',
    focus: [2, 1],
    keys: ['Control+Shift+4'],
    note: 'retry $ on number cell',
  },
  {
    id: 'f-nf-caret',
    group: 'fmt',
    scenario: 'main',
    focus: [2, 1],
    keys: ['Control+Shift+6'],
    note: '^ scientific',
  },
  {
    id: 'f-nf-amp',
    group: 'fmt',
    scenario: 'main',
    focus: [2, 1],
    keys: ['Control+Shift+7'],
    note: '& border',
  },
  {
    id: 'f-del-row',
    group: 'fmt',
    scenario: 'main',
    focus: [2, 1],
    keys: ['Control+-'],
    note: 'delete row',
  },
  {
    id: 'f-ins-row',
    group: 'fmt',
    scenario: 'main',
    focus: [2, 1],
    keys: ['Control+Shift+='],
    note: 'insert row',
  },
  {
    id: 'f-del-row-cell-sel',
    group: 'fmt',
    scenario: 'main',
    focus: [2, 1],
    keys: ['Control+-'],
    note: 'single cell -> dialog or shortcut path',
  },
  {
    id: 'f-ctrl-9',
    group: 'fmt',
    scenario: 'main',
    focus: [3, 1],
    keys: ['Control+9'],
    note: 'hide row',
  },
  {
    id: 'f-ctrl-9-sel',
    group: 'fmt',
    scenario: 'main',
    focus: [3, 1],
    sel: [3, 1, 2, 1],
    keys: ['Control+9'],
    note: 'hide rows 4-5',
  },
  {
    id: 'f-ctrl-0-sel',
    group: 'fmt',
    scenario: 'main',
    focus: [3, 4],
    sel: [3, 4, 1, 2],
    keys: ['Control+0'],
    note: 'hide cols E-F',
  },
  {
    id: 'f-ctrl-shift-9-adj',
    group: 'fmt',
    scenario: 'main',
    focus: [3, 1],
    keys: ['Control+9', 'ArrowUp', 'Control+Shift+9'],
    note: 'hide row 4, select row 3, unhide',
  },
  {
    id: 'f-ctrl-shift-0-adj',
    group: 'fmt',
    scenario: 'main',
    focus: [3, 4],
    keys: ['Control+0', 'ArrowLeft', 'Control+Shift+0'],
    note: 'hide col E, select D, unhide',
  },
  {
    id: 'f-ctrl-0',
    group: 'fmt',
    scenario: 'main',
    focus: [3, 4],
    keys: ['Control+0'],
    note: 'hide column',
  },
  {
    id: 'f-ctrl-shift-9',
    group: 'fmt',
    scenario: 'main',
    focus: [3, 1],
    keys: ['Control+9', 'Control+Shift+9'],
    note: 'unhide rows',
  },
  {
    id: 'f-ctrl-shift-0',
    group: 'fmt',
    scenario: 'main',
    focus: [3, 4],
    keys: ['Control+0', 'Control+Shift+0'],
    note: 'unhide columns',
  },
  {
    id: 'f-ctrl-k',
    group: 'fmt',
    scenario: 'main',
    focus: [1, 1],
    keys: ['Control+k'],
    note: 'hyperlink dialog',
  },
  {
    id: 'f-shift-f2',
    group: 'fmt',
    scenario: 'main',
    focus: [1, 1],
    keys: ['Shift+F2'],
    note: 'comment editor',
  },
  {
    id: 'f-shift-f2-commit',
    group: 'fmt',
    scenario: 'main',
    focus: [1, 1],
    keys: ['Shift+F2', 'type:note', 'Escape'],
    note: 'type + Esc (blur-commit like Excel)',
  },
  {
    id: 'f-shift-f10',
    group: 'fmt',
    scenario: 'main',
    focus: [1, 1],
    keys: ['Shift+F10'],
    note: 'context menu',
  },
  {
    id: 'f-ctx-key',
    group: 'fmt',
    scenario: 'main',
    focus: [1, 1],
    keys: ['ContextMenu'],
  },
  {
    id: 'f-f11',
    group: 'fmt',
    scenario: 'main',
    focus: [1, 1],
    keys: ['F11'],
    note: 'chart',
  },
  {
    id: 'f-alt-f1',
    group: 'fmt',
    scenario: 'main',
    focus: [1, 1],
    keys: ['Alt+F1'],
    note: 'chart',
  },
];

/* ---------------- normalisation helpers ---------------- */

const VOLATILE = new Set([
  'id',
  'uuid',
  'guid',
  'timestamp',
  'createdTime',
  'modifiedTime',
  'lastModified',
  'editLength',
  'undoEditLength',
  'redoEditLength',
  'fingerprint',
]);
function norm(v: any, depth = 0): any {
  if (v === null || v === undefined) return null;
  if (typeof v === 'function') return 'fn';
  if (typeof v === 'number')
    return isFinite(v) ? Math.round(v * 1000) / 1000 : String(v);
  if (typeof v === 'string')
    return v.length > 100 ? v.slice(0, 50) + '…len' + v.length : v;
  if (typeof v === 'boolean') return v;
  if (v instanceof Date) return 'D' + Math.round(v.getTime() / 86400000);
  if (depth > 22) return 'deep';
  if (Array.isArray(v)) {
    const arr = v.slice(0, 40).map((x) => norm(x, depth + 1));
    if (v.length > 40) arr.push('…len' + v.length);
    return arr;
  }
  const out: any = {};
  for (const k of Object.keys(v).sort())
    if (!VOLATILE.has(k)) out[k] = norm(v[k], depth + 1);
  return out;
}

/* ---------------- scenarios ---------------- */

const S = () => (window as any).GC.Spread.Sheets;

function buildScenario(spread: any, scenario: string): void {
  try {
    spread.setActiveSheetIndex(0);
  } catch {
    /* trial */
  }
  const sh = spread.getSheet(0);
  if (sh.name() !== 'Data') {
    try {
      sh.name('Data');
    } catch {
      /* trial */
    }
  }
  sh.clear(
    0,
    0,
    -1,
    -1,
    S().SheetArea.viewport,
    S().StorageType.data | S().StorageType.style | S().StorageType.formula,
  );
  try {
    sh.setRowCount(100);
    sh.setColumnCount(20);
  } catch {
    /* trial default */
  }
  sh.name('Data');
  while (spread.getSheetCount() > 2) spread.removeSheet(1);
  if (spread.getSheetCount() < 2) {
    spread.addSheet(1);
  }
  try {
    if (spread.getSheet(1).name() !== 'Extra') spread.getSheet(1).name('Extra');
  } catch {
    /* trial */
  }
  const extra = spread.getSheetFromName('Extra');
  extra.clear(
    0,
    0,
    -1,
    -1,
    S().SheetArea.viewport,
    S().StorageType.data | S().StorageType.style | S().StorageType.formula,
  );
  extra.setValue(0, 0, 1);
  sh.setArray(0, 0, [
    ['Region', 'Q1', 'Q2'],
    ['North', 120, 135],
    ['South', 90, 105],
    ['East', 75, 80],
    ['West', 110, 115],
  ]);
  sh.setFormula(0, 4, '=SUM(B2:B5)');
  sh.setValue(7, 5, 6);
  sh.setValue(11, 5, 9);
  sh.setValue(14, 5, 1);
  sh.setValue(16, 5, 3);
  sh.setValue(12, 6, 7);
  sh.setValue(12, 9, 9);
  sh.addSpan(9, 2, 2, 2);
  sh.setRowVisible(14, false, S().SheetArea.viewport);
  sh.setColumnVisible(7, false, S().SheetArea.viewport);
  sh.setValue(5, 0, 21);
  sh.setFormula(5, 1, '=A6*2');
  sh.setValue(5, 3, 'z');
  sh.setValue(20, 6, 5);
  try {
    sh.removeTabColor();
  } catch {
    /* trial */
  }
  try {
    sh.frozenRowCount(0);
    sh.frozenColumnCount(0);
  } catch {
    /* trial */
  }
  try {
    for (const t of sh.tables.all ? sh.tables.all() : []) sh.tables.remove(t);
  } catch {
    /* trial */
  }
  if (scenario === 'frozen') {
    sh.frozenRowCount(2);
    sh.frozenColumnCount(1);
  }
  if (scenario === 'table') {
    try {
      sh.tables.add('tbl', 0, 0, 5, 3, (S().Tables as any).TableStyleMedium2);
    } catch {
      /* trial */
    }
  }
  sh.setActiveCell(0, 0);
}

const EV_NAMES = [
  'SelectionChanged',
  'ActiveCellChanged',
  'SelectionChanging',
  'EnterCell',
  'LeaveCell',
  'RangeChanged',
  'CellChanged',
  'ValueChanged',
  'EditStart',
  'EditEnd',
  'ClipboardChanged',
  'ClipboardPasting',
];
const WB_EV_NAMES = ['ActiveSheetChanged', 'ActiveSheetChanging'];

/* ---------------- install ---------------- */

export function install(opts: { mode?: 'designer' | 'plain' } = {}): any {
  const mode = opts.mode ?? 'designer';
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
  const TEMPLATES: Record<string, any> = ((window as any).__T138Templates =
    (window as any).__T138Templates || {});
  const T: any = { mode };
  let plainWb: any = null;
  T.spread = () => {
    if (mode === 'plain') return plainWb;
    return (window as any).__designerCompare.spread;
  };
  T.initPlain = () => {
    if (plainWb) return 'already';
    let host = document.getElementById('t138-plain');
    if (!host) {
      host = document.createElement('div');
      host.id = 't138-plain';
      host.style.cssText =
        'position:fixed;left:8px;top:8px;width:1100px;height:640px;z-index:99999;background:#fff';
      document.body.appendChild(host);
    }
    plainWb = new (S() as any).Workbook(host);
    return 'plain ready';
  };
  let log: string[] = [];
  const argStr = (e: any): string => {
    if (!e || typeof e !== 'object') return '';
    const bits: string[] = [];
    for (const k of [
      'row',
      'col',
      'rowCount',
      'colCount',
      'type',
      'action',
      'byKeyboard',
      'editMode',
      'editNewCell',
      'sheetName',
      'formula',
      'ignoreDecorator',
      'flag',
    ]) {
      let v: any;
      try {
        v = e[k];
      } catch {
        continue;
      }
      if (typeof v === 'function' || v === undefined) continue;
      if (v instanceof Date) v = Math.round(v.getTime() / 86400000);
      bits.push(
        k + '=' + (typeof v === 'object' ? JSON.stringify(norm(v)) : String(v)),
      );
    }
    for (const k of [
      'oldSelections',
      'newSelections',
      'oldSelection',
      'newSelection',
      'selections',
      'oldRange',
      'newRange',
    ]) {
      let v: any;
      try {
        v = e[k];
      } catch {
        continue;
      }
      if (!v) continue;
      const arr = Array.isArray(v) ? v : [v];
      bits.push(
        k +
          '=' +
          arr
            .map((r: any) =>
              r && typeof r === 'object'
                ? [r.row, r.col, r.rowCount, r.colCount].join(',')
                : String(r),
            )
            .join(';'),
      );
    }
    return bits.join(' ');
  };
  T.bind = () => {
    const wb = T.spread();
    const E = S().Events;
    log = [];
    const handler = (name: string) => (_sender: any, ev: any) => {
      if (log.length < 60) log.push(name + '|' + argStr(ev));
    };
    const bindOne = (target: any, n: string) => {
      const ev = (E as any)[n] ?? n;
      try {
        target.unbind(ev);
      } catch {
        /* not bound */
      }
      try {
        target.bind(ev, handler(n));
        return true;
      } catch {
        return false;
      }
    };
    const got: string[] = [];
    for (let i = 0; i < wb.getSheetCount(); i++) {
      const sh = wb.getSheet(i);
      for (const n of EV_NAMES)
        if (bindOne(sh, n) && !got.includes(n)) got.push(n);
    }
    for (const n of WB_EV_NAMES)
      if (bindOne(wb, n) && !got.includes(n)) got.push(n);
    T.boundNames = got;
  };
  T.evNames = () => {
    const E = S().Events;
    return EV_NAMES.filter((n) => !!(E as any)[n]).concat(
      WB_EV_NAMES.filter((n) => !!(E as any)[n]),
    );
  };

  T.begin = async (c: BattCase) => {
    const wb = T.spread();
    try {
      const s0 = wb.getActiveSheet();
      if (s0.isEditing && s0.isEditing()) s0.cancelEdit();
    } catch {
      /* trial */
    }
    if (!TEMPLATES[c.scenario]) {
      const tpl: any = new (S() as any).Workbook();
      buildScenario(tpl, c.scenario);
      TEMPLATES[c.scenario] = tpl.toJSON();
      try {
        tpl.destroy();
      } catch {
        /* trial */
      }
    }
    wb.fromJSON(JSON.parse(JSON.stringify(TEMPLATES[c.scenario])));
    try {
      wb.setActiveSheetIndex(0);
    } catch {
      /* trial */
    }
    wb.suspendPaint();
    try {
      wb.changeUndoType('none');
    } catch {
      /* trial */
    }
    try {
      wb.undo();
    } catch {
      /* empty stack */
    }
    try {
      wb.changeUndoType('undo');
    } catch {
      /* trial */
    }
    wb.resumePaint();
    T.bind();
    await wait(60);
    const chk = wb.getSheet(0).getValue(1, 1);
    if (chk !== 120) throw new Error('seed failed: B2=' + JSON.stringify(chk));
    return {
      scenario: c.scenario,
      sheets: Array.from({ length: wb.getSheetCount() }, (_, i) =>
        wb.getSheet(i).name(),
      ),
    };
  };
  T.base = (): any => norm(T.spread().toJSON());
  T.jsonNow = (): any => norm(T.spread().toJSON());

  T.cellPoint = (r: number, c: number) => {
    const wb = T.spread();
    const sh = wb.getActiveSheet();
    const hostEl =
      mode === 'plain'
        ? document.getElementById('t138-plain')
        : (document.querySelector('#designer-host') as HTMLElement);
    const canvases = Array.from(
      (hostEl ?? document).querySelectorAll('canvas'),
    ) as HTMLElement[];
    let best: any = null;
    for (const cv of canvases) {
      const rc = cv.getBoundingClientRect();
      if (!best || rc.width * rc.height >= best.width * best.height) best = rc;
    }
    if (!best) return null;
    // A focus cell in a hidden row/column can never be clicked: the battery clicks the nearest
    // visible neighbour instead (the state comparison still covers the keyboard effect).
    let rr = r,
      cc = c;
    for (
      let i = 0;
      i < 30 &&
      (sh.getRowVisible(rr, S().SheetArea.viewport) === false ||
        sh.getColumnVisible(cc, S().SheetArea.viewport) === false);
      i++
    ) {
      if (sh.getRowVisible(rr, S().SheetArea.viewport) === false)
        rr += rr > 0 ? -1 : 1;
      if (sh.getColumnVisible(cc, S().SheetArea.viewport) === false)
        cc += cc > 0 ? -1 : 1;
    }
    r = rr;
    c = cc;
    const pick = (rect: any) => {
      // Stay inside the cell AND below the 20px header strip when the cell is partially covered.
      const dy =
        rect.y < 22
          ? Math.max(4, rect.height - 6)
          : Math.min(rect.height / 2, 12);
      return {
        x: best.left + rect.x + Math.min(rect.width / 2, 20),
        y: best.top + rect.y + dy,
      };
    };
    let rect = sh.getCellRect(r, c);
    const visible =
      rect &&
      rect.width > 0 &&
      rect.height > 0 &&
      rect.y >= 22 &&
      rect.y + rect.height <= best.height &&
      rect.x >= 0 &&
      rect.x + rect.width <= best.width;
    if (!visible) {
      try {
        sh.showCell(r, c);
      } catch {
        /* trial */
      }
      rect = sh.getCellRect(r, c);
    }
    if (!rect || !isFinite(rect.x) || !isFinite(rect.y) || rect.width <= 0)
      return null;
    const p = pick(rect);
    (p as any).r = r;
    (p as any).c = c;
    return p;
  };
  T.setSel = (r: number, c: number, rc: number, cc: number) => {
    const sh = T.spread().getActiveSheet();
    sh.setSelection(r, c, rc, cc, S().SheetArea.user);
    return [sh.getActiveRowIndex(), sh.getActiveColumnIndex()];
  };

  const painted = (e: Element) => {
    const r = e.getBoundingClientRect();
    return (
      r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'
    );
  };
  T.state = (): any => {
    const wb = T.spread();
    const sh = wb.getActiveSheet();
    const st: any = {};
    st.active = [sh.getActiveRowIndex(), sh.getActiveColumnIndex()];
    st.sel = (sh.getSelections() || []).map((s: any) => [
      s.row,
      s.col,
      s.rowCount,
      s.colCount,
    ]);
    st.sheet = [sh.name(), wb.getActiveSheetIndex()];
    const vals: Record<string, any> = {};
    const forms: Record<string, any> = {};
    for (let r = 0; r <= 24; r++)
      for (let c = 0; c <= 14; c++) {
        let v: any = null;
        try {
          v = sh.getValue(r, c);
        } catch {
          /* ignore */
        }
        if (v !== null && v !== undefined && v !== '')
          vals[r + '_' + c] =
            v instanceof Date
              ? 'D' + Math.round(v.getTime() / 86400000)
              : typeof v === 'number'
                ? Math.round(v * 1000) / 1000
                : String(v).slice(0, 40);
        try {
          const f = sh.getFormula(r, c);
          if (f !== null && f !== undefined && f !== '')
            forms[r + '_' + c] = String(f).slice(0, 60);
        } catch {
          /* ignore */
        }
      }
    st.v = vals;
    st.f = forms;
    try {
      st.spans = (sh.getSpans(0, 0, 25, 15) || []).map((s: any) => [
        s.row,
        s.col,
        s.rowCount,
        s.colCount,
      ]);
    } catch {
      st.spans = 'ERR';
    }
    st.hidR = [];
    st.hidC = [];
    for (let r = 0; r < 25; r++)
      try {
        if (!sh.getRowVisible(r, S().SheetArea.viewport)) st.hidR.push(r);
      } catch {
        /* ignore */
      }
    for (let c = 0; c < 15; c++)
      try {
        if (!sh.getColumnVisible(c, S().SheetArea.viewport)) st.hidC.push(c);
      } catch {
        /* ignore */
      }
    const fmtOf = (r: number, c: number) => {
      try {
        const s = sh.getStyle(r, c, S().SheetArea.viewport) || {};
        return {
          fw: (s as any).fontWeight ?? null,
          fi: (s as any).fontStyle ?? null,
          td: Number((s as any).textDecoration ?? 0),
          fmt: (s as any).formatter ?? null,
          back: (s as any).backColor ?? null,
        };
      } catch {
        return null;
      }
    };
    st.fmt = fmtOf(st.active[0], st.active[1]);
    st.fmtTop = fmtOf(
      st.sel.length ? (st.sel.at(-1)[0] >= 0 ? st.sel.at(-1)[0] : 0) : 0,
      st.sel.length ? (st.sel.at(-1)[1] >= 0 ? st.sel.at(-1)[1] : 0) : 0,
    );
    try {
      st.comment = (() => {
        const cm = sh.getCell(st.active[0], st.active[1]).comment();
        return cm && cm.text ? cm.text() : cm ? 'set' : null;
      })();
    } catch {
      st.comment = null;
    }
    let editing = false;
    try {
      editing = !!sh.isEditing();
    } catch {
      /* ignore */
    }
    const ae = document.activeElement as HTMLElement | null;
    let editorText: any = null;
    try {
      editorText =
        editing && ae
          ? String((ae as any).value ?? ae.textContent ?? '')
          : null;
    } catch {
      /* ignore */
    }
    st.edit = {
      editing,
      tag: ae
        ? ae.tagName + '.' + String(ae.className || '').split(' ')[0]
        : null,
      text: editorText === null ? null : editorText.slice(0, 60),
    };
    const dlg = Array.from(
      document.querySelectorAll(
        '.gc-designer-dialog, .gc-designer-message-box, .gcv-dialog, .ui-dialog',
      ),
    ).filter(painted);
    const menus = Array.from(
      document.querySelectorAll(
        '.gc-designer-ribbon-dropdown, .gcv-menu, [gC-ui-menu], [ui-role=menu], .gc-menu, .gc-ui-contextmenu-container, .gc-designer-context-menu, .sheetsmith-context-menu',
      ),
    ).filter(painted);
    st.dlg = dlg.map((e: any) =>
      (
        (
          e.querySelector(
            '.gc-dialog-title, .gc-designer-dialog-title, .gcv-title-bar',
          ) || {}
        ).textContent || ''
      )
        .trim()
        .slice(0, 40),
    );
    st.menu = menus.map((e: any) => {
      const items: string[] = [];
      e.querySelectorAll('li,div,span').forEach((x: any) => {
        let own = '';
        x.childNodes.forEach((n: any) => {
          if (n.nodeType === 3 && (n.textContent || '').trim())
            own = (n.textContent || '').trim();
        });
        if (own) items.push(own.slice(0, 24));
      });
      return { items: items.slice(0, 14) };
    });
    try {
      st.charts = sh.charts ? sh.charts.count() : 0;
    } catch {
      st.charts = 'ERR';
    }
    try {
      st.freeze = [sh.frozenRowCount(), sh.frozenColumnCount()];
    } catch {
      st.freeze = null;
    }
    try {
      st.vp = [sh.getViewportTopRow(0), sh.getViewportLeftColumn(0)];
    } catch {
      st.vp = null;
    }
    st.ev = log.slice(0, 40);
    return st;
  };

  T.dismiss = async () => {
    for (let i = 0; i < 4; i++) {
      const any = Array.from(
        document.querySelectorAll(
          '.gc-designer-dialog, .gc-designer-message-box, .gcv-dialog, .gc-designer-ribbon-dropdown, .gcv-menu, [gC-ui-menu], [ui-role=menu], .gc-menu, .gc-ui-contextmenu-container, .gc-designer-context-menu, .sheetsmith-context-menu',
        ),
      ).filter(painted);
      if (!any.length) return;
      const init = {
        key: 'Escape',
        keyCode: 27,
        which: 27,
        bubbles: true,
        cancelable: true,
        view: window,
      };
      document.dispatchEvent(new KeyboardEvent('keydown', init));
      document.dispatchEvent(new KeyboardEvent('keyup', init));
      await wait(160);
    }
  };
  T.done = () => {
    if (mode === 'plain' && plainWb) {
      try {
        plainWb.destroy();
      } catch {
        /* trial */
      }
      plainWb = null;
    }
  };
  (window as any).__T138 = T;
  return T;
}
