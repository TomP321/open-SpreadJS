export function wildcardToRegExp(pattern: string): RegExp {
  let source = '^';
  for (let index = 0; index < pattern.length; index++) {
    const char = pattern[index]!;
    if (char === '~') {
      const next = pattern[index + 1];
      if (next !== undefined) {
        source += escapeRegExp(next);
        index++;
      } else source += '~';
    } else if (char === '*') source += '.*';
    else if (char === '?') source += '.';
    else source += escapeRegExp(char);
  }
  source += '$';
  return new RegExp(source, 'i');
}

function escapeRegExp(value: string): string {
  return value.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
}
