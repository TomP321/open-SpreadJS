/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 146 probe 3: structural class survey of an open dialog (black-box DOM structure).

const D = (): any => (window as any).GC.Spread.Sheets.Designer;
const dsn = (): any => (window as any).__designerCompare.designer;

export async function openCmd(name: string, args?: any): Promise<any> {
  let cmd: any = null;
  try {
    cmd = D().getCommand(name);
  } catch {
    /* noop */
  }
  if (!cmd) return { exists: false };
  cmd.execute(dsn(), name, args ?? {}, undefined);
  await new Promise((r) => setTimeout(r, 2200));
  return { exists: true };
}

export function survey(): any {
  const d: any = document.querySelector(
    '.gc-designer-dialog, .gcv-dialog, .gc-designer-message-box',
  );
  if (!d) return null;
  const counts: Record<string, number> = {};
  d.querySelectorAll('*').forEach((e: any) => {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const cls =
      (e.className || '')
        .toString()
        .split(/\s+/)
        .filter(
          (c: string) => c.startsWith('gc-') || c.startsWith('gcv-'),
        )[0] || e.tagName.toLowerCase();
    counts[cls] = (counts[cls] || 0) + 1;
  });
  // full text of the visible dialog body, line by line
  const text = (d.innerText || '')
    .split('\n')
    .map((s: string) => s.trim())
    .filter(Boolean)
    .slice(0, 80);
  return { counts, text };
}
