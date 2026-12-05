import type {
  LanguagePackageData,
  LanguagePackage,
} from './language-packages.ts';

export function makePackage(data: LanguagePackageData): LanguagePackage {
  const localToEnglish = new Map<string, string>();
  const englishToLocal = new Map<string, string>();
  for (const [english, localized] of Object.entries(data.functions ?? {})) {
    localToEnglish.set(localized.toUpperCase(), english.toUpperCase());
    englishToLocal.set(english.toUpperCase(), localized);
  }
  const errorLocalToEnglish = new Map<string, string>();
  const errorEnglishToLocal = new Map<string, string>();
  for (const [localized, english] of Object.entries(data.errors ?? {})) {
    errorLocalToEnglish.set(localized.toUpperCase(), english.toUpperCase());
    errorEnglishToLocal.set(english.toUpperCase(), localized);
  }
  // Mutable so late-loading UI resource packages (e.g. the Designer's Italian resources)
  // can supply descriptions through addCalcLanguagePackageDescriptions without re-registering.
  const descriptions = new Map<string, string>();
  for (const [english, text] of Object.entries(data.descriptions ?? {})) {
    descriptions.set(english.toUpperCase(), text);
  }
  return {
    languageName: data.languageName,
    listSeparator: data.listSeparator ?? ',',
    arrayListSeparator: data.arrayListSeparator ?? ',',
    arrayGroupSeparator: data.arrayGroupSeparator ?? ';',
    numberDecimalSeparator: data.numberDecimalSeparator ?? '.',
    numberGroupSeparator: data.numberGroupSeparator ?? ',',
    trueValue: data.trueValue ?? 'TRUE',
    falseValue: data.falseValue ?? 'FALSE',
    // Internal (not on the interface): the mutator above appends to this live map.
    _descriptions: descriptions,
    functionToEnglish: (localized) =>
      localToEnglish.get(localized.toUpperCase()),
    englishToFunction: (name) => englishToLocal.get(name.toUpperCase()),
    errorToEnglish: (localized) =>
      errorLocalToEnglish.get(localized.toUpperCase()),
    englishToError: (canonical) =>
      errorEnglishToLocal.get(canonical.toUpperCase()),
    description: (canonical) => descriptions.get(canonical.toUpperCase()),
    englishToLocal,
    localToEnglish,
  };
}
