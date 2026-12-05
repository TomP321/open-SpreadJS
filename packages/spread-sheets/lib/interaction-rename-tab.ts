import { Events } from './events.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionRenameTabMethods = {
  renameTab(event: MouseEvent): void {
    const hit = this.tabHit(event.clientX, event.clientY),
      wb = this.view.workbook;
    if (!hit || hit.index < 0) return;
    const s = wb.getSheet(hit.index);
    wb._emit(Events.SheetTabDoubleClick, {
      sheet: s,
      sheetName: s.name(),
      sheetTabIndex: hit.index,
    });
    if (!wb.options.tabEditable) return;
    const rect = this.view.tabs.getBoundingClientRect(),
      rootRect = this.view.root.getBoundingClientRect();
    const input = document.createElement('input');
    input.className = 'gc-sheetTabEditor';
    input.value = s.name();
    const vertical = this.view.tabVertical;
    // The trial's editor hugs the tab text: inset box over the slot, no border, white background.
    Object.assign(
      input.style,
      vertical
        ? {
            left: `${rect.left - rootRect.left + 9}px`,
            top: `${rect.top - rootRect.top + hit.x}px`,
            width: '41px',
            height: '16px',
          }
        : {
            left: `${rect.left - rootRect.left + hit.x + 14}px`,
            top: `${rect.top - rootRect.top + 2}px`,
            width: `${hit.width - 22}px`,
            height: '20px',
          },
    );
    this.view.root.append(input);
    input.focus();
    input.select();
    let done = false;
    const finish = (cancel: boolean) => {
      if (done) return;
      done = true;
      // TASK 110 (trial): an invalid name CLOSES the editor and shows a message — the editor is
      // not kept open with the bad text. The host (Designer) renders the alert through the
      // renderer-level `tabRenameError` hook; a bare workbook just closes silently.
      // TASK 157 item 2 (`.probe/t157/k69-tabs-full.mjs`, 19.2.5 trial): the tab rename runs the
      // core `renameSheet` command — after a double-click rename the trial's undo stack carries
      // exactly `["renameSheet"]` and Ctrl+Z walks the name back.
      if (!cancel && input.value !== s.name()) {
        try {
          const oldName = s.name();
          s.name(input.value); // validate the same way the trial's setter does (invalid names throw)
          s.name(oldName);
          // the trial records the tab rename as the core `renameSheet` command (k69)
          this.view.workbook.commandManager().execute({
            cmd: 'renameSheet',
            sheetName: oldName,
            name: input.value,
          });
        } catch (error) {
          input.remove();
          this.view.schedule();
          // Designer may attach this hook outside the renderer contract; the sheet setter throws Error.
          const renderer: typeof this.view & {
            tabRenameError?: (error: Error) => void;
          } = this.view;
          renderer.tabRenameError?.(error as Error);
          return;
        }
      }
      input.remove();
      this.view.schedule();
    };
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter' || e.key === 'Escape') finish(e.key === 'Escape');
    });
    input.addEventListener('blur', () => finish(false));
  },
} satisfies ThisType<InteractionState>;
