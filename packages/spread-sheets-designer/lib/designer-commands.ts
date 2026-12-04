/* Command routing of the Designer class: `executeCommand` (the command-map
 * entry), `executeBuiltin` (undo-aware routing) and `executeSpecial` (the
 * big switch of dialog / plugin / shape / view commands that need no undo
 * unit). The class methods are thin wrappers around these functions. */
export { refocusGridAfterCommand } from "./designer-commands/refocus-grid.ts";
export { executeDesignerCommand } from "./designer-commands/execute-command.ts";
export { executeDesignerBuiltin } from "./designer-commands/execute-builtin.ts";
export { executeDesignerSpecial } from "./designer-commands/execute-special.ts";
