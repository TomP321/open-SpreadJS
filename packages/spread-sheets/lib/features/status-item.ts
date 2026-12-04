import { type Workbook } from '../workbook.ts';

export interface StatusItemOptions { menuContent?: string; align?: 'left' | 'right'; tipText?: string; visible?: boolean; showStatusInContexMenu?: boolean; value?: unknown }

/** Named status-bar entry with customizable rendering and workbook lifecycle hooks. Extend it to display application-specific status. */
export class StatusItem {
  /** Menu caption and context-menu flag are stored metadata; the core status bar does not build a customization menu. */
  menuContent: string | null = null; align: 'left' | 'right' = 'left'; tipText = ''; visible = true; showStatusInContexMenu = true; value: unknown;
  protected container?: HTMLElement;
  constructor(public name: string, options: StatusItemOptions = {}) { Object.assign(this, options); }
  /** Override to subscribe to the workbook when the status bar binds; the base hook does nothing. */
  onBind(_context: Workbook): void {}
  /** Stores the supplied item container and renders its current value. */
  onCreateItemView(container: HTMLElement): void { this.container = container; this.onUpdate(); }
  /** Removes the item’s container; override for additional cleanup. */
  onDispose(): void { this.container?.remove(); this.container = undefined; }
  /** Override to release workbook subscriptions; the base hook does nothing. */
  onUnbind(): void {}
  /** Updates the container text, visibility and tooltip; explicit content overrides the stored value. */
  onUpdate(content?: string): void { if (!this.container) return; this.container.textContent = content ?? (this.value == null ? '' : String(this.value)); this.container.style.display = this.visible ? '' : 'none'; this.container.title = this.tipText; }
}
