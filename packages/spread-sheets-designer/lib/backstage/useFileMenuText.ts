import { useDesigner } from '../store.ts';
import { resolveText } from '../resolve.ts';

export function useFileMenuText(): (key: string) => string {
  const designer = useDesigner();
  return (key) =>
    resolveText(`\${res.fileMenu.${key.toLowerCase()}}`, designer.resources) ||
    key;
}
