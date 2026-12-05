// The body still follows the template-specific keyboard model, including the
// exceptional initial focus targets.
/** TASK 121: the first interactive control inside a dialog body — what the dialog focuses on open. */
const DIALOG_FOCUSABLE_SELECTOR = [
  '.gc-dialog-content input:not([disabled])',
  '.gc-dialog-content textarea:not([disabled])',
  '.gc-dialog-content select:not([disabled])',
  '.gc-dialog-content button:not([disabled])',
  '.gc-dialog-content [tabindex="0"]',
  // TASK 148 (measured on the trial): toolbar buttons like Sort's "Add Level" and Remove
  // Duplicates' "Select All" are `div[role=button][tabindex=-1]` — not Tab stops, but the trial
  // focuses the first of them programmatically on open.
  '.gc-dialog-content [role=button][tabindex="-1"]',
].join(', ');

export function prepareDialogTabStops(root: HTMLDivElement | null): void {
  if (!root) return;
  for (const element of root.querySelectorAll<HTMLElement>(
    '[role=option]:not([tabindex]), [role=radio]:not([tabindex])',
  )) {
    if (element.closest('.gc-custom-select, [data-dialog-combo-options]'))
      continue;
    element.tabIndex = 0;
  }
}

export function focusDialogBody(
  root: HTMLDivElement | null,
  name: string,
): void {
  prepareDialogTabStops(root);
  // TASK 148 (real-event measurement): the trial puts the caret on the FIRST focusable control
  // of the body in DOM order — Insert/Delete Cells opens on the first radio (not the checked
  // one), Format Cells on the first category row (which is also the selected "General").
  // Selected-item preference removed: it put the caret on the wrong radio in Insert Cells.
  const stops = root
    ? [...root.querySelectorAll<HTMLElement>(DIALOG_FOCUSABLE_SELECTOR)].filter(
        (el) => !el.matches('[role=tab], [data-dialog-focus-ignore]'),
      )
    : [];
  const first =
    stops[0] ?? (root ? root.querySelector<HTMLElement>('[role=tab]') : null);
  // TASK 152 (kbd battery initialFocus): two trial dialogs ignore the first-stop rule. The CF
  // Rules Manager opens on its first TOOLBAR cell ("New Rule...", measured div|New Rule), and the
  // Text to Columns wizard opens on the DIALOG ELEMENT ITSELF (its role=dialog root takes the
  // caret, so the first Tab goes to the close button).
  if (name === 'ruleManagerDialogTemplate')
    (
      root?.querySelector<HTMLElement>('.gc-cf-tool') ??
      stops[0] ??
      root
    )?.focus();
  else if (name.startsWith('textToColumnDialogWizardStep')) root?.focus();
  else if (name === 'pageSetupDialog') {
    // TASK 152 (battery pageSetup tabs[0..3].initialFocus): the trial opens Page Setup with the
    // CANCEL footer button focused (and keeps it focused through tab clicks, whose tab divs are
    // not focusable).
    const cancels = [
      ...(root?.querySelectorAll<HTMLElement>(
        ':is([data-dialog-footer], .gc-dialog-footer) button',
      ) ?? []),
    ];
    (
      cancels.find(
        (b) => !b.matches('[data-dialog-primary], .gc-dialog-button-primary'),
      ) ??
      cancels[0] ??
      root
    )?.focus();
  } else
    (
      first ??
      root?.querySelector<HTMLElement>(
        ':is([data-dialog-footer], .gc-dialog-footer) :is([data-dialog-primary], .gc-dialog-button-primary)',
      )
    )?.focus();
}
