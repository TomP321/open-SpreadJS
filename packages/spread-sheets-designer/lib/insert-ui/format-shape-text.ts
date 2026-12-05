import { useDesigner } from '../store.ts';
import { resolveText } from '../resolve.ts';

export function useFormatShapeText(): (
  key: string,
  fallback: string,
) => string {
  const d = useDesigner();
  return (key, fallback) =>
    resolveText(`\${res.ribbon.formatShape.${key}}`, d.resources) || fallback;
}
