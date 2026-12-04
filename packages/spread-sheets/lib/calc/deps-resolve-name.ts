import type { CalcEngine } from './engine.ts';
import type { Worksheet } from '../worksheet.ts';
import type { AstNode } from './parser.ts';
import { parseFormula } from './parser.ts';

export function resolveName(engine: CalcEngine, name: string, sheet: Worksheet): { ast: AstNode; baseRow: number; baseCol: number } | undefined {
    if (engine.nameDepth > 32) return undefined;
    const info = sheet.getCustomName(name) ?? engine.workbook.getCustomName(name);
    if (!info) return undefined;
    // TASK 105: `getExpression` now answers the public Expression object; the
    // engine works from the name's formula text (A1 style, no leading `=`).
    const text = info._formulaText() || String(info.getExpression() ?? '');
    const r1c1 = engine.isR1C1();
    const cacheKey = name.toLowerCase();
    let cached = engine.nameCache.get(cacheKey);
    if (!cached || cached.text !== text || cached.r1c1 !== r1c1) {
      try {
        const ast = parseFormula(text, { r1c1 });
        cached = { text, r1c1, ast };
        engine.nameCache.set(cacheKey, cached);
      } catch {
        return undefined;
      }
    }
    return { ast: cached.ast, baseRow: info.getRow(), baseCol: info.getColumn() };
}
