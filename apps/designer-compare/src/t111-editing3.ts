/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 111 dev-only driver #5c: Editing behaviors through the UI. Both sides, same script.
export async function editingBehaviors(P: any, which: string): Promise<string> {
  const w: any = window;
  const wait = P.wait;
  const GC = w.GC;
  const sh = () => w.__designerCompare.spread.getActiveSheet();
  const out: any = { which };
  const closes = () =>
    Array.from(
      document.querySelectorAll('.gc-designer-ribbon-dropdown'),
    ).filter((f: any) => f.getBoundingClientRect().width > 0);
  const editingGroup = () =>
    Array.from(
      document.querySelectorAll('.gc-designer-ribbon-group, .gcd-ribbon-group'),
    ).find((e: any) => /^Editing$/.test((e.textContent || '').trim()));
  const clearMenus = async () => {
    for (let i = 0; i < 5 && closes().length; i++) {
      document.body.click();
      await wait(150);
    }
  };
  const clickLeaf = async (label: string) => {
    for (const fly of closes().reverse()) {
      const el = Array.from(fly.querySelectorAll('*'))
        .filter(
          (e: any) =>
            e.children.length === 0 &&
            (e.textContent || '').trim() === label &&
            e.getBoundingClientRect().width > 0,
        )
        .pop();
      if (el) {
        P.clickEl(el);
        return true;
      }
    }
    return false;
  };
  const openEdit = async () => {
    await clearMenus();
    P.clickEl(editingGroup()!.querySelector('.dropdown-btn'));
    await wait(500);
    return closes().length > 0;
  };
  const openRowSub = async (label: string) => {
    const fly = closes()[closes().length - 1];
    if (!fly) return false;
    const row = Array.from(fly.querySelectorAll('[aria-label]')).find(
      (e: any) =>
        (e.getAttribute('aria-label') || '') === label &&
        e.className.toString().includes('list'),
    );
    if (!row) return false;
    P.clickEl(row.querySelector('.dropdown-btn') || row);
    await wait(600);
    return true;
  };

  if (which === 'fill') {
    sh().setArray(20, 0, [[1], [2], [3], [null], [null], [null]]);
    sh().setSelection(20, 0, 6, 1);
    await openEdit();
    await openRowSub('Fill');
    out.fillMenu = await clickLeaf('Down');
    await wait(500);
    out.afterDown = JSON.stringify(
      sh()
        .getArray(20, 0, 6, 1)
        .map((r: any) => r[0]),
    );
    // Fill Right
    sh().setValue(22, 0, 'R');
    sh().setSelection(22, 0, 1, 3);
    await openEdit();
    await openRowSub('Fill');
    await clickLeaf('Right');
    await wait(500);
    out.afterRight = JSON.stringify(sh().getArray(22, 0, 1, 3)[0]);
    // Fill Up
    sh().setArray(20, 2, [[null], [9]]);
    sh().setSelection(20, 2, 2, 1);
    await openEdit();
    await openRowSub('Fill');
    await clickLeaf('Up');
    await wait(500);
    out.afterUp = JSON.stringify(
      sh()
        .getArray(20, 2, 2, 1)
        .map((r: any) => r[0]),
    );
    // Fill Left
    sh().setArray(20, 4, [[null, 7]]);
    sh().setSelection(20, 4, 1, 2);
    await openEdit();
    await openRowSub('Fill');
    await clickLeaf('Left');
    await wait(500);
    out.afterLeft = JSON.stringify(sh().getArray(20, 4, 1, 2)[0]);
    // Fill Series
    sh().setArray(24, 0, [[1], [2], [null], [null]]);
    sh().setSelection(24, 0, 4, 1);
    await openEdit();
    await openRowSub('Fill');
    out.seriesClicked = await clickLeaf('Series...');
    await wait(600);
    out.seriesDialog = P.dlg()
      ? (P.dlg().innerText || '').replace(/\s+/g, ' ').slice(0, 120)
      : 'no dialog';
    if (P.dlg()) {
      const ok = Array.from(P.dlg().querySelectorAll('button')).find((b: any) =>
        /^ok$/i.test((b.textContent || '').trim()),
      );
      if (ok) {
        P.clickEl(ok);
        await wait(500);
      }
    }
    out.afterSeries = JSON.stringify(
      sh()
        .getArray(24, 0, 4, 1)
        .map((r: any) => r[0]),
    );
    await clearMenus();
  } else if (which === 'clear') {
    const setup = () => {
      sh().setValue(30, 0, 99);
      sh().setStyle(
        30,
        0,
        Object.assign(new GC.Spread.Sheets.Style(), {
          backColor: '#ff0000',
          formatter: '0.00',
        }),
        GC.Spread.Sheets.SheetArea.viewport,
      );
      sh().setSelection(30, 0, 1, 1);
    };
    const snap = () => {
      const a = sh().getActualStyle(30, 0) || {};
      return { v: sh().getValue(30, 0), fmt: a.formatter, back: a.backColor };
    };
    setup();
    out.before = JSON.stringify(snap());
    await openEdit();
    await openRowSub('Clear');
    await clickLeaf('Clear Format');
    await wait(500);
    out.afterFormat = JSON.stringify(snap());
    setup();
    await openEdit();
    await openRowSub('Clear');
    await clickLeaf('Clear Content');
    await wait(500);
    out.afterContent = JSON.stringify(snap());
    setup();
    await openEdit();
    await openRowSub('Clear');
    await clickLeaf('Clear All');
    await wait(500);
    out.afterAll = JSON.stringify(snap());
    await clearMenus();
  }
  return JSON.stringify(out);
}
