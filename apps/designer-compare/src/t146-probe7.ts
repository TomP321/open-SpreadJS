/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 146 probe 7: element-level detail of an open dialog region (black-box structure).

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

export function regionDetail(selector: string): any {
  const el: any = document.querySelector(selector);
  if (!el) return null;
  const out: any[] = [];
  el.querySelectorAll('*').forEach((e: any) => {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) {
      out.push({
        hide: 1,
        tag: e.tagName.toLowerCase(),
        cls: (e.className || '').toString().slice(0, 44),
      });
      return;
    }
    const own = Array.from(e.childNodes).some(
      (n: any) => n.nodeType === 3 && (n.textContent || '').trim(),
    );
    out.push({
      tag: e.tagName.toLowerCase(),
      cls: (e.className || '').toString().slice(0, 44),
      role: e.getAttribute('role') || '',
      type: e.getAttribute('type') || '',
      aria: e.getAttribute('aria-label') || '',
      txt: own ? (e.textContent || '').trim().slice(0, 44) : '',
      val: ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.tagName)
        ? String(e.value ?? '').slice(0, 30)
        : undefined,
      w: Math.round(r.width),
      h: Math.round(r.height),
      x: Math.round(r.x),
      y: Math.round(r.y),
    });
  });
  return out;
}
