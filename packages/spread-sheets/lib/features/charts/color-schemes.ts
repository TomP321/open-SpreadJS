/**
 * Built-in chart colour schemes and the namespace-level `getColor` helper.
 * Colour rules observed from the trial: cycle picks `list[i % len]`; the
 * within/across linear rules append an observed tint value to the base token
 * (within always uses `list[0]`, across uses `list[i % len]`); the reversed
 * rules return the same values as the forward rule for index `count - 1 - i`.
 */
export {
  DEFAULT_COLOR_LIST,
  COLOR_SCHEMES,
  ColorSchemes,
} from './color-scheme-palettes.ts';
export { getColor } from './color-scheme-tints.ts';
