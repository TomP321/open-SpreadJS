import { isSeparator, type TouchToolStripEntry } from './entry.ts';
import type { TouchToolStrip } from './strip.ts';

interface StripPaintState {
  _host: HTMLElement;
  _table: HTMLTableElement;
  _items: TouchToolStripEntry[];
  _separatorHeight: number;
  _itemWidth: number;
  _imageAreaHeight: number;
  close(): void;
}

// Private TouchToolStrip members are not structurally assignable; gates and handlers need the live receiver.
export function paintState(strip: TouchToolStrip): StripPaintState {
  return strip as unknown as StripPaintState;
}

export function paintStrip(this: StripPaintState): void {
  const doc = this._host.ownerDocument || document;
  this._table.replaceChildren();
  const tr = doc.createElement('tr');
  this._table.appendChild(tr);
  for (const item of this._items) {
    const td = doc.createElement('td');
    td.className = 'gc-toolstrip-item';
    td.style.padding = '4px';
    if (isSeparator(item)) {
      const line = doc.createElement('div');
      line.className = 'gc-touch-sperate-line';
      Object.assign(line.style, {
        width: '1px',
        height: `${this._separatorHeight}px`,
        background: '#c4c4c4',
      });
      if (!item._visible()) line.style.display = 'none';
      td.appendChild(line);
    } else {
      const button = doc.createElement('button');
      button.className =
        'gc-toolstrip-button gc-toolstrip-button-style ui-state-default ui-widget btn btn-default';
      Object.assign(button.style, {
        display: 'block',
        width: `${this._itemWidth}px`,
        boxSizing: 'content-box',
        border: '0',
        background: 'transparent',
        cursor: 'pointer',
        textAlign: 'center',
        // No-argument accessors return the field, but their signatures also include the chainable item.
        font: item.font() as string,
        lineHeight: '15px',
        // Getter mode returns the nullable color rather than the chainable item.
        color: (item.foreColor() as string | null) ?? 'rgb(0, 0, 0)',
        padding: '4px',
      });
      const image = doc.createElement('span');
      image.className = 'gc-toolstrip-image';
      Object.assign(image.style, {
        display: 'block',
        width: `${this._itemWidth}px`,
        height: `${this._imageAreaHeight}px`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
      });
      const uri = item.image();
      if (uri) image.style.backgroundImage = `url("${uri}")`;
      const text = doc.createElement('span');
      text.className = 'gc-toolstrip-text';
      // Getter mode returns nullable text rather than the chainable item.
      text.textContent = (item.text() as string | null) ?? '';
      button.appendChild(image);
      button.appendChild(text);
      button.addEventListener('click', (event) => {
        event.preventDefault();
        item._exec();
        this.close();
      });
      // `canExecute` hides the button but keeps it in the DOM (probe `touch4:canexec`).
      if (!item._visible()) button.style.display = 'none';
      td.appendChild(button);
    }
    tr.appendChild(td);
  }
}
