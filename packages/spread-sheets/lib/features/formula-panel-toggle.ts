import { tokenize } from './formula-panel-references.ts';
import type { FormulaEditor } from './formula-panel.ts';

export function formulaEditorToggleReferences(receiver: FormulaEditor): void {
  const text = receiver.text();
  const absolute = /\$/.test(text);
  receiver.text(
    tokenize(text)
      .map((part) => {
        if (!part.refs.length) return part.rest;
        return part.refs
          .map((ref) =>
            absolute
              ? ref.replace(/\$/g, '')
              : ref
                  .split(':')
                  .map((half) => {
                    const m =
                      /^((?:'[^']*'|[A-Za-z_][\w.]*)!)?([A-Za-z]{1,3})(\d+)$/.exec(
                        half,
                      );
                    return m ? `${m[1] ?? ''}$${m[2]}$${m[3]}` : half;
                  })
                  .join(':'),
          )
          .join('');
      })
      .join(''),
  );
}
