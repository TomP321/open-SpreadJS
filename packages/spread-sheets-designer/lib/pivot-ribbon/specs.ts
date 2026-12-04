import { insertSpecs } from "./insert-specs.ts";
import { fieldSpecs } from "./field-specs.ts";
import { dataSpecs } from "./data-specs.ts";
import { calculationSpecs } from "./calculation-specs.ts";
import { totalSpecs } from "./total-specs.ts";
import { layoutSpecs } from "./layout-specs.ts";
import { styleSpecs } from "./style-specs.ts";
import type { Spec } from "./builders.ts";

/** Command specs merged into the designer's default command map. */
export const pivotCommandSpecs: Record<string, Spec> = {
  ...insertSpecs,
  ...fieldSpecs,
  ...dataSpecs,
  ...calculationSpecs,
  ...totalSpecs,
  ...layoutSpecs,
  ...styleSpecs,
};
