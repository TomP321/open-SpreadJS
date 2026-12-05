import type { FormulaEditor } from './formula-panel.ts';

export function formulaEditorFormat(receiver: FormulaEditor): void {
  const text = receiver.text();
  if (!text.startsWith('=')) return;
  let out = text.slice(1).replace(/\s+/g, ' ');
  out = out
    .replace(/\s*,\s*/g, ',')
    .replace(/\s*\(\s*/g, '(')
    .replace(/\s*\)\s*/g, ')');
  out = out.replace(/\s*([-+*/^&<>=])\s*/g, ' $1 ');
  out = out.replace(/\(\s+/g, '(').replace(/\s+\)/g, ')');
  out = out.replace(/ {2,}/g, ' ');
  const limit = receiver.options.formatWidthLimit;
  if (typeof limit === 'number' && limit > 0) {
    const tabSize =
      typeof receiver.options.tabSize === 'number'
        ? receiver.options.tabSize
        : 4;
    const lines: string[] = [];
    let line = '';
    for (const chunk of out.split(/(?<=[-+*/^&])\s*/)) {
      if (line && (line + chunk).trimEnd().length > limit) {
        lines.push(line.trimEnd());
        line = ' '.repeat(tabSize);
      }
      line += chunk;
    }
    lines.push(line.trimEnd());
    out = lines.join('\n');
  }
  receiver.text('=' + out.trim());
}
