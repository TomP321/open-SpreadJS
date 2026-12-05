import { formatSheetName, type LexOptions } from './lexer.ts';
import type { LanguagePackage } from './language-packages.ts';
import type { AstNode } from './ast.ts';
import { renderRef } from './parser-render-ref.ts';

export function astToText(node: AstNode, options: LexOptions = {}): string {
  return render(node, options);
}

/** Canonical number literal -> the culture's decimal form (`1.5` -> `1,5`); no-op for '.' cultures. */
function localizeNumberRaw(
  raw: string,
  language: LanguagePackage | undefined,
): string {
  if (!language || language.numberDecimalSeparator === '.') return raw;
  const fixed = /^\.\d/.test(raw) ? `0${raw}` : raw;
  return fixed.replace('.', language.numberDecimalSeparator);
}

function render(node: AstNode, options: LexOptions): string {
  const language = options.language;
  const separator = language?.listSeparator ?? ',';
  switch (node.kind) {
    case 'number':
      return localizeNumberRaw(node.raw, language);
    case 'string':
      return `"${node.value.replace(/"/g, '""')}"`;
    case 'boolean':
      if (language)
        return node.value ? language.trueValue : language.falseValue;
      return node.value ? 'TRUE' : 'FALSE';
    case 'error':
      return node.value;
    case 'missing':
      return '';
    case 'name':
      return node.sheet
        ? `${formatSheetName(node.sheet)}!${node.name}`
        : node.name;
    case 'ref':
      return renderRef(node, options);
    case 'range':
      return `${render(node.start, options)}:${render(node.end, options)}`;
    case 'union':
      return node.parts.map((part) => render(part, options)).join(separator);
    case 'intersect':
      return `${render(node.left, options)} ${render(node.right, options)}`;
    case 'binary':
      return `${render(node.left, options)}${node.op}${render(node.right, options)}`;
    case 'unary':
      return `${node.op}${render(node.operand, options)}`;
    case 'percent':
      return `${render(node.operand, options)}%`;
    case 'paren':
      return `(${render(node.inner, options)})`;
    case 'function': {
      const name = language?.englishToFunction(node.name) ?? node.name;
      return `${name}(${node.args.map((arg) => render(arg, options)).join(separator)})`;
    }
    case 'array': {
      const element = language?.arrayListSeparator ?? ',';
      const row = language?.arrayGroupSeparator ?? ';';
      return `{${node.rows.map((r) => r.map((value) => render(value, options)).join(element)).join(row)}}`;
    }
    case 'spill':
      return `${render(node.ref, options)}#`;
    case 'structured': {
      let spec = node.spec;
      const thisRow = /^\[\[#This Row\],\[([^\]]+)\]\]$/i.exec(spec);
      if (thisRow) spec = `[@${thisRow[1]}]`;
      return `${node.table}${spec}`;
    }
    case 'call':
      return `${render(node.callee, options)}(${node.args.map((arg) => render(arg, options)).join(separator)})`;
  }
}
