/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 111 dev-only driver #2: Cell Styles workflows (apply / New Cell Style / Manage).
export async function runCellStyles(P: any): Promise<string> {
  const w: any = window;
  const wait = P.wait;
  const sh = () => w.__designerCompare.spread.getActiveSheet();
  const wb = () => w.__designerCompare.spread;
  const out: any = {};
  const openStylesSub = async (label: string) => {
    const groups = Array.from(
      document.querySelectorAll('.gcd-ribbon-group, .gc-designer-ribbon-group'),
    );
    const grp = groups.find((e: any) =>
      /^Styles$/.test((e.textContent || '').trim()),
    );
    P.clickEl(grp!.querySelector('.dropdown-btn') || grp);
    await wait(550);
    const item = Array.from(
      document.querySelectorAll('.gc-designer-ribbon-dropdown *'),
    )
      .filter(
        (e: any) =>
          e.children.length === 0 && (e.textContent || '').trim() === label,
      )
      .pop();
    if (!item) return 'no item ' + label;
    P.clickEl(item);
    await wait(650);
    return 'ok';
  };
  const dismiss = async () => {
    for (
      let i = 0;
      i < 4 && document.querySelector('.gc-designer-ribbon-dropdown');
      i++
    ) {
      document.dispatchEvent(
        new w.KeyboardEvent('keydown', {
          key: 'Escape',
          keyCode: 27,
          which: 27,
          bubbles: true,
        }),
      );
      await wait(250);
    }
  };
  /* apply 'Good' to C8 */
  const GCA: any = (w as any).GC;
  sh().setStyle(
    7,
    2,
    new GCA.Spread.Sheets.Style(),
    GCA.Spread.Sheets.SheetArea.viewport,
  );
  sh().setValue(7, 2, 250);
  sh().setSelection(7, 2, 1, 1);
  out.sub = await openStylesSub('Cell Styles');
  const good = Array.from(
    document.querySelectorAll('.gc-designer-ribbon-dropdown *'),
  )
    .filter(
      (e: any) =>
        e.children.length === 0 && (e.textContent || '').trim() === 'Good',
    )
    .pop();
  if (good) {
    P.clickEl(good);
    await wait(500);
  }
  await dismiss();
  out.applied = JSON.stringify(sh().getStyle(7, 2) || null);
  out.resolved = (() => {
    const a: any = sh().getActualStyle(7, 2) || {};
    return JSON.stringify({
      back: a.backColor,
      fore: a.foreColor,
      font: a.font,
      fmt: a.formatter,
    });
  })();
  /* New Cell Style dialog */
  sh().setSelection(7, 2, 1, 1);
  out.newSub = await openStylesSub('Cell Styles');
  const nc = Array.from(
    document.querySelectorAll('.gc-designer-ribbon-dropdown *'),
  )
    .filter((e: any) => /New Cell Style/.test((e.textContent || '').trim()))
    .pop();
  if (nc) {
    P.clickEl(nc);
    await wait(800);
  }
  const dlg = P.dlg();
  out.newDialog = dlg
    ? {
        title: (
          (dlg.querySelector('.gc-designer-dialog-header') || {}).textContent ||
          ''
        ).trim(),
        rect: P.dlgRect(),
        text: (dlg.innerText || '').replace(/\n+/g, ' | ').slice(0, 220),
      }
    : 'no dialog';
  if (dlg) {
    const name =
      dlg.querySelector('input[type=text]') || dlg.querySelector('input');
    if (name) {
      const proto = w.HTMLInputElement.prototype;
      (Object.getOwnPropertyDescriptor(proto, 'value') as any).set.call(
        name,
        'MyStyle111',
      );
      name.dispatchEvent(new w.Event('input', { bubbles: true }));
      name.dispatchEvent(new w.Event('change', { bubbles: true }));
      await wait(250);
    }
    const ok = Array.from(dlg.querySelectorAll('button')).find((b: any) =>
      /^ok$/i.test((b.textContent || '').trim()),
    );
    if (ok) {
      P.clickEl(ok);
      await wait(500);
    }
  }
  out.hasMyStyle = (() => {
    try {
      return !!wb().getNamedStyle('MyStyle111');
    } catch (e: any) {
      return 'ERR ' + e.message;
    }
  })();
  /* Manage Cell States dialog */
  out.manageSub = await openStylesSub('Cell Styles');
  const mc = Array.from(
    document.querySelectorAll('.gc-designer-ribbon-dropdown *'),
  )
    .filter((e: any) => /Manage Cell States/.test((e.textContent || '').trim()))
    .pop();
  if (mc) {
    P.clickEl(mc);
    await wait(800);
  }
  const m2 = P.dlg();
  out.manageDialog = m2
    ? {
        title: (
          (m2.querySelector('.gc-designer-dialog-header') || {}).textContent ||
          ''
        ).trim(),
        rect: P.dlgRect(),
        text: (m2.innerText || '').replace(/\n+/g, ' | ').slice(0, 260),
      }
    : 'no dialog';
  await dismiss();
  const d3 = P.dlg();
  if (d3) {
    const c = Array.from(d3.querySelectorAll('button')).find((b: any) =>
      /cancel|close/i.test(b.textContent || ''),
    );
    if (c) P.clickEl(c);
  }
  return JSON.stringify(out);
}
