import type { DesignerApi as Designer } from '../designer-api.ts';
import type { DefinedNameEntry } from '../defined-names.ts';
import { resolveText } from '../resolve.ts';

export interface NameSort {
  key: string;
  direction: number;
}

export interface NameColumn {
  key: keyof DefinedNameEntry & string;
  label: string;
  text: (entry: DefinedNameEntry) => string;
}

export function nameManagerText(
  designer: Designer,
  key: string,
  fallback: string,
): string {
  return resolveText(`\${res.dialogs.${key}}`, designer.resources) || fallback;
}

export function nameManagerColumns(
  designer: Designer,
  valueOf: (entry: DefinedNameEntry) => string,
): NameColumn[] {
  return [
    {
      key: 'name',
      label: nameManagerText(designer, 'name', 'Name'),
      text: (entry) => entry.name,
    },
    {
      key: 'value',
      label: nameManagerText(designer, 'value', 'Value'),
      text: valueOf,
    },
    {
      key: 'refersTo',
      label: nameManagerText(designer, 'refersTo', 'Refers To'),
      text: (entry) => entry.refersTo,
    },
    {
      key: 'scope',
      label: nameManagerText(designer, 'scope', 'Scope'),
      text: (entry) => entry.scope,
    },
    {
      key: 'comment',
      label: nameManagerText(designer, 'comment', 'Comment'),
      text: (entry) => entry.comment,
    },
  ];
}
