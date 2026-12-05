/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 146 probe 2: open one dialog by command, dump its FULL structure after settle.

const D = (): any => (window as any).GC.Spread.Sheets.Designer;
const dsn = (): any => (window as any).__designerCompare.designer;

export function snapshot(): any {
  const roots = Array.from(
    document.querySelectorAll(
      '.gc-designer-dialog, .gcv-dialog, .gc-designer-message-box',
    ),
  ) as HTMLElement[];
  const visible = roots.filter((d) => {
    const r = d.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
  if (!visible.length) return null;
  const d = visible[0];
  const title =
    d
      .querySelector(
        '.gc-dialog-title, .gc-designer-dialog-title, .gcv-title-bar span',
      )
      ?.textContent?.trim() || '';
  const tabs: any[] = [];
  d.querySelectorAll(
    '[role=tab], [class*=tabstrip] li, [class*=tab-item], [class*=tabs] > *',
  ).forEach((t: any) => {
    const r = t.getBoundingClientRect();
    const txt = (t.textContent || '').trim();
    if (r.width > 0 && txt && txt.length < 30)
      tabs.push({
        txt,
        selected: t.getAttribute('aria-selected') === 'true' || undefined,
        cls: (t.className || '').toString().slice(0, 40),
      });
  });
  const fields: any[] = [];
  d.querySelectorAll(
    'input,select,textarea,button,[role=button],[role=checkbox],[role=combobox],[role=spinbutton],[role=radio]',
  ).forEach((e: any) => {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) return;
    fields.push({
      tag: e.tagName.toLowerCase(),
      type: e.getAttribute('type') || e.getAttribute('role') || '',
      txt: (e.textContent || '').trim().slice(0, 40),
      aria: e.getAttribute('aria-label') || '',
      val: ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.tagName)
        ? String(e.value ?? '').slice(0, 40)
        : undefined,
      checked: e.checked,
      disabled:
        e.disabled === true ||
        e.getAttribute('aria-disabled') === 'true' ||
        undefined,
      cls: (e.className || '').toString().slice(0, 40),
      w: Math.round(r.width),
      y: Math.round(r.y),
    });
  });
  const labels: string[] = [];
  d.querySelectorAll('label, .gc-label, [class*=label]').forEach((e: any) => {
    const r = e.getBoundingClientRect();
    const t = (e.textContent || '').trim();
    if (r.width > 0 && t && t.length < 60) labels.push(t);
  });
  const r = d.getBoundingClientRect();
  return {
    title,
    dlg: { w: Math.round(r.width), h: Math.round(r.height) },
    tabs,
    fieldCount: fields.length,
    fields,
    labels,
  };
}

export async function openAndDump(name: string, args?: any): Promise<any> {
  const wb = dsn().getWorkbook();
  try {
    wb.getActiveSheet().setSelection(0, 0, 5, 3);
  } catch {
    /* noop */
  }
  let cmd: any = null;
  try {
    cmd = D().getCommand(name);
  } catch {
    /* noop */
  }
  if (!cmd || typeof cmd.execute !== 'function') return { name, exists: false };
  let err = null;
  try {
    cmd.execute(dsn(), name, args ?? {}, undefined);
  } catch (e: any) {
    err = String(e && e.message);
  }
  for (const ms of [300, 700, 1400, 2500]) {
    await new Promise((r) => setTimeout(r, ms));
  }
  const dump = snapshot();
  return { name, exists: true, err, dump };
}
