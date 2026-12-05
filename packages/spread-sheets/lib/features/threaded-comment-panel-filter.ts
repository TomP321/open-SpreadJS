import type { PanelState } from './threaded-comment-panel-state.ts';
import { ctext, icon } from './threaded-comment-panel-dom.ts';
import { ThreadedCommentFilterType } from '../threaded-comments.ts';

export function createFilter(this: PanelState): HTMLElement {
  const filterWrap = document.createElement('div');
  filterWrap.className = 'sheetsmith-tc-filter-wrap';
  const filterButton = document.createElement('button');
  filterButton.type = 'button';
  filterButton.className = 'sheetsmith-tc-filter';
  filterButton.setAttribute(
    'aria-label',
    ctext('filterAria', 'Filter threaded comments'),
  );
  filterButton.setAttribute('aria-haspopup', 'true');
  filterButton.setAttribute('aria-expanded', 'false');
  this.filterButton = filterButton;
  const badge = document.createElement('span');
  badge.className = 'sheetsmith-tc-filter-badge';
  badge.setAttribute('aria-label', ctext('activeFilters', 'Active filters'));
  this.badgeElement = badge;
  filterButton.append(icon('filter'), badge);
  const dropdown = document.createElement('div');
  dropdown.className = 'sheetsmith-tc-filter-dropdown';
  dropdown.setAttribute('role', 'menu');
  dropdown.setAttribute('aria-label', ctext('filterOptions', 'Filter options'));
  dropdown.style.display = 'none';
  this.dropdown = dropdown;
  const reset = document.createElement('div');
  reset.className = 'sheetsmith-tc-filter-option';
  reset.setAttribute('role', 'menuitem');
  reset.setAttribute('aria-label', ctext('resetAll', 'Reset All'));
  reset.textContent = ctext('resetAll', 'Reset All');
  reset.addEventListener('click', () => {
    this.filter = ThreadedCommentFilterType.None;
    this.updateFilterUi();
    this.render();
  });
  const separator = document.createElement('div');
  separator.className = 'sheetsmith-tc-filter-separator';
  separator.setAttribute('role', 'presentation');
  separator.textContent = ctext('filterBy', 'Filter By');
  const option = (
    label: string,
    kind: ThreadedCommentFilterType,
  ): HTMLElement => {
    const row = document.createElement('div');
    row.className = 'sheetsmith-tc-filter-option';
    row.setAttribute('role', 'menuitemcheckbox');
    row.setAttribute('aria-label', label);
    const box = document.createElement('span');
    box.className = 'sheetsmith-tc-filter-checkbox';
    row.append(
      box,
      Object.assign(document.createElement('span'), { textContent: label }),
    );
    row.addEventListener('click', () => {
      this.filter ^= kind;
      this.updateFilterUi();
      this.render();
    });
    return row;
  };
  const options = [
    option(
      ctext('mentionsMe', '@mentions Me'),
      ThreadedCommentFilterType.MentionsMe,
    ),
    option(
      ctext('activeOnly', 'Active Only'),
      ThreadedCommentFilterType.ActiveOnly,
    ),
    option(
      ctext('resolvedOnly', 'Resolved Only'),
      ThreadedCommentFilterType.ResolvedOnly,
    ),
  ];
  dropdown.append(reset, separator, ...options);
  filterButton.addEventListener('click', () => {
    const open = dropdown.style.display === 'none';
    dropdown.style.display = open ? '' : 'none';
    filterButton.setAttribute('aria-expanded', String(open));
  });
  filterWrap.append(filterButton, dropdown);
  return filterWrap;
}
