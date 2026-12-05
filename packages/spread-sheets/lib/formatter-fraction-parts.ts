import { sectionTokens } from './formatter-fraction-tokens.ts';
import type { FormatToken } from './formatter-fraction-tokens.ts';

function denominatorDigits(count: number, token: FormatToken): number {
  return count + (token.k === 'q' ? token.n : 1);
}

/** The `?`-fraction structure of a section, or null when the section is not a pure fraction code. */
export function fractionParts(section: string): {
  groups: number[];
  placeholder: boolean;
  numDigits: number;
  denDigits: number;
  fixedDen: number;
  tail: string;
} | null {
  if (/,/.test(section)) return null;
  const toks = sectionTokens(section);
  const slash = toks.findIndex((t) => t.k === 'slash');
  if (slash < 0 || !toks.some((t) => t.k === 'q')) return null;
  let a = slash - 1;
  const numToks: FormatToken[] = [];
  while (a >= 0 && (toks[a].k === 'q' || toks[a].k === 'dig')) {
    numToks.unshift(toks[a]);
    a--;
  }
  if (!numToks.length) return null;
  const intRaw = toks.slice(0, a + 1);
  if (intRaw.some((t) => t.k === 'lit' || t.k === 'comma')) return null;
  const groups: number[] = [];
  const groupKinds: string[] = [];
  let cur = 0;
  let curKind = 'dig';
  for (const t of intRaw) {
    if (t.k === 'sp') {
      if (cur) {
        groups.push(cur);
        groupKinds.push(curKind);
      }
      cur = 0;
      curKind = 'dig';
    } else {
      if (t.k === 'q') curKind = 'q';
      cur += t.k === 'q' ? t.n : 1;
    }
  }
  if (cur) {
    groups.push(cur);
    groupKinds.push(curKind);
  }
  let c = slash + 1;
  while (toks[c] && toks[c].k === 'sp') c++;
  const denToks: FormatToken[] = [];
  while (c < toks.length && (toks[c].k === 'q' || toks[c].k === 'dig')) {
    denToks.push(toks[c]);
    c++;
  }
  // A denominator written as plain digits (`# ?/8`, `# ?/4`) is FIXED: the literal digits belong to
  // the field, not to the trailing text, and the trial keeps such a fraction unreduced
  // (`# ?/4` on 1.5 renders "1 2/4", on 2.5 "2 2/4" — TASK 155 item 5).
  let fixedDigits = '';
  if (!denToks.some((t) => t.k === 'q')) {
    while (
      c < toks.length &&
      toks[c].k === 'lit' &&
      /^[0-9]+$/.test(toks[c].s)
    ) {
      fixedDigits += toks[c].s;
      c++;
    }
  }
  if (!denToks.length && !fixedDigits) return null;
  const tailToks = toks.slice(c);
  if (tailToks.some((t) => t.k !== 'lit')) return null;
  return {
    groups,
    placeholder: groupKinds[0] === 'q',
    numDigits: numToks.reduce((n, t) => n + (t.k === 'q' ? t.n : 1), 0),
    denDigits: denToks.length
      ? denToks.reduce(denominatorDigits, 0)
      : fixedDigits.length,
    fixedDen: denToks.length ? 0 : Number(fixedDigits),
    tail: tailToks.map((t) => t.s).join(''),
  };
}
