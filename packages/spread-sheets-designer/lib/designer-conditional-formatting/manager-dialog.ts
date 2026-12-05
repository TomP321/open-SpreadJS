import type { DesignerApi as Designer } from '../designer-api.ts';
import { MANAGER_TEMPLATE } from './templates.ts';
import { conditionalRuleRows } from './manager-rows.ts';

/** Opens the Conditional Formatting Rules Manager. TASK 68: the trial defaults
 *  the filter to "Current Selection" and works on the live rules (Apply just
 *  re-reads them). */
export function showRuleManagerDialog(
  designer: Designer,
  scope?: string,
): void {
  const sc = scope ?? 'selection';
  designer.showDialog(
    MANAGER_TEMPLATE,
    { rules: conditionalRuleRows(designer, sc), selected: -1, scope: sc },
    () => {
      designer.invalidate();
    },
    () => undefined,
  );
}

/** `Apply` / the scope dropdown: re-read the rules into the open manager. */
export function refreshConditionalRuleManager(
  designer: Designer,
  scope?: string,
): void {
  const dialog = designer.dialog;
  if (!dialog || dialog.name !== MANAGER_TEMPLATE) return;
  const next = scope ?? String(dialog.data.scope ?? 'selection');
  dialog.data = {
    ...dialog.data,
    scope: next,
    rules: conditionalRuleRows(designer, next),
    selected: -1,
  };
  designer.invalidate();
}

/** Re-opens the manager with the fresh rows (the host shows one dialog at a time). */
export function refreshManager(designer: Designer, reopen: boolean): void {
  if (!reopen) {
    designer.invalidate();
    return;
  }
  const dialog = designer.dialog;
  if (dialog && dialog.name === MANAGER_TEMPLATE) {
    dialog.data = {
      ...dialog.data,
      rules: conditionalRuleRows(
        designer,
        String(dialog.data.scope ?? 'selection'),
      ),
      selected: -1,
    };
    designer.invalidate();
    return;
  }
  designer.invalidate();
}
