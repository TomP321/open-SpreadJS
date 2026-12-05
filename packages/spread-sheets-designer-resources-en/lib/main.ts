import {
  englishResources,
  setResources,
} from '@mescius/spread-sheets-designer';

/**
 * Catalogo delle etichette inglesi del Designer, condiviso con il Designer stesso.
 * L'import del pacchetto registra le risorse nel catalogo comune; eseguilo prima
 * di creare l'editor. Il catalogo non è una copia: trattalo in sola lettura.
 * @example
 * import { resources } from '@sheetsmith/spread-sheets-designer-resources-en';
 * console.log(resources.ribbon.home.bold); // Bold
 */
export const resources = englishResources;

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
// The namespace object lives UNDER `globalThis.GC` (this lookup used to read
// `globalThis.Spread` and silently skipped the registration).
// GC is an optional script-tag global, not declared by the platform.
const gcRoot = (globalThis as { GC?: GCWithSheets }).GC;
if (gcRoot?.Spread?.Sheets) {
  gcRoot.Spread.Sheets.DesignerResources = resources;
  if (gcRoot.Spread.Sheets.Designer?.setResources)
    gcRoot.Spread.Sheets.Designer.setResources(resources);
}
