import type {
  PastedCellStyle,
  DraftStyle,
  RuleMap,
} from './paste-excel-types.ts';
import { applyDeclarations } from './paste-excel-declarations.ts';
import { fontTagColor } from './paste-excel-color.ts';

/** Text of a `<td>` with `<br>` line breaks kept (Excel writes them for wrapped text). */
export function cellText(cell: Element): string {
  let text = '';
  const walk = (node: Node): void => {
    if (node.nodeType === 3) text += node.textContent ?? '';
    else if (node.nodeName === 'BR') text += '\n';
    else node.childNodes.forEach(walk);
  };
  cell.childNodes.forEach(walk);
  return text.replace(/\r\n?/g, '\n');
}

export function pastedCellStyle(
  td: Element,
  elementRules: RuleMap,
  rules: RuleMap,
  flavor: boolean,
  pasteDefault: { size: string; family: string },
): PastedCellStyle {
  const draft: DraftStyle = {};
  // Element rule first (the trial merges the `td {}` font under everything), then the cell's
  // classes, then the inline `style` attribute.
  const base = elementRules.get(td.tagName === 'TH' ? 'th' : 'td');
  if (base) Object.assign(draft, base);
  for (const name of String(td.getAttribute('class') ?? '').split(/\s+/)) {
    const rule = rules.get(name);
    if (rule) Object.assign(draft, rule);
  }
  applyDeclarations(draft, td.getAttribute('style') ?? '', flavor);
  const color = fontTagColor(td);
  if (color) draft.foreColor = color;
  // The trial writes an explicit font on every pasted cell: its size, the family from the
  // HTML when it has one, the document default otherwise (see `pasteDefault` above).
  draft.font = [
    draft.fontWeight === '700' ? '700' : '',
    draft.fontStyle ?? '',
    `${draft.sizePx ?? pasteDefault.size}px`,
    draft.family ?? pasteDefault.family,
  ]
    .filter(Boolean)
    .join(' ');
  const style = { ...draft };
  delete style.family;
  delete style.sizePx;
  return style;
}
