import type { PanelState } from './threaded-comment-panel-state.ts';
import { ctext, CHIP_CLASS } from './threaded-comment-panel-dom.ts';
import { UserManager } from '../user-manager.ts';

export function updateMentions(
  this: PanelState,
  editor: HTMLElement,
  list: HTMLElement,
  hide: () => void,
): void {
  const text = editor.textContent ?? '';
  const match = /@([\w.-]*)$/.exec(text);
  if (!match) {
    list.style.display = 'none';
    return;
  }
  const query = match[1] ?? '';
  void UserManager.search(query)
    .then((users) => {
      const current = this.listElement?.contains(list) ? users : undefined;
      if (!current) return;
      list.replaceChildren();
      if (!current.length) {
        const empty = document.createElement('div');
        empty.className = 'sheetsmith-tc-mention-empty';
        empty.textContent = ctext('noMatches', "Couldn't find any matches");
        list.appendChild(empty);
      } else {
        for (const user of current.slice(0, 8)) {
          const row = document.createElement('div');
          row.className = 'sheetsmith-tc-mention-option';
          row.setAttribute('role', 'option');
          row.setAttribute('aria-label', user.name);
          row.textContent = `@${user.name}`;
          row.addEventListener('mousedown', (event) => {
            event.preventDefault();
            this.insertMention(editor, user.id, user.name);
            list.style.display = 'none';
            editor.focus();
          });
          list.appendChild(row);
        }
      }
      list.style.display = '';
    })
    .catch(hide);
}

export function insertMention(
  this: PanelState,
  editor: HTMLElement,
  userId: string,
  name: string,
): void {
  const chip = document.createElement('span');
  chip.className = CHIP_CLASS;
  chip.dataset.userId = userId;
  chip.contentEditable = 'false';
  chip.textContent = `@${name}`;
  const nodes = Array.from(editor.childNodes);
  for (let index = nodes.length - 1; index >= 0; index--) {
    const node = nodes[index]!;
    if (node.nodeType !== 3) continue;
    const data = node.textContent ?? '';
    const at = data.lastIndexOf('@');
    if (at < 0) continue;
    node.textContent = data.slice(0, at);
    for (const after of nodes.slice(index + 1)) {
      const tail = after.nodeType === 3 ? (after.textContent ?? '') : '';
      if (!/^[\w.-]*$/.test(tail)) break; // only the query part belongs to the mention
      after.remove();
    }
    if (!node.textContent) node.remove();
    editor.insertBefore(chip, node ? node.nextSibling : null);
    editor.append(document.createTextNode(' '));
    return;
  }
  editor.appendChild(chip);
}
