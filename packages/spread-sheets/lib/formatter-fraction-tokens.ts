/** Split a format section into quote/bracket/escape-aware tokens (TASK 155 item 5). */
export interface FormatToken {
  k: 'q' | 'dig' | 'sp' | 'slash' | 'lit' | 'comma';
  n: number;
  s: string;
}
export function sectionTokens(section: string): FormatToken[] {
  const toks: FormatToken[] = [];
  let i = 0;
  while (i < section.length) {
    const ch = section[i];
    if (ch === '"') {
      let k = i + 1;
      let s = '';
      while (k < section.length) {
        if (section[k] === '"' && section[k + 1] === '"') {
          s += '"';
          k += 2;
          continue;
        }
        if (section[k] === '"') break;
        s += section[k];
        k++;
      }
      toks.push({ k: 'lit', n: 1, s });
      i = k + 1;
      continue;
    }
    if (ch === '\\') {
      toks.push({ k: 'lit', n: 1, s: section[i + 1] ?? '' });
      i += 2;
      continue;
    }
    if (ch === '[') {
      const end = section.indexOf(']', i);
      toks.push({
        k: 'lit',
        n: 1,
        s: section.slice(i, end < 0 ? section.length : end + 1),
      });
      i = end < 0 ? section.length : end + 1;
      continue;
    }
    if (ch === '_') {
      toks.push({ k: 'lit', n: 1, s: ' ' });
      i += 2;
      continue;
    }
    if (ch === '?') {
      let j = i;
      while (section[j] === '?') j++;
      toks.push({ k: 'q', n: j - i, s: section.slice(i, j) });
      i = j;
      continue;
    }
    if (ch === '#' || ch === '0') {
      toks.push({ k: 'dig', n: 1, s: ch });
      i++;
      continue;
    }
    if (ch === ' ') {
      toks.push({ k: 'sp', n: 1, s: ' ' });
      i++;
      continue;
    }
    if (ch === '/') {
      toks.push({ k: 'slash', n: 1, s: '/' });
      i++;
      continue;
    }
    if (ch === ',') {
      toks.push({ k: 'comma', n: 1, s: ',' });
      i++;
      continue;
    }
    toks.push({ k: 'lit', n: 1, s: ch });
    i++;
  }
  return toks;
}
