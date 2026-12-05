import type { DesignerApi as Designer } from '../designer-api.ts';
import { resolveText } from '../resolve.ts';

/** TASK 87: every caption from `settings-model.ts` is a `${'${res.settings.<key>}'}` placeholder;
 *  resolve it against the loaded language package (English values are byte-identical). */
export const rt = (designer: Designer, value: string): string =>
  resolveText(value, designer.resources);
/** Placeholder builder for literals first introduced by this file. */
export const st = (key: string): string => `\${res.settings.${key}}`;
