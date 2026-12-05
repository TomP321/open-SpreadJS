import { type Workbook } from '../workbook.ts';

export interface StatusItemOptions {
  menuContent?: string;
  align?: 'left' | 'right';
  tipText?: string;
  visible?: boolean;
  showStatusInContexMenu?: boolean;
  value?: unknown;
}

/** Voce con nome della barra di stato, con rendering personalizzabile e hook del ciclo di vita del workbook. Estendila per mostrare stati specifici dell'applicazione. */
export class StatusItem {
  /** L'etichetta del menu e il flag del menu contestuale sono metadati memorizzati; la barra di stato del core non costruisce un menu di personalizzazione. */
  menuContent: string | null = null;
  align: 'left' | 'right' = 'left';
  tipText = '';
  visible = true;
  showStatusInContexMenu = true;
  value: unknown;
  protected container?: HTMLElement;
  constructor(
    public name: string,
    options: StatusItemOptions = {},
  ) {
    Object.assign(this, options);
  }
  /** Sovrascrivi questo metodo per sottoscriverti agli eventi del workbook quando la barra di stato viene associata; l'hook base non fa nulla. */
  onBind(_context: Workbook): void {}
  /** Memorizza il contenitore fornito per l'elemento e visualizza il suo valore corrente. */
  onCreateItemView(container: HTMLElement): void {
    this.container = container;
    this.onUpdate();
  }
  /** Rimuove il contenitore dell'elemento; sovrascrivi questo metodo per ulteriori operazioni di pulizia. */
  onDispose(): void {
    this.container?.remove();
    this.container = undefined;
  }
  /** Sovrascrivi questo metodo per rilasciare le sottoscrizioni al workbook; l'hook base non fa nulla. */
  onUnbind(): void {}
  /** Aggiorna testo, visibilità e tooltip del contenitore; il contenuto fornito esplicitamente prevale sul valore memorizzato. */
  onUpdate(content?: string): void {
    if (!this.container) return;
    this.container.textContent =
      content ?? (this.value == null ? '' : String(this.value));
    this.container.style.display = this.visible ? '' : 'none';
    this.container.title = this.tipText;
  }
}
