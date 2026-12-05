import { GC as ApiEnums } from '../generated/enums.ts';

/** Public `AutoShapeType` enum (shared with the generated API surface). */
export const AutoShapeType = ApiEnums.Spread.Sheets.Shapes.AutoShapeType;

/** Preset name of an AutoShapeType value; unknown values fall back to a rectangle. */
// The enum keys are filtered at runtime; Object.keys itself widens them to string.
export const autoShapeTypeName = (type: number): string =>
  Object.keys(AutoShapeType).find(
    (key) =>
      !/^\d+$/.test(key) &&
      AutoShapeType[key as keyof typeof AutoShapeType] === type,
  ) ?? 'rectangle';
