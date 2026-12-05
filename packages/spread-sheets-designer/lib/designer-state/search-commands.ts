import type { DesignerApi as Designer } from '../designer-api.ts';
import type { ICommand } from '../types.ts';
import { resolveText } from '../resolve.ts';

/**
 * Command Palette candidates: every command with a human-readable title, optionally
 * fuzzy-filtered by `query` (substring matches rank before subsequence matches).
 */
export function searchDesignerCommands(
  d: Designer,
  query: string,
  limit = 8,
): { name: string; title: string; iconClass?: string }[] {
  // Without a name getCommand returns the registry, but its declared return type is a union.
  const map = d.getCommand() as Record<string, ICommand> | undefined;
  const normalizedQuery = query.trim().toLowerCase();
  const matches: {
    name: string;
    title: string;
    iconClass?: string;
    score: number;
  }[] = [];
  for (const [name, spec] of Object.entries(map ?? {})) {
    if (!spec || name.startsWith('__') || /Group$/.test(name)) continue;
    const raw = spec.title ?? spec.text;
    if (!raw) continue;
    const title = resolveText(raw, d.resources);
    if (
      !title ||
      title.length > 60 ||
      /[$]{/.test(title) ||
      /^(ribbon|gc)\./i.test(title)
    )
      continue;
    const lower = title.toLowerCase();
    let score = -1;
    if (!normalizedQuery) score = 0;
    else if (lower.includes(normalizedQuery)) score = 2;
    else if (
      bestFuzzyRun(lower, normalizedQuery) >=
      Math.min(3, normalizedQuery.length)
    )
      score = 1;
    if (score < 0) continue;
    matches.push({ name, title, iconClass: spec.iconClass, score });
  }
  matches.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return matches.slice(0, limit).map(({ score: _score, ...item }) => item);
}

/**
 * Length of the longest contiguous run of query characters inside title during a
 * greedy subsequence match; 0 when query is not a subsequence at all. Filters obvious
 * noise out of Command Palette fuzzy search.
 */
function bestFuzzyRun(title: string, query: string): number {
  let queryIndex = 0;
  let longestRun = 0;
  let currentRun = 0;
  let previous = -2;
  for (let i = 0; i < title.length && queryIndex < query.length; i++) {
    if (title[i] !== query[queryIndex]) continue;
    currentRun = i === previous + 1 ? currentRun + 1 : 1;
    previous = i;
    if (currentRun > longestRun) longestRun = currentRun;
    queryIndex++;
  }
  return queryIndex === query.length ? longestRun : 0;
}
