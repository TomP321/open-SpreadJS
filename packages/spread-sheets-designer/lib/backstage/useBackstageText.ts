import { useDesigner } from '../store.ts';
import { resolveText } from '../resolve.ts';
import type { BackstageText } from './types.ts';

export const useBackstageText = (): BackstageText => {
  const designer = useDesigner();
  return (key, fallback) =>
    resolveText(`\${res.backstage.${key}}`, designer.resources) || fallback;
};
