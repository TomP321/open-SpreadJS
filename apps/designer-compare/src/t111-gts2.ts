/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 111 dev-only driver #7: precise Go To Special grouping probe (official-first).
export async function gtsProbe(P: any, radio: string): Promise<string> {
  const w: any = window;
  const wait = P.wait;
  const s = () => w.__designerCompare.spread.getActiveSheet();
  const sheet = s();
  // clean fixture, rows 50-53, cols 0-2
  for (let r = 49; r <= 55; r++)
    for (let c = 0; c <= 4; c++) {
      sheet.setValue(r, c, null);
      sheet.setFormula(r, c, '');
    }
  sheet.setArray(50, 0, [
    [10, null, 'x'],
    [null, null, null],
    ['t1', null, 't3'],
    [null, null, null],
  ]);
  sheet.setFormula(51, 1, '=B51+1'); // single formula cell mid-blank
  sheet.setActiveCell(50, 0);
  sheet.setSelection(50, 0, 4, 3);
  await wait(250);
  const selBefore = sheet
    .getSelections()
    .map((x: any) => [x.row, x.col, x.rowCount, x.colCount]);
  const closes = () =>
    Array.from(
      document.querySelectorAll('.gc-designer-ribbon-dropdown'),
    ).filter((f: any) => f.getBoundingClientRect().width > 0);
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
        (e.textContent || '').trim() === 'Go To Special...' &&
        e.getBoundingClientRect().width > 0,
    );
    if (el) {
      P.clickEl(el);
      break;
    }
  }
  await wait(800);
  const dlg = P.dlg();
  if (!dlg) return JSON.stringify({ err: 'no dialog', selBefore });
  const r = Array.from(dlg.querySelectorAll('*')).find(
    (e: any) =>
      e.children.length === 0 &&
      (e.textContent || '').trim() === radio &&
      e.getBoundingClientRect().width > 0,
  );
  if (r) {
    P.clickEl(r);
    await wait(300);
  }
  const ok = Array.from(dlg.querySelectorAll('button')).find((b: any) =>
    /^ok$/i.test((b.textContent || '').trim()),
  );
  P.clickEl(ok);
  await wait(600);
  const selAfter = sheet
    .getSelections()
    .map((x: any) => [x.row, x.col, x.rowCount, x.colCount]);
  return JSON.stringify({ radio, selBefore, selAfter });
}
