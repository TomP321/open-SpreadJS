import type { CalcFunction } from '../calc/functions-api.ts';
import type { SparklineExObject } from './sparkline-ex-types.ts';
import type { JsonRecord } from '../serialization.ts';
/** A SparklineEx registration as seen by the calc engine. */
export interface SparklineFunctionEntry extends CalcFunction {
  sparkline: SparklineExObject;
}

const registeredSparklines = new WeakMap<object, SparklineExObject[]>();
function sparklineKeys(sparkline: SparklineExObject): string[] {
  return [sparkline.name(), sparkline.typeName].filter((key): key is string =>
    Boolean(key),
  );
}
export function addSparklineExTo(
  owner: object,
  sparklineEx: SparklineExObject,
): void {
  const list = registeredSparklines.get(owner) ?? [];
  registeredSparklines.set(owner, list);
  const same = list.findIndex((item) => item === sparklineEx);
  if (same >= 0) list.splice(same, 1);
  list.push(sparklineEx);
}
export function removeSparklineExFrom(
  owner: object,
  name: string,
): SparklineExObject[] {
  const list = registeredSparklines.get(owner);
  if (!list) return [];
  const key = String(name);
  const removed = list.filter((item) => sparklineKeys(item).includes(key));
  if (removed.length)
    registeredSparklines.set(
      owner,
      list.filter((item) => !removed.includes(item)),
    );
  return removed;
}
export function registeredSparklineExs(owner: object): SparklineExObject[] {
  return [...(registeredSparklines.get(owner) ?? [])];
}
/** The registered sparkline whose formula function paints this cell value. */
export function registeredSparklineFor(
  owner: object,
  formulaName: string,
): SparklineExObject | undefined {
  return (registeredSparklines.get(owner) ?? []).find(
    (item) => item.name() === formulaName,
  );
}
/** Only instances carrying a `typeName` are serialized (trial behaviour). */
export function serializedSparklineExs(owner: object): JsonRecord[] {
  return registeredSparklineExs(owner)
    .filter((item) => Boolean(item.typeName))
    .map((item) => item.toJSON());
}

/** The workbook-registered SparklineEx painting this formula value (custom subclasses). */
export function workbookSparklineOf(
  sheet: unknown,
  formulaName: string,
): SparklineExObject | undefined {
  // Sheet and parent may be custom hosts; keep the optional structural hooks.
  const workbook = (
    sheet as {
      getParent?: () =>
        | { _sparklineFor?: (name: string) => SparklineExObject | undefined }
        | undefined;
    }
  )?.getParent?.();
  return workbook?._sparklineFor?.(formulaName);
}
