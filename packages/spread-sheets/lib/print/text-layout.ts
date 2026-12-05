import type { PrintTargetContext } from './target-context.ts';

export function measureLineHeight(ctx: PrintTargetContext): number {
  const match = /([\d.]+)px/.exec(ctx.font);
  return Math.ceil((match ? Number(match[1]) : 14) * 1.2);
}

export function scaleFont(font: string, scale: number): string {
  return font.replace(
    /([\d.]+)(px|pt)/,
    (_, size: string, unit: string) =>
      `${(Number(size) * (unit === 'pt' ? 4 / 3 : 1) * scale).toFixed(4)}px`,
  );
}

export function wrapText(
  ctx: PrintTargetContext,
  text: string,
  width: number,
): string[] {
  const result: string[] = [];
  for (const paragraph of String(text).split('\n')) {
    let line = '';
    for (const token of paragraph.match(/\S+\s*|\s+/g) ?? ['']) {
      const trimmed = token.trimEnd();
      const spaces = token.slice(trimmed.length);
      if (line && ctx.measureText(line + trimmed).width > width) {
        result.push(line.trimEnd());
        line = '';
      }
      if (!line && trimmed && ctx.measureText(trimmed).width > width) {
        // A single word wider than the line breaks mid-word, per character
        // (TASK 117 probe `g7e.pdf`: 60 `W` print as 8-character lines).
        let part = '';
        for (const ch of trimmed) {
          if (part && ctx.measureText(part + ch).width > width) {
            result.push(part);
            part = '';
          }
          part += ch;
        }
        line = part + spaces;
        continue;
      }
      line += token;
    }
    result.push(line.trimEnd());
  }
  return result;
}
