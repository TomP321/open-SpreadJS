
export interface CommandOptions {
  cmd: string;
  [key: string]: unknown;
}
export interface Command {
  canUndo?: boolean;
  // The trial's built-ins pass raw values through (some return objects, e.g.
  // `{ ignoreCancelDefault: true }`); TASK 44 widened the return type.
  execute(context: unknown, options: CommandOptions, isUndo: boolean): unknown;
}
export interface HistoryEntry {
  options: CommandOptions;
  // TASK 139 (battery `dsn.*` official stepRets): the trial passes the recorded command's own
  // undo/redo result through — core built-ins return `true`, trial-registered designer commands
  // return `undefined` (see `UndoManager.run`).
  undo(): unknown;
  redo(): unknown;
}
