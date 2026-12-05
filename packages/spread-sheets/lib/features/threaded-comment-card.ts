import type { PanelState } from './threaded-comment-panel-state.ts';
import type { CardSpec } from './threaded-comment-panel-state.ts';
import { ctext, icon } from './threaded-comment-panel-dom.ts';
import { columnLabel } from '../rendering.ts';
import { appendResolvedBanner } from './threaded-comment-card-resolved.ts';
import { appendReplies } from './threaded-comment-card-replies.ts';
import { appendEditor } from './threaded-comment-card-editor.ts';
import {
  createCardMenu,
  toggleCardMenu,
} from './threaded-comment-card-menu.ts';

export function buildCommentCard(
  this: PanelState,
  spec: CardSpec,
): HTMLElement {
  const { row, col, thread, draft } = spec;
  const resolved = !!thread?.resolved();
  const item = document.createElement('div');
  item.className = 'sheetsmith-tc-item';
  item.setAttribute('role', 'listitem');
  item.setAttribute(
    'aria-label',
    ctext(
      'itemAria',
      'Threaded comment at row {0}, column {1}',
      row + 1,
      col + 1,
    ),
  );
  item.dataset.row = String(row);
  item.dataset.col = String(col);
  // Trial card (probe panels46g): data-comment-key "<row>_<col>" — drafts have none.
  if (!draft) item.dataset.commentKey = `${row}_${col}`;
  const container = document.createElement('div');
  container.className = 'sheetsmith-tc-comment';
  container.setAttribute('role', 'article');
  container.setAttribute('aria-label', ctext('item', 'Threaded comment'));

  if (resolved) appendResolvedBanner.call(this, container, thread, row, col);

  // Card head: cell reference text + the "More options" settings button.
  const head = document.createElement('div');
  head.className = 'sheetsmith-tc-head';
  const ref = document.createElement('span');
  ref.className = 'sheetsmith-tc-ref';
  ref.textContent = `${columnLabel(col)}${row + 1}`;
  const settings = document.createElement('div');
  settings.className = 'sheetsmith-tc-settings';
  settings.setAttribute('role', 'button');
  settings.setAttribute('aria-label', ctext('moreOptions', 'More options'));
  settings.title = ctext('moreOptions', 'More options');
  settings.setAttribute('aria-haspopup', 'true');
  settings.setAttribute('aria-expanded', 'false');
  settings.append(icon('dots', 16));
  head.append(ref, settings);
  container.appendChild(head);

  appendReplies(container, thread, resolved, (trigger) =>
    toggleMenu(trigger, menu),
  );
  appendEditor.call(this, item, container, spec);
  const menu = createCardMenu.call(this, settings, row, col, thread);
  const toggleMenu = (trigger: HTMLElement, target: HTMLElement): void =>
    toggleCardMenu(container, trigger, target);
  settings.addEventListener('click', (event) => {
    event.stopPropagation();
    toggleMenu(settings, menu);
  });
  container.appendChild(menu);
  item.appendChild(container);
  return item;
}
