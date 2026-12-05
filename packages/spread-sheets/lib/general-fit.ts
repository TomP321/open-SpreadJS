/**
 * TASK 91: the `General` number format's width-fitting rule (the Excel rule the trial follows).
 *
 * A `General` numeric cell never simply shows `####` when its full text is too wide: the trial
 * first shortens the number until it fits the column, and only falls back to the hash run when
 * nothing fits. Measured on the trial (black box, zoom 100 % and 150 %, columns 24..200 px):
 *
 * - The base text is `String(value)` (`-0.2222222`, `1234567890123`, `1e-7`, `1e+21`), with the
 *   current culture's decimal separator (it-IT `396,5`).
 * - A JS `e`-notation text with a 10-digit-or-larger exponent (`1e+21`, `1e-10`) is replaced by
 *   the canonical `d.dddddE±dd` form (mantissa padded to five decimals) before fitting — the
 *   lowercase JS form is never shown for those.
 * - Candidates are then tried in this order; the first that fits is painted:
 *   1. plain decimals reduced one place at a time, rounded half away from zero, keeping the
 *      removed places as `0`s (`123456.789` -> `123456.8`, `0.9999999` -> `1.00`); candidates
 *      that round away every decimal are skipped (`0.00001` -> no `0.0000`);
 *   2. the 0-decimal integer when it is nonzero (`396.5` -> `397`, `-2.5` -> `-3`);
 *   3. scientific `d.dddddE±dd` down to `dE±dd` (mantissa decimals 5..0) — integers and
 *      exponent bases use it too (`1234567890123` -> `1E+12`, `0.00001` -> `1E-05`);
 *   4. the zero integer (`-1e-12` -> `0`, `-0.4` -> `0`) — always tried last for tiny values.
 * - Exception (measured on `1e-7`/`1.5e-7`): a JS `e` base with a |exponent| < 10 wins the WHOLE
 *   scientific chain only in a very wide column — when `avail >= w(base) + w(dE±dd) + 3` it is
 *   painted as is (trial: `1e-7` at 68 px, `1.5e-7` at 76 px columns); below that gate the trial
 *   paints scientific down to `dE±dd` and then `0` — never the narrow lowercase form.
 * - Nothing fits -> the caller keeps its `#` overflow run.
 *
 * Fitting uses the paint context's own text measurement, so it is identical on every platform
 * and scale-invariant: the trial shows the same text at zoom 100 % and 150 % because widths and
 * fonts scale together.
 */
export {
  currentDecimalSeparator,
  generalNumberText,
} from './general-fit-numeric.ts';
export { setGeneralFitLog, recordGeneralFit } from './general-fit-log.ts';
export { generalFitText } from './general-fit-text.ts';
