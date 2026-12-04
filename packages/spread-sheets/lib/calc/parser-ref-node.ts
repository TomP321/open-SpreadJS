import type { Token } from './lexer.ts';
import type { RefNode } from './ast.ts';

export function refNode(token: Token): RefNode {
  const direct = token.value as RefNode | undefined;
  if (direct && (direct as { kind?: string }).kind === 'ref') return direct;
  if (token.type === 'colrange') {
    const value = token.value as {
      c1: number;
      c2: number;
      rel1?: boolean;
      rel2?: boolean;
      abs1: boolean;
      abs2: boolean;
      rc?: boolean;
    };
    return {
      kind: 'ref',
      r1: 0,
      c1: value.c1,
      r2: 0,
      c2: value.c2,
      r1Rel: false,
      c1Rel: value.rc ? Boolean(value.rel1) : !value.abs1,
      r2Rel: false,
      c2Rel: value.rc ? Boolean(value.rel2) : !value.abs2,
      r1Abs: false,
      c1Abs: value.abs1,
      r2Abs: false,
      c2Abs: value.abs2,
      wholeCol: true,
      r1c1: Boolean(value.rc),
    };
  }
  if (token.type === 'rowrange') {
    const value = token.value as {
      r1: number;
      r2: number;
      rel1?: boolean;
      rel2?: boolean;
      abs1: boolean;
      abs2: boolean;
      rc?: boolean;
    };
    return {
      kind: 'ref',
      r1: value.r1,
      c1: 0,
      r2: value.r2,
      c2: 0,
      r1Rel: value.rc ? Boolean(value.rel1) : !value.abs1,
      c1Rel: false,
      r2Rel: value.rc ? Boolean(value.rel2) : !value.abs2,
      c2Rel: false,
      r1Abs: value.abs1,
      c1Abs: false,
      r2Abs: value.abs2,
      c2Abs: false,
      wholeRow: true,
      r1c1: Boolean(value.rc),
    };
  }
  const value = token.value as RefNode & { relRow?: boolean; relCol?: boolean };
  value.kind = 'ref';
  return value;
}
