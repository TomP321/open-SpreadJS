import { raise } from '../evaluate.ts';
import { ErrorCode } from '../values.ts';

export function substitute(
  text: string,
  oldText: string,
  newText: string,
  instance?: number,
): string {
  if (oldText === '') return text;
  if (instance === undefined) return text.split(oldText).join(newText);
  if (instance < 1) raise(ErrorCode.value);
  let count = 0;
  let index = 0;
  let result = '';
  while (index < text.length) {
    const found = text.indexOf(oldText, index);
    if (found < 0) break;
    count++;
    if (count === instance)
      return (
        result +
        text.slice(index, found) +
        newText +
        text.slice(found + oldText.length)
      );
    result += text.slice(index, found) + oldText;
    index = found + oldText.length;
  }
  return text;
}

function wildcardRegExp(pattern: string): RegExp {
  let source = '';
  for (let index = 0; index < pattern.length; index++) {
    const char = pattern[index]!;
    switch (true) {
      case char === '~' && index + 1 < pattern.length:
        source += escape(pattern[++index]!);
        break;
      case char === '*':
        source += '[\\s\\S]*';
        break;
      case char === '?':
        source += '[\\s\\S]';
        break;
      default:
        source += escape(char);
    }
  }
  return new RegExp(source, 'i');
}
function escape(value: string): string {
  return value.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
}

export function searchText(
  haystack: string,
  needle: string,
  start: number,
  wildcard: boolean,
): number {
  if (start < 1 || start > haystack.length + 1) return -1;
  if (!wildcard) {
    const found = haystack.indexOf(needle, start - 1);
    return found < 0 ? -1 : found + 1;
  }
  const regexp = new RegExp(`(?:${wildcardRegExp(needle).source})`, 'gi');
  regexp.lastIndex = start - 1;
  const match = regexp.exec(haystack);
  return match ? match.index + 1 : -1;
}
