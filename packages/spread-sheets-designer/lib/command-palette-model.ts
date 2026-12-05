import { resolveText, getResources } from './resolve.ts';

export const PALETTE_SUGGESTIONS = [
  'copy',
  'pasteAll',
  'formatPainter',
  'insertPicture',
  'insertChart',
];

/** Resource keys for the palette groups (const assertion retains their literal types). */
export const PALETTE_GROUPS = {
  recent: `\${res.panels.recentActions}`,
  suggested: `\${res.panels.suggestedActions}`,
  best: `\${res.panels.bestAction}`,
  rest: `\${res.panels.actions}`,
  find: `\${res.panels.findInWorksheet}`,
} as const;

export interface PaletteItem {
  name: string;
  title: string;
  iconClass?: string;
}
export interface PaletteGroup {
  label: string;
  items: (PaletteItem & { findText?: string })[];
}

/**
 * The trial's palette content: recent plus suggested actions while the box is
 * empty, otherwise the ranked matches split into a best match and the rest,
 * followed by a `Find With "<query>"` entry that hands the text to the Find dialog.
 */
export function buildPaletteGroups(
  query: string,
  matched: PaletteItem[],
  recent: PaletteItem[],
  suggested: PaletteItem[],
): PaletteGroup[] {
  const trimmed = query.trim();
  if (!trimmed) {
    const groups: PaletteGroup[] = [];
    if (recent.length)
      groups.push({ label: PALETTE_GROUPS.recent, items: recent });
    if (suggested.length)
      groups.push({ label: PALETTE_GROUPS.suggested, items: suggested });
    return groups;
  }
  const groups: PaletteGroup[] = [];
  if (matched.length) {
    groups.push({ label: PALETTE_GROUPS.best, items: matched.slice(0, 1) });
    if (matched.length > 1)
      groups.push({ label: PALETTE_GROUPS.rest, items: matched.slice(1) });
  }
  groups.push({
    label: PALETTE_GROUPS.find,
    items: [
      {
        name: 'find',
        title: resolveText(`\${res.panels.findWith}`, getResources()).replace(
          '{0}',
          trimmed,
        ),
        findText: trimmed,
      },
    ],
  });
  return groups;
}
