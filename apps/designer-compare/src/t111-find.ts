/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 111 dev-only driver #8: Find & Replace + Go To dialog structure/behavior. Both sides.
export async function findProbe(P: any, which: string): Promise<string> {
  const w: any = window;
  const wait = P.wait;
  const sh = () => w.__designerCompare.spread.getActiveSheet();
  const out: any = { which };
  const dlgs = () =>
    Array.from(document.querySelectorAll('.gc-designer-dialog')).filter(
      (x: any) => x.getBoundingClientRect().width > 0,
    );
  const closes = () =>
    Array.from(
      document.querySelectorAll('.gc-designer-ribbon-dropdown'),
    ).filter((f: any) => f.getBoundingClientRect().width > 0);
  const openFromMenu = async (label: string) => {
    for (let i = 0; i < 5 && closes().length; i++) {
      document.body.click();
      await wait(150);
    }
    const g = Array.from(
      document.querySelectorAll('.gc-designer-ribbon-group, .gcd-ribbon-group'),
    ).find((e: any) => /^Editing$/.test((e.textContent || '').trim()));
    P.clickEl(g!.querySelector('.dropdown-btn'));
    await wait(500);
    const fly = closes()[closes().length - 1];
    if (!fly) return false;
    const row = Array.from(fly.querySelectorAll('[aria-label]')).find(
      (e: any) =>
        (e.getAttribute('aria-label') || '') === 'Find' &&
        e.className.toString().includes('list'),
    );
    P.clickEl(row!.querySelector('.dropdown-btn') || row);
    await wait(600);
    for (const f of closes().reverse()) {
      const el = Array.from(f.querySelectorAll('*')).find(
        (e: any) =>
          e.children.length === 0 &&
          (e.textContent || '').trim() === label &&
          e.getBoundingClientRect().width > 0,
      );
      if (el) {
        P.clickEl(el);
        return true;
      }
    }
    return false;
  };
  if (which === 'find' || which === 'replace') {
    const label = which === 'find' ? 'Find...' : 'Replace...';
    out.opened = await openFromMenu(label);
    await wait(800);
    const dlg = dlgs()[0];
    out.rect = dlg
      ? (() => {
          const r = dlg.getBoundingClientRect();
          return [Math.round(r.width), Math.round(r.height)];
        })()
      : null;
    out.text = dlg
      ? ((dlg as any).innerText || '').replace(/\s+/g, ' ').slice(0, 260)
      : 'no dialog';
    // search behavior: find "North"
    if (dlg) {
      const inp = Array.from(dlg.querySelectorAll('input')).find(
        (e: any) => e.getBoundingClientRect().width > 80,
      );
      if (inp) P.setValue(inp, 'North');
      await wait(200);
      const findBtn = Array.from(dlg.querySelectorAll('button')).find(
        (b: any) => /^find next$/i.test((b.textContent || '').trim()),
      );
      out.findNext = !!findBtn;
      if (findBtn) {
        P.clickEl(findBtn);
        await wait(600);
      }
      out.active = (() => {
        const a = sh().getActiveCell
          ? [sh().getActiveRow(), sh().getActiveColumn()]
          : null;
        return a ? a[0] + ',' + a[1] : 'n/a';
      })();
      const cancel = Array.from(dlg.querySelectorAll('button')).find((b: any) =>
        /close|cancel/i.test(b.textContent || ''),
      );
      if (cancel) {
        P.clickEl(cancel);
        await wait(300);
      }
    }
  } else if (which === 'goto') {
    out.opened = await openFromMenu('Go To...');
    await wait(800);
    const dlg = dlgs()[0];
    out.rect = dlg
      ? (() => {
          const r = dlg.getBoundingClientRect();
          return [Math.round(r.width), Math.round(r.height)];
        })()
      : null;
    out.text = dlg
      ? ((dlg as any).innerText || '').replace(/\s+/g, ' ').slice(0, 200)
      : 'no dialog';
    if (dlg) {
      const inp = Array.from(dlg.querySelectorAll('input')).find(
        (e: any) => e.getBoundingClientRect().width > 80,
      );
      if (inp) P.setValue(inp, 'D4');
      await wait(200);
      const ok = Array.from(dlg.querySelectorAll('button')).find((b: any) =>
        /^ok$/i.test((b.textContent || '').trim()),
      );
      if (ok) {
        P.clickEl(ok);
        await wait(500);
      }
      out.sel = JSON.stringify(
        sh()
          .getSelections()
          .map((x: any) => [x.row, x.col, x.rowCount, x.colCount]),
      );
    }
  }
  return JSON.stringify(out);
}
