/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 146 probe 4: resolve command names on this side (bare / ribbon.-prefixed / designer context).

const G = (): any => (window as any).GC;
const D = (): any => G().Spread.Sheets.Designer;
const dsn = (): any => (window as any).__designerCompare.designer;

export function resolve(name: string): any {
  const out: any = { name };
  try {
    const c = D().getCommand(name);
    out.global = c
      ? typeof c.execute === 'function'
        ? 'fn'
        : Object.keys(c).join(',')
      : null;
  } catch (e: any) {
    out.global = 'ERR ' + e.message;
  }
  try {
    const c = D().getCommand('ribbon.' + name);
    out.prefixed = c
      ? typeof c.execute === 'function'
        ? 'fn'
        : Object.keys(c).join(',')
      : null;
  } catch (e: any) {
    out.prefixed = 'ERR ' + e.message;
  }
  try {
    out.hasDesignerGetCommand = typeof (dsn() as any).getCommand === 'function';
  } catch {
    /* noop */
  }
  return out;
}

export function allNames(): any {
  const cfg = D().DefaultConfig;
  const ribbon = cfg?.ribbon?.panels ?? cfg?.ribbon ?? [];
  const byTab: Record<string, string[]> = {};
  const collect = (node: any, names: Set<string>) => {
    if (!node) return;
    if (typeof node === 'string') {
      names.add(node);
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((n) => collect(n, names));
      return;
    }
    if (node.commands)
      node.commands.forEach((c: any) => {
        if (typeof c === 'string') names.add(c);
        else if (c?.name) names.add(c.name);
        else collect(c, names);
      });
    if (node.items) collect(node.items, names);
    if (node.groups) collect(node.groups, names);
    if (node.children) collect(node.children, names);
    if (node.subItems) collect(node.subItems, names);
    if (node.menu && Array.isArray(node.menu)) collect(node.menu, names);
  };
  for (const tab of Array.isArray(ribbon) ? ribbon : []) {
    const names = new Set<string>();
    collect(tab, names);
    byTab[tab.id || tab.name || '?'] = Array.from(names).sort();
  }
  const dialogish: Record<string, any> = {};
  const rx =
    /format|sort|filter|find|replac|goto|cond|valid|function|name|link|comment|table|chart|page|print|protect|paste|column|row|cell|hyper|insert|delete|special/i;
  for (const [tab, list] of Object.entries(byTab)) {
    for (const n of list) {
      if (!rx.test(n)) continue;
      let c: any = null;
      try {
        c = D().getCommand(n);
      } catch {
        /* noop */
      }
      dialogish[n] = { tab, fn: !!(c && typeof c.execute === 'function') };
    }
  }
  return { byTab, dialogish };
}
