import { GC } from '../generated/enums.ts';
import { instanceProperties } from '../not-implemented.ts';

const { SheetArea } = GC.Spread.Sheets;
const { SearchFoundFlags, SearchFlags, SearchOrder } = GC.Spread.Sheets.Search;

/**
 * Configura la ricerca della prima cella corrispondente in un foglio o workbook. Crea un'istanza
 * anziché un oggetto semplice, così i campi necessari alla ricerca vengono inizializzati.
 * @example
 * const condition = new GC.Spread.Sheets.Search.SearchCondition();
 * condition.searchString = 'Total';
 * const result = sheet.search(condition);
 */
export class SearchCondition {
  /** Indice del primo foglio, a partire da zero, per le ricerche nel workbook; -1 parte dal primo foglio. */
  startSheetIndex = -1;
  /** Indice dell'ultimo foglio, incluso; -1 usa l'ultimo foglio. Un intervallo fuori dai limiti non trova corrispondenze. */
  endSheetIndex = -1;
  /** Le stringhe vuote o null non trovano corrispondenze. */
  searchString: string | null = null;
  /** Combina i SearchFlags con l'OR bit a bit per configurare la ricerca testuale. */
  searchFlags: number = SearchFlags.none;
  searchOrder: number = SearchOrder.zOrder;
  /** Combina i SearchFoundFlags per cercare più tipi di contenuto per cella. */
  searchTarget: number = SearchFoundFlags.cellText;
  sheetArea: number = SheetArea.viewport;
  /** Indice della riga iniziale, inclusa, a partire da zero; -1 parte dalla riga zero. */
  rowStart = -1;
  /** Colonna iniziale inclusa, sulla riga di partenza; nelle righe successive vengono esaminate tutte le colonne. */
  columnStart = -1;
  /** @remarks Non implementato come limite superiore della ricerca. */
  rowEnd = -1;
  /** @remarks Non implementato come limite superiore della ricerca. */
  columnEnd = -1;
  /** Campo numerico obbligatorio; la ricerca usa invece rowStart e non aggiorna questo campo. */
  findBeginRow = -1;
  /** Campo numerico obbligatorio; la ricerca usa invece columnStart e non aggiorna questo campo. */
  findBeginColumn = -1;
}

/**
 * Descrive la prima cella corrispondente o l'assenza di risultati (indici -1, nessun flag corrispondente e
 * testo null). Una cella può corrispondere a più tipi di contenuto.
 */
export class SearchResult {
  /** Indice della colonna della corrispondenza, a partire da zero; -1 se assente. */
  foundColumnIndex = -1;
  /** Indice della riga della corrispondenza, a partire da zero; -1 se assente. */
  foundRowIndex = -1;
  /** OR bit a bit dei tipi di contenuto richiesti che hanno trovato corrispondenza nella cella. */
  searchFoundFlag: number = SearchFoundFlags.none;
  /** Indice del foglio della corrispondenza nel workbook, a partire da zero; sempre -1 per la ricerca in un foglio. */
  foundSheetIndex = -1;
  /** Contenuto completo corrispondente al bit più alto tra i tipi cercati che hanno trovato corrispondenza, non solo la sottostringa cercata. */
  foundString: unknown = null;
}

// `SearchCondition` and `SearchResult` are data records: the trial stores the
// fields on every instance (probe t105 `searchCondition`), the constructors
// above shadow these lazy prototype accessors with the real defaults.
instanceProperties(
  SearchCondition,
  'columnEnd',
  'columnStart',
  'endSheetIndex',
  'rowEnd',
  'rowStart',
  'searchFlags',
  'searchOrder',
  'searchString',
  'searchTarget',
  'sheetArea',
  'startSheetIndex',
);
instanceProperties(
  SearchResult,
  'foundColumnIndex',
  'foundRowIndex',
  'foundSheetIndex',
  'foundString',
  'searchFoundFlag',
);
