import { functionCatalog } from '../calc/function-catalog.ts';
import { type Workbook } from '../workbook.ts';
import {
  activeCalcLanguage,
  functionDisplayName,
  functionCanonicalName,
  functionListSeparator,
  identifierCharClass,
} from './formula-hint-language.ts';
import {
  filterFormulaNames,
  builtinHintNames,
  dynamicNames,
} from './formula-hint-names.ts';
import { activeFormulaCall } from './formula-hint-call.ts';

export interface HintDescription {
  name?: string;
  description?: string;
  parameters?: { name: string; optional?: boolean; repeatable?: boolean }[];
}

export class FormulaHints {
  private panel?: HTMLElement;
  private names: string[] = [];
  private selected = 0;
  private start = 0;
  private end = 0;
  constructor(
    private wb: Workbook,
    private anchor: HTMLElement,
    private insert: (start: number, end: number, value: string) => void,
    private extra: () => HintDescription[] = () => [],
  ) {}
  close(): void {
    this.panel?.remove();
    this.panel = undefined;
    this.names = [];
  }
  update(text: string, caret: number, autocomplete = true, help = true): void {
    this.close();
    if (!text.startsWith('=')) return;
    const before = text.slice(0, caret),
      partial = new RegExp(`(${identifierCharClass})$`).exec(before);
    const panel = document.createElement('div');
    panel.className = 'sheetsmith-formula-hints';
    const rect = this.anchor.getBoundingClientRect();
    Object.assign(panel.style, {
      position: 'fixed',
      left: `${rect.left}px`,
      top: `${rect.bottom}px`,
      zIndex: '1000',
      background: 'white',
      color: '#333',
      border: '1px solid rgba(0,0,0,.2)',
      font: '12px/22px Arial, sans-serif',
      boxShadow: '0 2px 4px #0003',
    });
    if (
      partial &&
      autocomplete &&
      !/^\$?[A-Za-z]{1,3}\$?\d+$/.test(partial[1])
    ) {
      const sheet = this.wb.getActiveSheet();
      this.names = filterFormulaNames(
        [
          ...builtinHintNames().filter(
            (name) =>
              this.wb.options.allowDynamicArray || !dynamicNames.has(name),
          ),
          ...this.extra().flatMap((d) => (d.name ? [d.name] : [])),
          ...this.wb._formulaFunctionNames(sheet),
          ...this.wb.getCustomNames().map((n) => n.getName()),
          ...sheet.getCustomNames().map((n) => n.getName()),
        ].map((name) => functionDisplayName(name)),
        partial[1],
      );
      if (!this.names.length) return;
      this.start = caret - partial[1].length;
      this.end = caret;
      this.selected = 0;
      panel.setAttribute('role', 'listbox');
      Object.assign(panel.style, {
        width: '300px',
        maxHeight: '204px',
        overflowY: 'auto',
      });
      this.panel = panel;
      this.renderRows();
    } else {
      if (!help) return;
      const call = activeFormulaCall(text, caret);
      if (!call) return;
      const name = call.name;
      // Registered custom functions expose the optional description hook through an unknown return type.
      const custom = this.wb.getCustomFunction(name) as
        { description?: () => { parameters?: { name: string }[] } } | undefined;
      const customParams =
        this.extra()
          .find((d) => d.name?.toUpperCase() === name)
          ?.parameters?.map((p) => p.name) ??
        custom?.description?.().parameters?.map((p) => p.name);
      const entry = customParams ? undefined : functionCatalog[name];
      const params = customParams ?? entry?.parameters;
      if (!params) return;
      const separator = functionListSeparator();
      panel.setAttribute('role', 'tooltip');
      panel.style.padding = '5px';
      let index = call.argument;
      if (entry && params.at(-1) === '...') {
        const repeatFrom = entry.repeatFrom ?? params.length - 2;
        if (index >= repeatFrom)
          index =
            repeatFrom +
            ((index - repeatFrom) % (params.length - 1 - repeatFrom));
      }
      panel.append(functionDisplayName(name) + '(');
      params.forEach((p, i) => {
        if (i) panel.append(separator + ' ');
        const part = document.createElement(i === index ? 'b' : 'span');
        part.textContent = p;
        panel.append(part);
      });
      panel.append(')');
      this.panel = panel;
    }
    document.body.append(panel);
  }
  private renderRows(): void {
    const panel = this.panel!;
    panel.replaceChildren();
    this.names.forEach((name, index) => {
      const canonical = functionCanonicalName(name);
      const description =
        this.extra().find(
          (d) =>
            d.name?.toUpperCase() === name ||
            d.name?.toUpperCase() === canonical,
        )?.description ??
        activeCalcLanguage()?.description(canonical) ??
        functionCatalog[canonical]?.description;
      const row = document.createElement('div');
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', String(index === this.selected));
      row.style.cssText = `box-sizing:border-box;height:${index === this.selected && description ? 42 : 22}px;padding:0 10px;cursor:default;${index === this.selected ? 'background:#f5f5f5;' : ''}`;
      const label = document.createElement('div');
      label.style.cssText =
        'font:13px/22px inconsolata, monospace, Arial, sans-serif;color:#222';
      label.textContent = name;
      row.append(label);
      if (index === this.selected && description) {
        const desc = document.createElement('div');
        desc.style.cssText =
          'font:11px/18px Arial;color:#666;white-space:nowrap;overflow:hidden';
        desc.textContent = description;
        row.append(desc);
      }
      row.addEventListener('mousedown', (e) => e.preventDefault());
      row.addEventListener('dblclick', () => this.accept());
      panel.append(row);
    });
  }
  private accept(): void {
    const name = this.names[this.selected];
    if (!name) return;
    const isName = [
      ...this.wb.getCustomNames(),
      ...this.wb.getActiveSheet().getCustomNames(),
    ].some((n) => n.getName().toUpperCase() === name);
    this.insert(this.start, this.end, name + (isName ? '' : '('));
  }
  key(event: KeyboardEvent): boolean {
    if (!this.panel) return false;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
      return true;
    }
    if (!this.names.length) return false;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.selected =
        (this.selected +
          (event.key === 'ArrowDown' ? 1 : -1) +
          this.names.length) %
        this.names.length;
      this.renderRows();
      this.panel?.children[this.selected]?.scrollIntoView({ block: 'nearest' });
      return true;
    }
    if (event.key === 'Tab' || event.key === 'Enter') {
      event.preventDefault();
      this.accept();
      return true;
    }
    return false;
  }
}

export { activeCalcLanguage } from './formula-hint-language.ts';

export { functionDisplayName } from './formula-hint-language.ts';

export { functionCanonicalName } from './formula-hint-language.ts';

export { functionListSeparator } from './formula-hint-language.ts';

export { filterFormulaNames } from './formula-hint-names.ts';

export { builtinHintNames } from './formula-hint-names.ts';

export { activeFormulaCall } from './formula-hint-call.ts';
