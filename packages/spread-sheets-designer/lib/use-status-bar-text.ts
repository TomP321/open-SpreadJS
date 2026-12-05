import { useDesigner } from './store.ts';
import { resolveText } from './resolve.ts';

export function useStatusBarText(): (key: string, fallback: string) => string {
  const designer = useDesigner();
  return (key, fallback) =>
    resolveText(`\${res.statusBar.${key}}`, designer.resources) || fallback;
}
