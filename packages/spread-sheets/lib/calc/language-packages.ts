/**
 * Calc-engine language packages (TASK 89).
 *
 * Public surface (declared in the official d.ts): `GC.Spread.CalcEngine.LanguagePackages.languagePackages(name?)`.
 * The core owns the *mechanism* (registry, active package, separator/number/name tables the
 * lexer and renderer consult) while the localized data itself ships with the
 * `@sheetsmith/spread-sheets-languagepackages` add-in, mirroring the official split where the
 * core answers `languagePackages() -> undefined` until the add-in registers a package.
 *
 * Model implemented here (see docs/STATUS.md "TASK 89" for the documented contract):
 * - Formulas are stored in the invariant English form (canonical AST with English function
 *   names, `,` argument separators, `.` decimal point). `toJSON()` and XLSX keep that form.
 * - With an active package, user input (`setFormula`, the cell editor) is accepted in the
 *   localized *and* the English form; the cell editor and the formula bar display the
 *   localized form rendered from the same canonical AST.
 * - A package describes the culture separators exactly like the official package objects do:
 *   `listSeparator` (argument separator), `arrayListSeparator` (array element separator),
 *   `arrayGroupSeparator` (array row separator), `numberDecimalSeparator`, plus the
 *   localized function names, error literals and TRUE/FALSE literals.
 */

/** Raw package description as registered by add-ins (same property names as official docs). */
export interface LanguagePackageData {
  languageName: string;
  /** Argument separator. Default ','. */
  listSeparator?: string;
  /** Separator between array-constant elements of one row. Default ','. */
  arrayListSeparator?: string;
  /** Separator between array-constant rows. Default ';'. */
  arrayGroupSeparator?: string;
  /** Decimal point inside number literals. Default '.'. */
  numberDecimalSeparator?: string;
  /** Thousands separator inside number literals. Default ','. */
  numberGroupSeparator?: string;
  /** Literal for the TRUE boolean. Default 'TRUE'. */
  trueValue?: string;
  /** Literal for the FALSE boolean. Default 'FALSE'. */
  falseValue?: string;
  /** Canonical English function name -> localized display name. */
  functions?: Record<string, string>;
  /** Localized error text -> canonical (English) error text, e.g. '#N/D' -> '#N/A'. */
  errors?: Record<string, string>;
  /**
   * Canonical English function name -> localized one-line description (autocomplete/help text).
   * Optional: a package may ship without it and the UI falls back to the English catalog.
   */
  descriptions?: Record<string, string>;
}

/** Ready-to-use package with every separator resolved and both lookup directions built. */
export interface LanguagePackage {
  readonly languageName: string;
  readonly listSeparator: string;
  readonly arrayListSeparator: string;
  readonly arrayGroupSeparator: string;
  readonly numberDecimalSeparator: string;
  readonly numberGroupSeparator: string;
  readonly trueValue: string;
  readonly falseValue: string;
  /** Localized -> canonical (always uppercase keys). */
  functionToEnglish(localized: string): string | undefined;
  /** Canonical -> localized display name. */
  englishToFunction(name: string): string | undefined;
  errorToEnglish(localized: string): string | undefined;
  englishToError(canonical: string): string | undefined;
  /** Localized one-line description of a canonical function name, if the package has one. */
  description(canonicalName: string): string | undefined;
  /** INTERNAL (underscore = not part of any documented surface): the live description map that
   *  `addCalcLanguagePackageDescriptions` merges into; read it through `description()`. */
  readonly _descriptions: Map<string, string>;
  readonly englishToLocal: ReadonlyMap<string, string>;
  readonly localToEnglish: ReadonlyMap<string, string>;
}

export {
  registerCalcLanguagePackage,
  addCalcLanguagePackageDescriptions,
  getCalcLanguagePackage,
  registeredCalcLanguagePackageNames,
  languagePackages,
  getActiveCalcLanguagePackage,
  resetCalcLanguagePackages,
} from './language-package-registry.ts';
