/**
 * Registrazione condivisa dalle entry del pacchetto e per script tag.
 * I bundle includono le tabelle di cultura e testi dai sorgenti del core,
 * così chi usa il pacchetto non deve accedere ai file interni del core installato.
 */
import cultureData from '../../spread-sheets/lib/it-it-formats.json';
import stringTable from '../../spread-sheets/lib/it-it-strings.json';

/** Chiave di registrazione minuscola ("it-it") per cercare cultura e risorse. */
export const cultureName = 'it-it';
/** Nome della cultura ("it-IT") usato per creare un CultureInfo italiano. */
export const cultureDisplayName = 'it-IT';

/** Dati della cultura italiana: convenzioni per numeri e date e formati di cella predefiniti. Da trattare come sola lettura. */
export const culture = cultureData;
/** Testi UI italiani raggruppati per namespace, es. contextMenu, filter e comments. Da trattare come sola lettura. */
export const resources = stringTable;

interface CultureManagerLike {
  addCultureInfo(name: string, culture: object, language?: object): void;
  getCultureInfo(name?: string | number): object | null;
  getResources(name?: string): object;
}

interface CoreView {
  Spread?: {
    Sheets?: unknown;
    Common?: {
      CultureManager?: CultureManagerLike;
      CultureInfo?: new () => object;
    };
    CalcEngine?: {
      LanguagePackages?: {
        languagePackages?: (name?: string | null) => unknown;
      };
    };
  };
}

/**
 * Registra le risorse UI italiane, conservando un eventuale CultureInfo italiano.
 * Tenta anche di selezionare la lingua italiana delle formule senza cambiare
 * la cultura UI. Puoi ripetere la registrazione.
 * @param {unknown} gc - namespace del core contenente Spread.Common.CultureManager.
 * @returns {boolean} - true se registrato; false con avviso se il manager è assente o incompatibile.
 * @throws se serve un nuovo CultureInfo ma manca il costruttore, o se la registrazione fallisce.
 */
export function registerItalian(gc: unknown): boolean {
  // Il namespace arriva dinamicamente e può appartenere a un core esterno.
  const host = gc as CoreView | null | undefined;
  const common = host?.Spread?.Common;
  const manager = common?.CultureManager;
  if (
    !manager ||
    typeof manager.addCultureInfo !== 'function' ||
    typeof manager.getCultureInfo !== 'function'
  ) {
    console.warn(
      '[sheetsmith/spread-sheets-resources-it] no spreadsheet core found; import/load @mescius/spread-sheets (aliased to @sheetsmith/spread-sheets) before this resources package.',
    );
    return false;
  }
  const cultureInfo =
    manager.getCultureInfo(cultureName) ??
    buildCultureInfo(common?.CultureInfo);
  const registered = manager.getResources(cultureName);
  const language =
    registered && typeof registered === 'object'
      ? { ...registered, ...resources }
      : { ...resources };
  manager.addCultureInfo(cultureName, cultureInfo, language);
  // TASK 89 punto 6: il caricamento attiva anche la lingua italiana delle formule,
  // così un’app italiana ottiene testi UI e formule italiane (`=SOMMA(A1;A2)`)
  // con un solo import. Un core senza API dei language package mantiene le formule inglesi.
  try {
    host?.Spread?.CalcEngine?.LanguagePackages?.languagePackages?.('it');
  } catch {
    /* uno stub di un core esterno non deve impedire la registrazione delle risorse */
  }
  return true;
}

/** Popola un’istanza di `CultureInfo` del core con i nostri dati di cultura. */
function buildCultureInfo(
  CultureInfoClass: (new () => object) | undefined,
): object {
  if (typeof CultureInfoClass !== 'function')
    throw new Error(
      '[sheetsmith/spread-sheets-resources-it] the core exposes no CultureInfo class to register it-it with',
    );
  const info = new CultureInfoClass() as Record<string, unknown>; // La classe del core espone campi di cultura con nomi dinamici.
  Object.assign(info, {
    id: cultureData.id,
    displayName: cultureData.displayName,
    paperKind: cultureData.paperKind,
    instanceType: cultureData.instanceType,
  });
  const formatFields: (
    'DateTimeFormat' | 'NumberFormat' | 'TextFormat' | 'LocalNumberFormat'
  )[] = ['DateTimeFormat', 'NumberFormat', 'TextFormat', 'LocalNumberFormat'];
  for (const field of formatFields) {
    const target = info[field];
    if (target && typeof target === 'object')
      Object.assign(target, cultureData[field]);
    else info[field] = { ...cultureData[field] };
  }
  info.predefinedFormats = { ...cultureData.predefinedFormats };
  // Il nostro core assegna il nome con il metodo interno `_setName`;
  // è supportata anche l’assegnazione pubblica `culture.name = function () { ... }`.
  const setName = info._setName;
  if (typeof setName === 'function') setName.call(info, cultureDisplayName);
  else info.name = () => cultureDisplayName;
  return info;
}
