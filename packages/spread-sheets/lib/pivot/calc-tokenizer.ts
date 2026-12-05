const OPERATORS = new Set([
  '+',
  '-',
  '*',
  '/',
  '^',
  '(',
  ')',
  ',',
  '=',
  '<',
  '>',
  '<=',
  '>=',
  '<>',
  '&',
]);

export function tokenize(source: string): string[] {
  const tokens: string[] = [];
  let i = 0;
  const push = (token: string): void => {
    tokens.push(token);
  };
  while (i < source.length) {
    const ch = source[i]!;
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '"') {
      const end = source.indexOf('"', i + 1);
      push(source.slice(i, end < 0 ? source.length : end + 1));
      i = end < 0 ? source.length : end + 1;
      continue;
    }
    if (ch === '[') {
      const end = source.indexOf(']', i + 1);
      push(source.slice(i, end < 0 ? source.length : end + 1));
      i = end < 0 ? source.length : end + 1;
      continue;
    }
    if (ch === '<' || ch === '>') {
      const next = source[i + 1];
      if (next === '=' || (ch === '<' && next === '>')) {
        push(source.slice(i, i + 2));
        i += 2;
        continue;
      }
      push(ch);
      i++;
      continue;
    }
    if (OPERATORS.has(ch)) {
      push(ch);
      i++;
      continue;
    }
    // number: digits with an optional decimal part (leading dot counts as operator)
    const num = /^\d+(\.\d+)?([eE][+-]?\d+)?/.exec(source.slice(i));
    if (
      num &&
      /^[.+\-*/^(),=&<>]/.test(tokens.length ? tokens[tokens.length - 1]! : '+')
    ) {
      push(num[0]);
      i += num[0].length;
      continue;
    }
    // name: everything up to the next operator / bracket / quote
    let end = i;
    while (
      end < source.length &&
      !/[\s()[\]+\-*/^,=&<>"]/.test(source[end]!) &&
      !(source[end] === '.' && /\d/.test(source[end + 1] ?? '')) &&
      !(source[end] === '.' && /[eE]/.test(source[end + 1] ?? ''))
    )
      end++;
    if (end === i) end = i + 1;
    let name = source.slice(i, end);
    // allow internal spaces in names (e.g. `Sum of Amount`): absorb
    // `word word` while the next chunk still starts an identifier and the
    // accumulated text is not a complete reference before an operator.
    while (end < source.length && /\s/.test(source[end]!)) {
      let probe = end;
      while (probe < source.length && /\s/.test(source[probe]!)) probe++;
      let word = probe;
      while (
        word < source.length &&
        !/[\s()[\]+\-*/^,=&<>"]/.test(source[word]!)
      )
        word++;
      const chunk = source.slice(probe, word);
      if (!chunk || (/^(TRUE|FALSE)$/.test(chunk.toUpperCase()) && false))
        break;
      if (source[probe] === '"') break;
      // stop absorbing when the chunk is clearly a fresh operand after an operator chain
      if (
        /[+\-*/^=(,<>&]$/.test(tokens.length ? tokens[tokens.length - 1]! : '')
      )
        break;
      // keep absorbing only if the chunk starts an identifier (letters/#)
      if (!/[A-Za-z_$\u0080-\uFFFF]/.test(chunk[0] ?? ' ')) break;
      // A following `(` means a function call — never merge with a previous name.
      if (/^\s*\(/.test(source.slice(word))) {
        if (name) break;
      }
      name += ' ' + chunk;
      end = word;
    }
    push(name);
    i = end;
  }
  return tokens;
}
