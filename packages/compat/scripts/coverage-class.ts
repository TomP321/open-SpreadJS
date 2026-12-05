import type { Entry } from './inventory.ts';
import type { Counts } from './coverage-counts.ts';
import { constructible, implemented } from './coverage-runtime.ts';
import { getConstructorArgs } from './coverage-fixtures.ts';

export function countClass(
  GC: object,
  entry: Entry,
  counts: Counts,
  declaration: Entry | undefined,
  descriptor: PropertyDescriptor | undefined,
  gaps: string[],
  missing: string[],
): void {
  counts.classTotal++;
  if (implemented(descriptor) && constructible(descriptor?.value))
    counts.classes++;
  else
    gaps.push(
      `- \`${entry.path}\`: constructor is unavailable or marked \`NotImplemented\`.`,
    );
  // The reflected descriptor has no constructor signature; constructibility is checked separately.
  const ctor = descriptor?.value as
    ({ prototype?: object } & (new (...args: unknown[]) => object)) | undefined;
  const constructorArgs = getConstructorArgs(GC, entry);
  let instance: object | undefined;
  if (implemented(descriptor) && constructible(ctor) && ctor) {
    try {
      instance = new ctor(...constructorArgs);
    } catch {
      instance = undefined;
    } // member counting falls back to the prototype below
  }
  const unsupported: string[] = [];
  const seen = new Set<string>();
  for (const member of entry.members) {
    const key = `${member.kind}:${member.name}`;
    if (member.kind === 'ctor' || seen.has(key)) continue;
    seen.add(key);
    const isMethod = member.declarationKind === 'MethodDeclaration';
    const target = member.kind === 'static' ? ctor : ctor?.prototype;
    const memberDescriptor =
      (member.kind !== 'static' &&
        instance &&
        Object.getOwnPropertyDescriptor(instance, member.name)) ||
      (target && Object.getOwnPropertyDescriptor(target, member.name));
    const available = implemented(memberDescriptor);
    if (isMethod) {
      counts.methodTotal++;
      if (available) counts.methods++;
    }
    if (!available)
      unsupported.push(
        `${member.kind === 'static' ? 'static ' : ''}${member.name}`,
      );
    if (!memberDescriptor)
      missing.push(`${entry.path}.${member.name} (runtime)`);
    if (
      !declaration?.members.some(
        (m) => m.name === member.name && m.kind === member.kind,
      )
    )
      missing.push(`${entry.path}.${member.name} (declaration)`);
  }
  if (unsupported.length)
    gaps.push(
      `- \`${entry.path}\` unsupported or add-on-only members: ${unsupported.map((m) => `\`${m}\``).join(', ')}.`,
    );
}
