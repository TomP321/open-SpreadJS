import type { Spec } from './builders.ts';
import { chartCommandSpecs } from './chart-specs.ts';
import { sparklineCommandSpecs } from './sparkline-specs.ts';
import { tableCommandSpecs } from './table-specs.ts';

/** Command specs merged into the designer's default command map. */
export const contextualCommandSpecs: Record<string, Spec> = {
  ...tableCommandSpecs,
  ...chartCommandSpecs,
  ...sparklineCommandSpecs,
};
