import { useDesigner } from './store.ts';
import { resolveText } from './resolve.ts';

/** TASK 87: captions in the panels subtree of the loaded resources. */
export function useDockPanelText(): (key: string, fallback: string) => string {
  const designer = useDesigner();
  return (key, fallback) =>
    resolveText(`\${res.panels.${key}}`, designer.resources) || fallback;
}
