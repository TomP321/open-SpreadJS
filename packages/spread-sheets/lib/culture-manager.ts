import type { CultureInfo } from './culture-info.ts';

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
  static addCultureInfo(name: string, culture: CultureInfo, language: object = {}): void {
    this.cultures.set(name.toLowerCase(), culture);
    this.languages.set(name.toLowerCase(), language);
    this.generation++;
  }
  /** @internal how many times a culture was (re)registered — resource packages loaded late must take effect. */
  static _cultureGeneration(): number { return this.generation; }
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
  static getCultureInfo(name: string | number = this.current): CultureInfo {
    return ((typeof name === 'number'
      ? [...this.cultures.values()].find((c) => c.id === name)
      : this.cultures.get(String(name).toLowerCase())) ?? null)!;
  }
  static getLanguage(name: string): object {
    return this.languages.get(name.toLowerCase()) ?? {};
  }
  static getResources(name = this.current): object {
    return this.getLanguage(name);
  }
}
