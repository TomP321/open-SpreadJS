import type { PanelState } from './threaded-comment-panel-state.ts';
import { Events } from '../events.ts';

export function bindCommentSheet(this: PanelState): void {
  if (!this.wb) return;
  const sheet = this.wb.getActiveSheet();
  if (this.boundSheet === sheet) return;
  this.unbindSheet();
  this.boundSheet = sheet;
  sheet.bind(Events.ThreadedCommentChanged, this.changed);
}

export function unbindCommentSheet(this: PanelState): void {
  if (this.boundSheet) {
    try {
      this.boundSheet.unbind(Events.ThreadedCommentChanged, this.changed);
    } catch {
      /* ignore */
    }
    this.boundSheet = undefined;
  }
}

export function detachCommentEvents(this: PanelState): void {
  if (this.wb) this.wb.unbind(Events.ActiveSheetChanged, this.sheetChanged);
  this.unbindSheet();
  this.wb = undefined;
}

export function closeDocumentMenus(this: PanelState, event: Event): void {
  // Trial behaviour: an open card menu closes on any click outside it.
  // The document click listener supplies a DOM node (EventTarget is wider than Node).
  const target = event.target as Node | null;
  for (const menu of Array.from(
    this.root?.querySelectorAll<HTMLElement>('.sheetsmith-tc-menu') ?? [],
  )) {
    if (menu.classList.contains('open') && target && !menu.contains(target)) {
      const card = menu.closest<HTMLElement>('.sheetsmith-tc-comment');
      menu.classList.remove('open');
      card
        ?.querySelectorAll<HTMLElement>('.sheetsmith-tc-settings')
        .forEach((s) => s.setAttribute('aria-expanded', 'false'));
    }
  }
}
