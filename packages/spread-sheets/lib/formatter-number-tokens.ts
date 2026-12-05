export interface Tok {
  k: 'lit' | 'dig' | 'comma' | 'dot';
  s: string;
  d?: '#' | '0';
  at: number;
}

export function numberSectionTokens(section: string): Tok[] {
  const toks: Tok[] = [];
  let lit = '';
  let litStart = 0;
  const flush = () => {
    if (lit) {
      toks.push({ k: 'lit', s: lit, at: litStart });
      lit = '';
    }
  };
  for (let i = 0; i < section.length; i++) {
    const ch = section[i];
    if (ch === '"') {
      if (!lit) litStart = i;
      let k = i + 1;
      while (k < section.length) {
        if (section[k] === '"' && section[k + 1] === '"') {
          k += 2;
          continue;
        }
        if (section[k] === '"') break;
        k++;
      }
      lit += section.slice(i, Math.min(k + 1, section.length));
      i = k;
      continue;
    }
    if (ch === '\\') {
      if (!lit) litStart = i;
      lit += section.slice(i, i + 2);
      i++;
      continue;
    }
    if (ch === '[') {
      const end = section.indexOf(']', i);
      if (end >= 0) {
        if (!lit) litStart = i;
        lit += section.slice(i, end + 1);
        i = end;
        continue;
      }
    }
    if (ch === '_') {
      if (!lit) litStart = i;
      lit += section.slice(i, i + 2);
      i++;
      continue;
    }
    if (ch === '.') {
      flush();
      toks.push({ k: 'dot', s: '.', at: i });
      continue;
    }
    if (ch === ',') {
      flush();
      toks.push({ k: 'comma', s: ',', at: i });
      continue;
    }
    if (ch === '#' || ch === '0') {
      flush();
      toks.push({ k: 'dig', s: ch, d: ch, at: i });
      continue;
    }
    if (!lit) litStart = i;
    lit += ch;
  }
  flush();
  return toks;
}
