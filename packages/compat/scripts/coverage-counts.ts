import type { Entry } from './inventory.ts';
import { descriptorAt, implemented } from './coverage-runtime.ts';
import { countClass } from './coverage-class.ts';

export interface Counts {
  classes: number;
  classTotal: number;
  methods: number;
  methodTotal: number;
  enums: number;
  enumTotal: number;
  declared: number;
  total: number;
}

export function countCoverage(
  GC: object,
  entries: Entry[],
  declared: Map<string, Entry>,
) {
  const namespaces = new Map<string, Counts>();
  const gaps: string[] = [];
  const missing: string[] = [];
  for (const entry of entries) {
    const ns = entry.namespace || 'GC';
    let counts = namespaces.get(ns);
    if (!counts)
      namespaces.set(
        ns,
        (counts = {
          classes: 0,
          classTotal: 0,
          methods: 0,
          methodTotal: 0,
          enums: 0,
          enumTotal: 0,
          declared: 0,
          total: 0,
        }),
      );
    counts.total++;
    const declaration = declared.get(`${entry.kind}:${entry.path}`);
    if (declaration) counts.declared++;
    else missing.push(entry.path);
    const descriptor = descriptorAt(GC, entry.path);
    switch (entry.kind) {
      case 'class':
        countClass(GC, entry, counts, declaration, descriptor, gaps, missing);
        break;
      case 'enum': {
        counts.enumTotal++;
        // Reflection returns an untyped enum object; property comparison below is the coverage check.
        const runtime = descriptor?.value as
          Record<string, unknown> | undefined;
        const correct =
          runtime &&
          Object.entries(entry.values!).every(
            ([key, value]) =>
              runtime[key] === value && declaration?.values?.[key] === value,
          );
        if (correct) counts.enums++;
        else missing.push(`${entry.path} (enum value mismatch)`);
        break;
      }
      case 'function':
        counts.methodTotal++;
        if (implemented(descriptor)) counts.methods++;
        else
          gaps.push(`- \`${entry.path}\`: function throws \`NotImplemented\`.`);
        if (!descriptor) missing.push(`${entry.path} (runtime)`);
        break;
      case 'variable':
        if (!implemented(descriptor))
          gaps.push(
            `- \`${entry.path}\`: property access throws \`NotImplemented\`.`,
          );
        if (!descriptor) missing.push(`${entry.path} (runtime)`);
        break;
    }
  }
  return { namespaces, gaps, missing };
}
