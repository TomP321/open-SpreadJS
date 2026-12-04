import { functionCanonicalName, functionListSeparator, identifierCharClass } from './formula-hint-language.ts';

/** Find the innermost open function call, ignoring commas inside strings and nested expressions. */
export function activeFormulaCall(text: string, caret: number): { name: string; argument: number } | undefined {
  const stack: { name?: string; argument: number; delimiter: string }[] = [];
  const before = text.slice(0, caret);
  const separator = functionListSeparator();
  let quote = '';
  for (let i = 0; i < before.length; i++) {
    const char = before[i];
    if (quote) {
      if (char === quote) { if (before[i + 1] === quote) i++; else quote = ''; }
    } else if (char === '"' || char === "'") quote = char;
    else if (char === '(' || char === '{' || char === '[') {
      const match = char === '(' ? new RegExp(`(${identifierCharClass})\\s*$`).exec(before.slice(0, i)) : null;
      stack.push({ name: match?.[1].toUpperCase(), argument: 0, delimiter: char });
      if (match) stack[stack.length - 1]!.name = functionCanonicalName(match[1]!.toUpperCase());
    } else if (char === ')' || char === '}' || char === ']') {
      const opening = char === ')' ? '(' : char === '}' ? '{' : '[';
      if (stack.at(-1)?.delimiter === opening) stack.pop();
    } else if ((char === ',' || char === separator) && stack.length) stack[stack.length - 1].argument++;
  }
  const call = [...stack].reverse().find(entry => entry.name);
  return call?.name ? { name: call.name, argument: call.argument } : undefined;
}
