import type { PanelState } from './threaded-comment-panel-state.ts';
import { ctext, icon } from './threaded-comment-panel-dom.ts';
import type { ThreadedComment } from '../threaded-comments.ts';

export function appendResolvedBanner(
  this: PanelState,
  container: HTMLElement,
  thread: ThreadedComment | undefined,
  row: number,
  col: number,
): void {
  const banner = document.createElement('div');
  banner.className = 'sheetsmith-tc-resolved';
  banner.setAttribute('role', 'banner');
  banner.setAttribute(
    'aria-label',
    ctext('resolvedItem', 'Resolved threaded comment'),
  );
  const left = document.createElement('div');
  left.className = 'sheetsmith-tc-resolved-left';
  const check = document.createElement('div');
  check.className = 'sheetsmith-tc-resolved-check';
  check.title = ctext('resolved', 'Resolved');
  check.append(icon('check', 18));
  const label = document.createElement('div');
  label.className = 'sheetsmith-tc-resolved-label';
  label.textContent = ctext('resolved', 'Resolved');
  left.append(check, label);
  const right = document.createElement('div');
  right.className = 'sheetsmith-tc-resolved-right';
  const reopen = document.createElement('div');
  reopen.className = 'sheetsmith-tc-resolved-action';
  reopen.setAttribute('role', 'button');
  reopen.setAttribute('aria-label', ctext('reopenThread', 'Reopen Thread'));
  reopen.title = ctext('reopenThread', 'Reopen Thread');
  reopen.append(icon('reopen', 18));
  reopen.addEventListener('click', () => {
    thread?.resolved(false);
    this.render();
  });
  const remove = document.createElement('div');
  remove.className = 'sheetsmith-tc-resolved-action';
  remove.setAttribute('role', 'button');
  remove.setAttribute('aria-label', ctext('deleteThread', 'Delete Thread'));
  remove.title = ctext('deleteThread', 'Delete Thread');
  remove.append(icon('close', 18));
  remove.addEventListener('click', () => {
    this.manager()?.remove(row, col);
    this.render();
  });
  right.append(reopen, remove);
  banner.append(left, right);
  container.appendChild(banner);
}
