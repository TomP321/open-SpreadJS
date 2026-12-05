import type { DraftStyle, RuleMap } from './paste-excel-types.ts';
import { applyDeclarations } from './paste-excel-declarations.ts';

/** CSS of the pasted document → class rules (`.xl66 { … }`) and element rules (`td { … }`). */
export function styleRules(
  doc: Document,
  flavor: boolean,
): { classes: RuleMap; elements: Map<string, DraftStyle> } {
  const rules: RuleMap = new Map();
  const elements = new Map<string, DraftStyle>();
  for (const style of doc.querySelectorAll('style')) {
    const css = style.textContent ?? '';
    for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const declarations = match[2];
      for (const selector of match[1].split(',')) {
        const trimmed = selector.trim();
        const name = trimmed.replace(/^\./, '');
        if (!/^[\w-]+$/.test(name)) continue; // composite/pseudo selectors carry nothing we support
        const draft: DraftStyle = {};
        applyDeclarations(draft, declarations, flavor);
        if (trimmed.startsWith('.')) {
          rules.set(name, Object.assign(rules.get(name) ?? {}, draft));
        } else {
          // TASK 156 item 6 (`.probe/t156/ui-paste.mjs`): the trial applies the document's `td {}`
          // element rule to every cell — the font (11pt Calibri) arrives from there, while its
          // unquoted `mso-number-format:General` does NOT become a formatter (measured: a td-rule
          // cell keeps an empty formatter).
          delete draft.formatter;
          const key = name.toLowerCase();
          elements.set(key, Object.assign(elements.get(key) ?? {}, draft));
        }
      }
    }
  }
  return { classes: rules, elements };
}
