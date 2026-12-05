/**
 * Entry di localizzazione italiana per il core.
 * L’import registra cultura e risorse UI sul peer e seleziona la lingua
 * italiana delle formule quando supportata. Seleziona separatamente la
 * cultura UI con CultureManager.culture('it-it').
 * Puoi registrare le risorse prima di creare qualsiasi workbook.
 */
import * as core from '@mescius/spread-sheets';
import {
  culture,
  cultureDisplayName,
  cultureName,
  registerItalian,
  resources,
} from './register.ts';

export { culture };
export { cultureDisplayName };
export { cultureName };
export { registerItalian };
export { resources };

registerItalian(core);
