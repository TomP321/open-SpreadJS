import {
  functionCanonicalName,
  functionListSeparator,
  identifierCharClass,
} from './formula-hint-language.ts';

/** Find the innermost open function call, ignoring commas inside strings and nested expressions. */
export function activeFormulaCall(
  text: string,
  caret: number,
): { name: string; argument: number } | undefined {
  const stack: { name?: string; argument: number; delimiter: string }[] = [];
  const before = text.slice(0, caret);
  const separator = functionListSeparator();
  let quote = '';
  for (let index = 0; index < before.length; index++) {
    const char = before[index];
    if (quote) {
      if (char === quote) {
        if (before[index + 1] === quote) index++;
        else quote = '';
      }
      continue;
    }
    switch (char) {
      case '"':
      case "'":
        quote = char;
        break;
      case '(':
      case '{':
      case '[': {
        const match =
          char === '('
            ? new RegExp(`(${identifierCharClass})\\s*$`).exec(
                before.slice(0, index),
              )
            : null;
        stack.push({
          name: match?.[1].toUpperCase(),
          argument: 0,
          delimiter: char,
        });
        if (match)
          stack[stack.length - 1]!.name = functionCanonicalName(
            match[1]!.toUpperCase(),
          );
        break;
      }
      case ')':
      case '}':
      case ']': {
        let opening = '[';
        if (char === ')') opening = '(';
        else if (char === '}') opening = '{';
        if (stack.at(-1)?.delimiter === opening) stack.pop();
        break;
      }
      default:
        if ((char === ',' || char === separator) && stack.length)
          stack[stack.length - 1].argument++;
    }
  }
  const call = [...stack].reverse().find((entry) => entry.name);
  return call?.name ? { name: call.name, argument: call.argument } : undefined;
}
