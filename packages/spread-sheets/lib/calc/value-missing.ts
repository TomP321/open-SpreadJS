/** Sentinel for an omitted function argument. */
export class MissingValue {
  private static singleton: MissingValue | undefined;
  private constructor() {}
  static get instance(): MissingValue {
    return (MissingValue.singleton ??= new MissingValue());
  }
}

export const MISSING = MissingValue.instance;

export type Missing = MissingValue;

export function isMissing(value: unknown): value is MissingValue {
  return value instanceof MissingValue;
}
