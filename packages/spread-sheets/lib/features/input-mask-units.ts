import { patterns } from './input-mask-registry.ts';

interface Unit {
  literal?: string;
  alternatives?: string[];
  test?: RegExp;
  transform?: 'upper' | 'lower';
  min: number;
  max: number;
}

export function units(input: string): Unit[] {
  let pattern = input;
  for (let depth = 0; depth < 16; depth++) {
    let next = pattern;
    for (const [name, replacement] of patterns)
      if (replacement !== null) next = next.replaceAll(name, replacement);
    if (next === pattern) break;
    pattern = next;
    if (depth === 15) throw new Error('Parse Unknown Pattern Failure');
  }
  const result: Unit[] = [];
  patternUnits: for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    let unit: Unit;
    switch (true) {
      case ch === '\\':
        if (++i >= pattern.length) break patternUnits;
        unit = { literal: pattern[i], min: 1, max: 1 };
        break;
      case 'a0<>#'.includes(ch): {
        let test: RegExp;
        if (ch === '0') test = /[0-9]/;
        else if (ch === '#') test = /[\s\S]/;
        else test = /[\p{L}]/u;
        let transform: Unit['transform'];
        if (ch === '>') transform = 'upper';
        else if (ch === '<') transform = 'lower';
        unit = { test, transform, min: 1, max: 1 };
        break;
      }
      case ch === '[': {
        let end = i + 1;
        while (
          end < pattern.length &&
          (pattern[end] !== ']' || pattern[end - 1] === '\\')
        )
          end++;
        if (end === pattern.length)
          throw new Error('Parse Unknown Pattern Failure');
        const raw = pattern.slice(i + 1, end),
          chars = raw
            .replace(/a/g, '\\p{L}')
            .replace(/0/g, '0-9')
            .replace(/[<>]/g, '\\p{L}');
        const test = new RegExp(`[${chars}]`, 'u');
        let transform: Unit['transform'];
        if (raw.includes('>')) transform = 'upper';
        else if (raw.includes('<')) transform = 'lower';
        unit = { test, transform, min: 1, max: 1 };
        i = end;
        break;
      }
      case ch === '(': {
        const end = pattern.indexOf(')', i + 1);
        if (end < 0) throw new Error('Parse Unknown Pattern Failure');
        unit = {
          alternatives: pattern.slice(i + 1, end).split('|'),
          min: 1,
          max: 1,
        };
        i = end;
        break;
      }
      case '{}])'.includes(ch):
        throw new Error('Parse Unknown Pattern Failure');
      default:
        unit = { literal: ch, min: 1, max: 1 };
    }
    if (pattern[i + 1] === '{') {
      const match = /^\{(\d*)(,?)(\d*)\}/.exec(pattern.slice(i + 1));
      if (!match || (!match[1] && !match[3]))
        throw new Error('Parse Unknown Pattern Failure');
      unit.min = Number(match[1] || 0);
      if (match[2]) unit.max = match[3] ? Number(match[3]) : 2147483648;
      else unit.max = unit.min;
      if (unit.min > unit.max) throw new Error('Parse Unknown Pattern Failure');
      i += match[0].length;
    }
    result.push(unit);
  }
  return result;
}
