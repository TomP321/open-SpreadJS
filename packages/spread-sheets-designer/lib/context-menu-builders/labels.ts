import type { DesignerApi as Designer } from '../designer-api.ts';
import { resolveText } from '../resolve.ts';
/** TASK 87: resource placeholder for a context-menu label (`contextMenu.<key>` subtree). */
export const cm = (key: string): string => `\${res.contextMenu.${key}}`;

/** TASK 87: menu labels that exist in the resource tree follow the loaded language package. */
export const res = (d: Designer, key: string, fallback: string): string =>
  resolveText(`\${res.contextMenu.${key}}`, d.resources) || fallback;
