// GC.Spread.Sheets.ThreadedComments.ThreadedCommentPanel (TASK 46 item 4;
// TASK 95 rebuilt on the official DOM measured black-box, probes .probe/t95):
// Contract: core d.ts ThreadedCommentPanel (constructor(host, workbook),
// attach(workbook), detach(), refresh(), destroy(), findControl(host)).
// Trial structure (probe t95 panel1/panel2 on the official core page):
//  - region root aria-label "Threaded Comments"; fixed header (role=banner):
//    title, New button (75x30 icon+text), "<n> items" count block, filter
//    button (35x30, aria-haspopup "true" + aria-expanded state, badge) and the
//    dropdown ("Reset All" menuitem, "Filter By" separator, three
//    menuitemcheckbox rows "@mentions Me"/"Active Only"/"Resolved Only").
//  - one card per stored thread (`role=listitem`, trial data-comment-key
//    "<row>_<col>", aria-label "Threaded comment at row R, column C"):
//    resolved threads first show the "Resolved" banner (check icon + label +
//    "Reopen Thread" / "Delete Thread" 18 px action buttons); then the card
//    head = cell-reference text ("A1") + a "More options" button
//    (role=button, aria-haspopup/aria-expanded). Each reply is its own article
//    ("Threaded comment reply") with a 24 px avatar (initial, first-seen user
//    colour), the user name (title attribute), the content and a timestamp
//    ("1/2/2026 11:00:00"); replies of ACTIVE threads also carry their own
//    "More options" button that opens the card options menu. The options menu
//    (role=menu, aria-label "Threaded comment options menu") lists
//    "Delete Thread" then "Resolve Thread" on active AND resolved cards alike
//    (probe2 replyMenuItems / probe3 resolvedMenuItems). Below the replies sits
//    the reply editor (contenteditable, data-placeholder "@mention or reply")
//    with hidden "Post Comment"/"Cancel" buttons that appear while editing —
//    resolved threads accept replies too and stay resolved (probe3). Typing
//    "@" opens the mention list (empty state "Couldn't find any matches");
//    picking a user inserts a mention block. "New" does not create a thread:
//    it inserts a draft card for the active cell (probe2 afterNew: a card
//    "Threaded comment at row 6, column 6" without a data-comment-key while
//    `threadedComments.size()` stays 2) whose Post commits to the model.
//  - a "See more comments" footer exists in the DOM (hidden unless the list
//    scrolls past what is rendered; the trial virtualizes — recorded gap).
//  - attach / detach / refresh / destroy answer undefined; destroy empties the
//    host; the panel updates automatically when comments change; detach keeps
//    the rendered DOM; findControl is both a static (trial) and a prototype
//    member (d.ts). The official panel renders through web components; ours
//    builds its own light DOM (like the sibling controls) with our own class
//    names and our own drawn icons — no copied bitmaps.

import { Events, type EventInfo, type ModelEvent } from '../events.ts';
import type { Workbook } from '../workbook.ts';
import type { Worksheet } from '../worksheet.ts';
import {
  ThreadedCommentFilterType,
  type ThreadedComment,
  type ThreadedCommentManager,
} from '../threaded-comments.ts';
import {
  findControl as findRegisteredControl,
  registerControl,
  unregisterControl,
} from './controls.ts';
import { ctext, hostElement } from './threaded-comment-panel-dom.ts';
import { panelState, type DraftCard } from './threaded-comment-panel-state.ts';
import {
  createPanelHeader,
  createPanelScroll,
} from './threaded-comment-panel-layout.ts';
import {
  filteredThreads,
  updateFilterUi,
} from './threaded-comment-panel-filter-state.ts';
import {
  bindCommentSheet,
  unbindCommentSheet,
  detachCommentEvents,
  closeDocumentMenus,
} from './threaded-comment-panel-binding.ts';
import {
  openDraftCard,
  postComment,
  hideEditorButtons,
} from './threaded-comment-panel-draft.ts';
import { buildCommentCard } from './threaded-comment-card.ts';
import {
  updateMentions,
  insertMention,
} from './threaded-comment-panel-mentions.ts';
import { renderPanel } from './threaded-comment-panel-render.ts';

/**
 * Controllo DOM per consultare, filtrare e rispondere alle conversazioni sul foglio attivo.
 * Passa un elemento host (o il suo id) e un workbook; chiama destroy() quando rimuovi il controllo.
 * @remarks Parziale: renderizza l'intero elenco filtrato; la paginazione incrementale non è implementata.
 * @example
 * const panel = new GC.Spread.Sheets.ThreadedComments.ThreadedCommentPanel(host, workbook);
 * panel.destroy();
 */
export class ThreadedCommentPanel {
  private host: HTMLElement;
  private root: HTMLElement;
  private listElement?: HTMLElement;
  private countElement?: HTMLElement;
  private badgeElement?: HTMLElement;
  private scrollElement?: HTMLElement;
  private navigateElement?: HTMLElement;
  private filterButton?: HTMLElement;
  private dropdown?: HTMLElement;
  private wb?: Workbook;
  private boundSheet?: Worksheet;
  private filter = ThreadedCommentFilterType.None;
  private draft?: DraftCard;
  private changed = (): void => {
    this.render();
  };
  private sheetChanged = (_event: ModelEvent, _info: EventInfo): void => {
    this.bindSheet();
    this.render();
  };
  private documentClosed = (event: Event): void => {
    closeDocumentMenus.call(panelState(this), event);
  };

