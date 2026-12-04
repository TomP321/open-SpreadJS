import type { CultureInfo } from './culture-info.ts';

/**
 * Shared registry of formatting cultures and associated UI resources across workbooks.
 * English (US), Japanese and Italian are available in core; other cultures need registration.
 * @example
 * const culture = GC.Spread.Common.CultureManager.getCultureInfo('it-IT');
 */
export class CultureManager {
  /**
   * Names keep the casing they were registered or set with (trial probe
   * `culture:builtin-names`: the built-ins answer `'en-US'`/`'ja-JP'`, a user
   * registration answers exactly what `addCultureInfo`/`culture` was given);
   * lookups are case-insensitive.
   */
  private static current = 'en-us';
  private static cultures = new Map<string, CultureInfo>();
  private static languages = new Map<string, object>();
  /** Bumped on every registration so the string cache in `localization.ts` drops stale resources. */
  private static generation = 0;
  /** Registers or replaces a culture and its resource object under a case-insensitive name. */
  static addCultureInfo(name: string, culture: CultureInfo, language: object = {}): void {
    this.cultures.set(name.toLowerCase(), culture);
    this.languages.set(name.toLowerCase(), language);
    this.generation++;
  }
  /** @internal how many times a culture was (re)registered — resource packages loaded late must take effect. */
  static _cultureGeneration(): number { return this.generation; }
  /**
   * Reads or sets the global active culture. Unknown names throw; the force flag
   * is currently ignored. Registration does not automatically change this selection.
   */
  static culture(name?: string, _force = false): string {
    if (name !== undefined) {
      const key = name.toLowerCase();
      const culture = this.cultures.get(key);
      if (!culture) throw new Error(`Unknown culture: ${name}`);
      // A culture that never received a name (created by hand and registered
      // under the given spelling) reports the spelling it was set with.
      this.current = culture.name() || name;
    }
    return this.current;
  }
  /** Looks up by name (case-insensitive) or numeric id; returns null if absent. Defaults to the active culture. */
  static getCultureInfo(name: string | number = this.current): CultureInfo {
    return ((typeof name === 'number'
      ? [...this.cultures.values()].find((c) => c.id === name)
      : this.cultures.get(String(name).toLowerCase())) ?? null)!;
  }
  /** Returns the registered resource object, or an empty object for an unknown name. */
  static getLanguage(name: string): object {
    return this.languages.get(name.toLowerCase()) ?? {};
  }
  /** Returns resources for the requested culture, defaulting to the active culture. */
  static getResources(name = this.current): object {
    return this.getLanguage(name);
  }
}
