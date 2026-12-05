import type { DesignerApi as Designer } from '../designer-api.ts';
import { resolveText } from '../resolve.ts';

/** TASK 87: message texts go through the resource tree; `{0}` carries the count. */
export function msg(
  designer: Designer,
  key: string,
  fallback: string,
  ...args: (string | number)[]
): string {
  let text =
    resolveText(`\${res.findDialog.${key}}`, designer.resources) || fallback;
  args.forEach((value, index) => {
    text = text.split(`{${index}}`).join(String(value));
  });
  return text;
}
