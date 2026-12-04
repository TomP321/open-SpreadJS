/**
 * Blank out the quoted, escaped and bracketed runs of a format code (every masked character keeps
 * its slot), so a token search only ever sees real format tokens.
 */
export function tokenMask(code: string): string {
  let out = '';
  let quoted = false,
    escaped = false,
    bracket = false;
  for (const char of code) {
    if (escaped) {
      escaped = false;
      out += '!';
      continue;
    }
    if (char === '\\') {
      escaped = true;
      out += '\\';
      continue;
    }
    if (quoted) {
      if (char === '"') quoted = false;
      out += '!';
      continue;
    }
    if (char === '"') {
      quoted = true;
      out += '!';
      continue;
    }
    if (bracket) {
      if (char === ']') bracket = false;
      out += '!';
      continue;
    }
    if (char === '[') {
      bracket = true;
      out += '!';
      continue;
    }
    out += char;
  }
  return out;
}
