/**
 * TASK 46 item 3: the `GC.Spread.Sheets.Barcode` symbology classes.
 *
 * Trial shape (probe segments bc46d/bc46e/bc46k on the official core page with the barcode
 * add-on loaded, observed only through the public API):
 * - the namespace exposes `BarcodeBase` plus the eleven symbology classes and nothing else;
 * - every instance is a `GC.Spread.Sheets.Sparklines.SparklineEx` subclass
 *   (`instanceof` is true on the trial, matching the d.ts `extends` clause);
 * - zero-argument constructors, no class statics; the instance reports the formula name
 *   through `name()` (`BC_CODABAR`...) with an empty `typeName`;
 * - `createFunction()` returns a calc-function object named `BC_<TYPE>`;
 * - each prototype owns `getBarcodeInfo()`, returning the trial's argument descriptor
 *   (`fnName`, `minimum`, `maxmum` [sic], `type`, `properties[]`, plus
 *   `acceptsArrayArgIndex` on QRCode). The trial's own key spelling `maxmum` is preserved
 *   verbatim for drop-in compatibility.
 *
 * Behaviour delegates to the same argument layer the built-in `BC_*` formulas use
 * (`features/barcode-args.ts`), so a class instance and the formula produce the identical
 * stored record and the identical painted modules for the same inputs.
 */
import {
  BarcodeExBase,
  asClass,
  barcodeClass,
  type BarcodeClass,
} from './barcode-class.ts';
export interface BarcodeNamespace {
  BarcodeBase: BarcodeClass;
  Codabar: BarcodeClass;
  Code128: BarcodeClass;
  Code39: BarcodeClass;
  Code49: BarcodeClass;
  Code93: BarcodeClass;
  DataMatrix: BarcodeClass;
  EAN13: BarcodeClass;
  EAN8: BarcodeClass;
  GS1_128: BarcodeClass;
  PDF417: BarcodeClass;
  QRCode: BarcodeClass;
}

/** I costruttori delle sparkline barcode sono disponibili nel core. Carica @sheetsmith/spread-sheets-barcode per registrare le relative formule BC_* del foglio. */
export const Barcode: BarcodeNamespace = {
  /** Base condivisa per le estensioni sparkline barcode; da sola non ha un descrittore di simbologia né una funzione di calcolo. */
  BarcodeBase: asClass(BarcodeExBase),
  /** Estensione barcode per cifre e punteggiatura, con etichetta opzionale e rapporto tra elementi larghi e stretti pari a 2 o 3. L’opzione della cifra di controllo viene memorizzata ma non modifica il codificatore. */
  Codabar: barcodeClass('Codabar'),
  /** Estensione barcode lineare ASCII. L’opzione codeSet viene validata e memorizzata, ma il codificatore sceglie autonomamente il sottoinsieme. */
  Code128: barcodeClass('Code128'),
  /** Estensione barcode lineare per lettere maiuscole, cifre e alcuni caratteri di punteggiatura. Supporta la cifra di controllo e rapporti di 2 o 3; fullASCII è parziale (il renderer converte il testo in maiuscolo invece di codificare l’intero alfabeto esteso). */
  Code39: barcodeClass('Code39'),
  /** Estensione barcode a righe sovrapposte che espone il descrittore BC_CODE49 e il calcolo del valore. @remarks Non implementato: il renderer disegna una matrice segnaposto, non un simbolo Code 49 leggibile da uno scanner. */
  Code49: barcodeClass('Code49'),
  /** Estensione barcode lineare per testo alfanumerico maiuscolo e punteggiatura. Il supporto ASCII completo è parziale: il renderer converte il testo in maiuscolo anziché codificare l’intero alfabeto esteso. */
  Code93: barcodeClass('Code93'),
  /** Estensione barcode a matrice con codifica ECC200 automatica. Rifiuta altre modalità ECC, dimensioni esplicite del simbolo, modalità di codifica e argomenti structured append; un contenuto non codificabile può produrre moduli segnaposto. */
  DataMatrix: barcodeClass('DataMatrix'),
  /** Estensione barcode per il commercio al dettaglio che accetta 12 cifre (cifra di controllo generata dal codificatore) o 13 cifre con cifra di controllo valida. L’argomento addOn non è supportato; la validazione degli argomenti può accettare una singola cifra diversa da zero senza produrre un simbolo valido. */
  EAN13: barcodeClass('EAN13'),
  /** Estensione barcode per il commercio al dettaglio che accetta 7 cifre (cifra di controllo generata dal codificatore) o 8 cifre con cifra di controllo valida. Singole cifre possono superare la validazione della formula senza produrre un simbolo valido. */
  EAN8: barcodeClass('EAN8'),
  /** Estensione barcode GS1-128 per testo o gruppi di identificatori applicativi tra parentesi. Il codificatore inserisce separatori di gruppo ma non verifica le regole di business GS1 dei singoli identificatori. */
  GS1_128: barcodeClass('GS1_128'),
  /** Estensione barcode a righe sovrapposte con correzione degli errori e numero opzionale di righe e colonne. Le dimensioni esplicite devono offrire capacità sufficiente per le codeword; l’opzione compact viene memorizzata ma non applicata dal renderer. */
  PDF417: barcodeClass('PDF417'),
  /** Estensione barcode QR con codifica in byte UTF-8, correzione degli errori e maschera automatica o esplicita. La validazione accetta le versioni 1–14, ma il codificatore supporta solo le versioni fino alla 10 (quelle superiori richieste vengono limitate); le opzioni model e connection non influiscono sulla codifica. Contenuti troppo grandi possono produrre moduli segnaposto. */
  QRCode: barcodeClass('QRCode'),
};
export { infoForSymbology } from './barcode-args.ts';
