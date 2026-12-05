import type { CultureInfo } from './culture-info.ts';

/**
 * Registro delle culture di formattazione e delle relative risorse UI, condiviso fra tutti i workbook.
 * Il core include inglese (US), giapponese e italiano; per usare altre culture devi registrarle.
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
  /** Registra o sostituisce una cultura e il relativo oggetto di risorse, senza distinguere maiuscole e minuscole nel nome. */
  static addCultureInfo(
    name: string,
    culture: CultureInfo,
    language: object = {},
  ): void {
    this.cultures.set(name.toLowerCase(), culture);
    this.languages.set(name.toLowerCase(), language);
    this.generation++;
  }
  /** @internal how many times a culture was (re)registered — resource packages loaded late must take effect. */
  static _cultureGeneration(): number {
    return this.generation;
  }
  /**
   * Legge o imposta la cultura attiva a livello globale. Registrare una cultura non la rende automaticamente attiva.
   * @param {string | undefined} [name] - Nome della cultura da attivare. Se omesso, legge quella corrente.
   * @param {boolean} [_force] - Flag attualmente ignorato.
   * @returns {string} - Nome della cultura attiva.
   * @throws se il nome della cultura non è registrato.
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
  /** Cerca una cultura per nome (senza distinguere maiuscole e minuscole) o ID numerico; restituisce null se assente. Di default cerca la cultura attiva. */
  static getCultureInfo(name: string | number = this.current): CultureInfo {
    return ((typeof name === 'number'
      ? [...this.cultures.values()].find((c) => c.id === name)
      : this.cultures.get(String(name).toLowerCase())) ?? null)!;
  }
  /** Restituisce l’oggetto di risorse registrato, oppure un oggetto vuoto se il nome non è noto. */
  static getLanguage(name: string): object {
    return this.languages.get(name.toLowerCase()) ?? {};
  }
  /** Restituisce le risorse della cultura richiesta; se non specifichi il nome, usa quella attiva. */
  static getResources(name = this.current): object {
    return this.getLanguage(name);
  }
}
