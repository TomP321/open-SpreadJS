import { setResources } from '@mescius/spread-sheets-designer';
import { italianResources } from './resources.ts';

/**
 * Catalogo italiano registrato nel Designer al primo import del pacchetto.
 * È un alias di `italianResources`, non una copia: trattalo in sola lettura.
 * Carica il pacchetto prima di creare l'editor per applicare le etichette italiane.
 * @example
 * import { resources } from '@sheetsmith/spread-sheets-designer-resources-it';
 * console.log(resources.ribbon.home.bold); // Grassetto
 */
export const resources = italianResources;
export { italianResources };

setResources(resources);
/** Minimal view of the global GC namespace this package registers its labels onto. */
interface GCWithSheets {
  Spread?: {
    Sheets?: {
      DesignerResources?: unknown;
      Designer?: { setResources?(value: unknown): void };
    };
  };
}
// The namespace object lives UNDER `globalThis.GC` (the EN package's same-line
// lookup once read `globalThis.Spread` and silently skipped the registration).
// GC is an optional script-tag global, not declared by the platform.
const gcRoot = (globalThis as { GC?: GCWithSheets }).GC;
if (gcRoot?.Spread?.Sheets) {
  gcRoot.Spread.Sheets.DesignerResources = resources;
  if (gcRoot.Spread.Sheets.Designer?.setResources)
    gcRoot.Spread.Sheets.Designer.setResources(resources);
}
