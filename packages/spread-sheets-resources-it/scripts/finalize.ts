import fs from 'node:fs';

// Preserve the deliberately narrow public declaration contract instead of exposing
// the inferred literal types of the culture and string tables.
const declarations = `/**
 * Italian (it-IT) resources for the OpenSheets spreadsheet core.
 * Importing the package (or loading \`dist/gc.spread.sheets.resources.it.min.js\`
 * after the core) registers the \`it-it\` culture and its UI string table.
 * Selects the Italian formula language when supported, but not the UI culture.
 */
/** Lowercase registration key ("it-it") for culture and resource lookups. */
export declare const cultureName: string;
/** Culture name ("it-IT") used when constructing an Italian CultureInfo. */
export declare const cultureDisplayName: string;
/** Italian culture data: number and date conventions and predefined cell formats. Treat as read-only. */
export declare const culture: Record<string, unknown>;
/** Italian UI strings grouped by namespace, such as contextMenu, filter and comments. Treat as read-only. */
export declare const resources: Record<string, unknown>;
/**
 * Registers Italian UI resources, preserving an existing Italian CultureInfo.
 * Also attempts to select the Italian calculation language; does not select
 * the UI culture. Repeated registration is supported.
 * @param gc - Host core namespace containing Spread.Common.CultureManager.
 * @returns True if registered; false with a warning if the manager is missing or incompatible.
 * @throws If the host needs a new CultureInfo but provides no constructor, or registration fails.
 */
export declare function registerItalian(gc: unknown): boolean;
`;
fs.writeFileSync('dist/index.d.ts', declarations);
fs.writeFileSync('dist/index.d.cts', declarations);
console.log('resources-it: wrote dist/index.d.ts, dist/index.d.cts');
