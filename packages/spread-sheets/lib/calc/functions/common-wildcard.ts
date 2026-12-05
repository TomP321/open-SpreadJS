export function wildcardToRegExp(pattern: string): RegExp {
  let source = '^';
  for (let index = 0; index < pattern.length; index++) {
    const char = pattern[index]!;
    switch (char) {
      case '~': {
        const next = pattern[index + 1];
        if (next !== undefined) {
          source += escapeRegExp(next);
          index++;
        } else source += '~';
        break;
      }
      case '*':
        source += '.*';
        break;
      case '?':
        source += '.';
        break;
      default:
        source += escapeRegExp(char);
    }
  }
  source += '$';
  return new RegExp(source, 'i');
}

function escapeRegExp(value: string): string {
  return value.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
}
