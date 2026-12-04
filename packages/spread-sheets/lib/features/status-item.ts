import { type Workbook } from '../workbook.ts';

export interface StatusItemOptions { menuContent?: string; align?: 'left' | 'right'; tipText?: string; visible?: boolean; showStatusInContexMenu?: boolean; value?: unknown }

export class StatusItem {
  menuContent: string | null = null; align: 'left' | 'right' = 'left'; tipText = ''; visible = true; showStatusInContexMenu = true; value: unknown;
  protected container?: HTMLElement;
  constructor(public name: string, options: StatusItemOptions = {}) { Object.assign(this, options); }
  onBind(_context: Workbook): void {}
  onCreateItemView(container: HTMLElement): void { this.container = container; this.onUpdate(); }
  onDispose(): void { this.container?.remove(); this.container = undefined; }
  onUnbind(): void {}
  onUpdate(content?: string): void { if (!this.container) return; this.container.textContent = content ?? (this.value == null ? '' : String(this.value)); this.container.style.display = this.visible ? '' : 'none'; this.container.title = this.tipText; }
}
