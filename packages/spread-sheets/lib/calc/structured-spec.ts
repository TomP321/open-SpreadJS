import type { CalcEngine } from './engine.ts';

export function parseStructuredSpec(engine: CalcEngine, spec: string): { special: string[]; columns: string[]; columnRange: [string, string] | null; thisRow: boolean } {
    let text = spec.trim();
    if (text.startsWith('[') && text.endsWith(']')) text = text.slice(1, -1);
    const special: string[] = [];
    const columns: string[] = [];
    let columnRange: [string, string] | null = null;
    let thisRow = false;
    // Split on top-level "],[" boundaries.
    const parts: string[] = [];
    let buffer = '';
    let depth = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text[i]!;
      if (char === '[') depth++;
      else if (char === ']') depth--;
      if (char === ',' && depth === 0) {
        parts.push(buffer);
        buffer = '';
      } else buffer += char;
    }
    parts.push(buffer);
    for (const raw of parts) {
      let part = raw.trim();
      if (part.startsWith('[') && part.endsWith(']')) part = part.slice(1, -1).trim();
      if (!part) continue;
      if (part.startsWith('@')) {
        thisRow = true;
        const name = part.slice(1).replace(/^\[|\]$/g, '');
        if (name) columns.push(name);
        continue;
      }
      if (part.startsWith('#')) {
        special.push(part.toLowerCase());
        continue;
      }
      if (part.includes(']:[')) {
        const [left, right] = part.split(']:[');
        columnRange = [left.replace(/^\[|\]$/g, ''), right.replace(/^\[|\]$/g, '')];
        continue;
      }
      const name = part.replace(/^\[|\]$/g, '');
      if (name) columns.push(name);
    }
    return { special, columns, columnRange, thisRow };
}
