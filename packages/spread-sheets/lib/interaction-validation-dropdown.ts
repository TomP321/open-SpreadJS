import {
  hasValidationDropdown,
  validationDropdownRect,
} from './rendering-draw.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionValidationDropdownMethods = {
  /* ------------------------------------- in-cell list validation dropdown --- */

  /** TASK 108: True when the point is inside the dropdown arrow of a list-validated cell. */
  validationDropdownAt(
    row: number,
    col: number,
    x: number,
    y: number,
  ): boolean {
    const sheet = this.view.sheet!;
    if (
      row !== sheet.getActiveRowIndex() ||
      col !== sheet.getActiveColumnIndex()
    )
      return false;
    if (!hasValidationDropdown(sheet, row, col)) return false;
    const rect = validationDropdownRect(this.view.cellRect(row, col));
    return (
      x >= rect.x &&
      x <= rect.x + rect.width &&
      y >= rect.y &&
      y <= rect.y + rect.height
    );
  },
  /** TASK 108 (official probe): the list popup hangs directly under the cell, cell-wide, one line per item. */
  openValidationDropdown(row: number, col: number): void {
    this.closeValidationDropdown();
    const sheet = this.view.sheet!;
    // Validators are extension objects typed as unknown; list validators expose this optional method.
    const validator = sheet.getDataValidator(row, col) as {
      getValidList?: (
        evaluator: unknown,
        row: number,
        col: number,
      ) => unknown[];
    } | null;
    const items = (validator?.getValidList?.(sheet, row, col) ?? [])
      .map((item) => String(item ?? ''))
      .filter((text) => text !== '');
    if (!items.length) return;
    const rect = this.view.cellRect(row, col);
    const panel = document.createElement('div');
    panel.className = 'gc-validation-dropdown';
    panel.setAttribute('role', 'listbox');
    Object.assign(panel.style, {
      left: `${rect.x + this.view.viewportX}px`,
      top: `${rect.y + rect.height + this.view.viewportY}px`,
      width: `${rect.width}px`,
    });
    const current = sheet.getText(row, col);
    for (const text of items) {
      const item = document.createElement('div');
      item.className = `gc-validation-dropdown-item${text === current ? ' gc-validation-dropdown-active' : ''}`;
      item.setAttribute('role', 'option');
      item.textContent = text;
      // The grid overlay must not swallow the gesture (pointer capture would end the popup).
      item.addEventListener('pointerdown', (event) => event.stopPropagation());
      item.addEventListener('click', (event) => {
        event.stopPropagation();
        this.closeValidationDropdown();
        this.applyValidationChoice(row, col, text);
      });
      panel.append(item);
    }
    this.view.root.append(panel);
    this.validationList = panel;
  },
  /** Pick a list item: the commit path of a typed value, so cell types and validators run as usual. */
  applyValidationChoice(row: number, col: number, text: string): void {
    const sheet = this.view.sheet!;
    if (
      row !== sheet.getActiveRowIndex() ||
      col !== sheet.getActiveColumnIndex()
    )
      sheet._userSetActiveCell(row, col);
    this.view.workbook.commandManager().execute({
      cmd: 'editCell',
      sheetName: sheet.name(),
      row,
      col,
      newValue: this.parseText(text, row, col),
      editText: text,
    });
    this.view.schedule();
  },
  closeValidationDropdown(): void {
    this.validationList?.remove();
    this.validationList = undefined;
  },
} satisfies ThisType<InteractionState>;
export interface InteractionValidationDropdownApi {
  closeValidationDropdown(): void;
}
