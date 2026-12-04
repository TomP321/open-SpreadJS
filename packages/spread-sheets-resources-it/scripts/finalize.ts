import fs from 'node:fs';

// Mantiene le dichiarazioni pubbliche essenziali senza esporre
// i tipi letterali inferiti dalle tabelle di cultura e testi.
const declarations = `/**
 * Risorse italiane (it-IT) per il core.
 * L’import (o il caricamento del relativo script delle risorse dopo il core)
 * registra la cultura italiana e i testi UI. Seleziona la lingua italiana
 * delle formule quando supportata ma non la cultura UI.
 */
/** Chiave di registrazione minuscola ("it-it") per cercare cultura e risorse. */
export declare const cultureName: string;
/** Nome della cultura ("it-IT") usato per creare un CultureInfo italiano. */
export declare const cultureDisplayName: string;
/** Dati della cultura italiana: convenzioni per numeri e date e formati di cella predefiniti. Da trattare come sola lettura. */
export declare const culture: Record<string, unknown>;
/** Testi UI italiani raggruppati per namespace, es. contextMenu, filter e comments. Da trattare come sola lettura. */
export declare const resources: Record<string, unknown>;
/**
 * Registra le risorse UI italiane, conservando un eventuale CultureInfo italiano.
 * Tenta anche di selezionare la lingua italiana delle formule senza cambiare
 * la cultura UI. Puoi ripetere la registrazione.
 * @param {unknown} gc - namespace del core contenente Spread.Common.CultureManager.
 * @returns {boolean} - true se registrato; false con avviso se il manager è assente o incompatibile.
 * @throws se serve un nuovo CultureInfo ma manca il costruttore, o se la registrazione fallisce.
 */
export declare function registerItalian(gc: unknown): boolean;
`;
fs.writeFileSync('dist/index.d.ts', declarations);
fs.writeFileSync('dist/index.d.cts', declarations);
console.log('resources-it: wrote dist/index.d.ts, dist/index.d.cts');