  constructor(host: HTMLElement | string, workbook: Workbook | undefined) {
    this.host = hostElement(host);
    registerControl(this.host, this);
    const root = document.createElement('div');
    root.className = 'sheetsmith-threaded-comment-panel';
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', ctext('title', 'Threaded Comments'));

    const header = createPanelHeader.call(panelState(this));
    const scrollable = createPanelScroll.call(panelState(this));

    root.append(header, scrollable);
    this.root = root;
    this.host.appendChild(root);
    document.addEventListener('click', this.documentClosed);
    this.updateFilterUi();
    this.render();
    if (workbook) this.attach(workbook);
  }

  private manager(): ThreadedCommentManager | undefined {
    return this.wb?.getActiveSheet().threadedComments;
  }

  private filtered(): ThreadedComment[] {
    return filteredThreads.call(panelState(this));
  }

  /** Attaches the panel to a workbook; comment changes update it automatically. */
  attach(workbook: Workbook): void {
    this.detachEvents();
    this.wb = workbook;
    workbook.bind(Events.ActiveSheetChanged, this.sheetChanged);
    this.bindSheet();
    this.render();
  }

  /** Annulla le sottoscrizioni agli eventi del workbook e del foglio, lasciando l'ultimo DOM renderizzato. */
  detach(): void {
    this.detachEvents();
  }

  private bindSheet(): void {
    bindCommentSheet.call(panelState(this));
  }

  private unbindSheet(): void {
    unbindCommentSheet.call(panelState(this));
  }

  private detachEvents(): void {
    detachCommentEvents.call(panelState(this));
  }

  /** Re-renders the comment list. */
  refresh(): void {
    this.render();
  }

  /** Removes the panel DOM from the host and unregisters the control. */
  destroy(): void {
    this.detachEvents();
    document.removeEventListener('click', this.documentClosed);
    this.root.remove();
    unregisterControl(this.host);
  }

  /** Gets the panel for a host element or host element id; null when unknown. */
  static findControl(host: HTMLElement | string): ThreadedCommentPanel | null {
    const element =
      typeof host === 'string' ? document.getElementById(host) : host;
    if (!element) return null;
    return findRegisteredControl<ThreadedCommentPanel>(element) ?? null;
  }

  /** Cerca il pannello registrato per l'host, come il metodo statico. */
  findControl(host: HTMLElement | string): ThreadedCommentPanel | null {
    return ThreadedCommentPanel.findControl(host);
  }

  private updateFilterUi(): void {
    updateFilterUi.call(panelState(this));
  }

  /**
   * "New" (trial probe2 afterNew): inserts a draft card for the active cell —
   * no thread exists yet, the card carries the 1-based aria position and no
   * data-comment-key; posting it commits `threadedComments.add(row, col, ...)`.
   */
  private openDraftCard(): void {
    openDraftCard.call(panelState(this));
  }

  /** Posts a reply (or the draft thread) from an editor element. */
  private post(
    editor: HTMLElement,
    thread: ThreadedComment | undefined,
    draft: { row: number; col: number } | undefined,
  ): void {
    postComment.call(panelState(this), editor, thread, draft);
  }

  /** Builds one card (stored thread or draft); the trial layout: reference +
   *  "More options", per-reply avatars/names/timestamps, reply editor, menu. */
  private buildCard(spec: {
    row: number;
    col: number;
    thread?: ThreadedComment;
    draft?: boolean;
  }): HTMLElement {
    return buildCommentCard.call(panelState(this), spec);
  }

  /** '@' mention picker (trial: user list, empty state "Couldn't find any matches"). */
  private updateMentions(
    editor: HTMLElement,
    list: HTMLElement,
    hide: () => void,
  ): void {
    updateMentions.call(panelState(this), editor, list, hide);
  }

  /** Replace the trailing `@query` in the editor with a mention chip. */
  private insertMention(
    editor: HTMLElement,
    userId: string,
    name: string,
  ): void {
    insertMention.call(panelState(this), editor, userId, name);
  }

  private hideButtons(editor: HTMLElement): void {
    hideEditorButtons.call(panelState(this), editor);
  }

  private render(): void {
    renderPanel.call(panelState(this));
  }

  /**
   * Trial behaviour (probes panels46i/46j/46n): the footer always exists in the DOM; its
   * show/hide follows the add-on's internal paging (observed hidden in every fresh-workbook
   * layout we probed, shown in the panels46e run). We keep it hidden by default and let a
   * click scroll the list to the end; the visibility rule is recorded as a known gap in
   * docs/STATUS.md (TASK 46 item 4).
   */
  private updateNavigate(): void {
    if (this.navigateElement) this.navigateElement.classList.remove('visible');
  }
}
