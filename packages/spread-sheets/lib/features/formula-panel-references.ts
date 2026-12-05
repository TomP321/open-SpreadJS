/** Split a formula string into reference-ish and literal tokens for rewrites. */
export function tokenize(text: string): { refs: string[]; rest: string }[] {
  const parts: { refs: string[]; rest: string }[] = [];
  const pattern =
    /(?:'[^']*'!|[A-Za-z_][\w.]*!)?\$?[A-Za-z]{1,3}\$?\d+(?::\$?[A-Za-z]{1,3}\$?\d+)?|\$?[A-Za-z]{1,3}\$?\d+/g;
  let index = 0;
  for (const match of text.matchAll(pattern)) {
    if ((match.index ?? 0) > index)
      parts.push({ refs: [], rest: text.slice(index, match.index) });
    parts.push({ refs: [match[0]], rest: '' });
    index = (match.index ?? 0) + match[0].length;
  }
  if (index < text.length) parts.push({ refs: [], rest: text.slice(index) });
  return parts;
}
