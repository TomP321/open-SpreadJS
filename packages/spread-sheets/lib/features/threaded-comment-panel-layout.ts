import type { PanelState } from './threaded-comment-panel-state.ts';
import { ctext, icon } from './threaded-comment-panel-dom.ts';
import { createFilter } from './threaded-comment-panel-filter.ts';

export function createPanelHeader(this: PanelState): HTMLElement {
  const header = document.createElement('div');
  header.className = 'sheetsmith-tc-header';
  header.setAttribute('role', 'banner');
  const title = document.createElement('div');
  title.className = 'sheetsmith-tc-title';
  title.textContent = ctext('title', 'Threaded Comments');
  const buttons = document.createElement('div');
  buttons.className = 'sheetsmith-tc-buttons';
  const addButton = document.createElement('button');
  addButton.type = 'button';
  addButton.className = 'sheetsmith-tc-new';
  addButton.setAttribute('role', 'button');
  addButton.setAttribute('aria-label', ctext('new', 'New'));
  addButton.append(
    icon('new'),
    Object.assign(document.createElement('span'), {
      textContent: ctext('new', 'New'),
    }),
  );
  addButton.addEventListener('click', () => this.openDraftCard());
  const count = document.createElement('span');
  count.className = 'sheetsmith-tc-count';
  this.countElement = count;
  const filterWrap = createFilter.call(this);
  buttons.append(addButton, count, filterWrap);
  header.append(title, buttons);
  return header;
}

export function createPanelScroll(this: PanelState): HTMLElement {
  const scrollable = document.createElement('div');
  scrollable.className = 'sheetsmith-tc-scrollable';
  scrollable.setAttribute('role', 'main');
  const list = document.createElement('div');
  list.className = 'sheetsmith-tc-list';
  list.setAttribute('role', 'list');
  list.setAttribute('aria-label', ctext('list', 'Threaded comments list'));
  this.listElement = list;
  const navigate = document.createElement('div');
  navigate.className = 'sheetsmith-tc-navigate';
  navigate.setAttribute('role', 'button');
  navigate.setAttribute('aria-label', ctext('seeMore', 'See more comments'));
  navigate.append(
    Object.assign(document.createElement('span'), {
      textContent: ctext('seeMore', 'See more comments'),
    }),
    Object.assign(document.createElement('div'), {
      className: 'sheetsmith-tc-navigate-icon',
    }),
  );
  navigate.addEventListener('click', () => {
    scrollable.scrollTop = scrollable.scrollHeight;
  });
  scrollable.append(list, navigate);
  this.scrollElement = scrollable;
  this.navigateElement = navigate;
  scrollable.addEventListener('scroll', () => this.updateNavigate());
  return scrollable;
}
