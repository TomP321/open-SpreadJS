import type { DesignerApi as Designer } from "../designer-api.ts";
import type { ICommand } from "../types.ts";
import { resolveText } from "../resolve.ts";

/**
 * Command Palette candidates: every command with a human-readable title, optionally
 * fuzzy-filtered by `query` (substring matches rank before subsequence matches).
 */
export function searchDesignerCommands(
  d: Designer,
  query: string,
  limit = 8,
): { name: string; title: string; iconClass?: string }[] {
  const map = d.getCommand() as Record<string, ICommand> | undefined;
  const q = query.trim().toLowerCase();
  const matches: {
    name: string;
    title: string;
    iconClass?: string;
    score: number;
  }[] = [];
  for (const [name, spec] of Object.entries(map ?? {})) {
    if (!spec || name.startsWith("__") || /Group$/.test(name)) continue;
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
    if (!q) score = 0;
    else if (lower.includes(q)) score = 2;
    else if (bestFuzzyRun(lower, q) >= Math.min(3, q.length)) score = 1;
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
  let qi = 0;
  let best = 0;
  let run = 0;
  let previous = -2;
  for (let i = 0; i < title.length && qi < query.length; i++) {
    if (title[i] !== query[qi]) continue;
    run = i === previous + 1 ? run + 1 : 1;
    previous = i;
    if (run > best) best = run;
    qi++;
  }
  return qi === query.length ? best : 0;
}
