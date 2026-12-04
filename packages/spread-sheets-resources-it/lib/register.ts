/**
 * Shared registration for the package and script-tag entries. The bundles
 * include the culture and string tables from the core source so consumers
 * need no access to internal files of their installed core.
 */
import cultureData from '../../spread-sheets/lib/it-it-formats.json';
import stringTable from '../../spread-sheets/lib/it-it-strings.json';

/** Lowercase registration key ("it-it") for culture and resource lookups. */
export const cultureName = 'it-it';
/** Culture name ("it-IT") used when constructing an Italian CultureInfo. */
export const cultureDisplayName = 'it-IT';

/** Italian culture data: number and date conventions and predefined cell formats. Treat as read-only. */
export const culture = cultureData;
/** Italian UI strings grouped by namespace, such as contextMenu, filter and comments. Treat as read-only. */
export const resources = stringTable;

interface CultureManagerLike {
  addCultureInfo(name: string, culture: object, language?: object): void;
  getCultureInfo(name?: string | number): object | null;
  getResources(name?: string): object;
}

interface CoreView {
  Spread?: {
    Sheets?: unknown;
    Common?: { CultureManager?: CultureManagerLike; CultureInfo?: new () => object };
    CalcEngine?: { LanguagePackages?: { languagePackages?: (name?: string | null) => unknown } };
  };
}

/**
 * Registers Italian UI resources, preserving an existing Italian CultureInfo.
 * Also attempts to select the Italian calculation language; does not select
 * the UI culture. Repeated registration is supported.
 * @param gc - Host core namespace containing Spread.Common.CultureManager.
 * @returns True if registered; false with a warning if the manager is missing or incompatible.
 * @throws If the host needs a new CultureInfo but provides no constructor, or registration fails.
 */
export function registerItalian(gc: unknown): boolean {
  // The host namespace is supplied dynamically and can belong to a foreign core.
  const host = gc as CoreView | null | undefined;
  const common = host?.Spread?.Common;
  const manager = common?.CultureManager;
  if (!manager || typeof manager.addCultureInfo !== 'function' || typeof manager.getCultureInfo !== 'function') {
    console.warn('[opensheets/spread-sheets-resources-it] no spreadsheet core found; import/load @mescius/spread-sheets (aliased to @opensheets/spread-sheets) before this resources package.');
    return false;
  }
  const cultureInfo = manager.getCultureInfo(cultureName) ?? buildCultureInfo(common?.CultureInfo);
  const registered = manager.getResources(cultureName);
  const language = registered && typeof registered === 'object' ? { ...registered, ...resources } : { ...resources };
  manager.addCultureInfo(cultureName, cultureInfo, language);
  // TASK 89 item 6: loading this package also activates the Italian CALC LANGUAGE PACKAGE,
  // so an Italian application gets Italian UI strings AND Italian formulas (`=SOMMA(A1;A2)`)
  // from one import. A core without the language-package API simply keeps English formulas.
  try {
    host?.Spread?.CalcEngine?.LanguagePackages?.languagePackages?.('it');
  } catch {
    /* a foreign core's stub must not break the resources registration */
  }
  return true;
}

/** Fills a host-provided `CultureInfo` instance from our culture data. */
function buildCultureInfo(CultureInfoClass: (new () => object) | undefined): object {
  if (typeof CultureInfoClass !== 'function')
    throw new Error('[opensheets/spread-sheets-resources-it] the core exposes no CultureInfo class to register it-it with');
  const info = new CultureInfoClass() as Record<string, unknown>; // Host class exposes dynamically named culture fields.
  Object.assign(info, {
    id: cultureData.id,
    displayName: cultureData.displayName,
    paperKind: cultureData.paperKind,
    instanceType: cultureData.instanceType,
  });
  const formatFields: ('DateTimeFormat' | 'NumberFormat' | 'TextFormat' | 'LocalNumberFormat')[] = ['DateTimeFormat', 'NumberFormat', 'TextFormat', 'LocalNumberFormat'];
  for (const field of formatFields) {
    const target = info[field];
    if (target && typeof target === 'object') Object.assign(target, cultureData[field]);
    else info[field] = { ...cultureData[field] };
  }
  info.predefinedFormats = { ...cultureData.predefinedFormats };
  // Our core names cultures through the internal `_setName`; the public d.ts
  // documents assigning `culture.name = function () { ... }`, so both work.
  const setName = info._setName;
  if (typeof setName === 'function') setName.call(info, cultureDisplayName);
  else info.name = () => cultureDisplayName;
  return info;
}
