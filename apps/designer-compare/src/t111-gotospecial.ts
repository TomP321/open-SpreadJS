/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 111 dev-only driver #6: Go To Special selection behavior. Both sides, same script.
export async function goToSpecial(P: any, radio: string): Promise<string> {
  const w: any = window;
  const wait = P.wait;
  const sh = () => w.__designerCompare.spread.getActiveSheet();
  const out: any = { radio };
  // deterministic fixture: A40 number, A41 formula, A42 text, A43 blank, B40 number, B41 formula
  const s = sh();
  s.setArray(39, 0, [
    [10, null, 'x'],
    [null, null, null],
    ['t1', 't2', 't3'],
    [null, null, null],
  ]);
  s.setFormula(40, 0, '=A40+1');
  s.setFormula(40, 1, '=B40+1');
  s.setFormula(40, 2, '=C40+1');
  s.setArray(43, 0, [
    [1, 2],
    [null, null],
  ]); // below: contiguous 2x2 block constants test
  s.setActiveCell(39, 0);
  s.setSelection(39, 0, 5, 3);
  s.setStyle(
    39,
    0,
    Object.assign(new w.GC.Spread.Sheets.Style(), { backColor: '#00ff00' }),
    w.GC.Spread.Sheets.SheetArea.viewport,
  ); // conditional-ish marker cell
  s.setActiveCell(39, 0);
  s.setSelection(39, 0, 4, 2);
  const P2 = w.__P;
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
  P2.clickEl(g!.querySelector('.dropdown-btn'));
  await wait(500);
  const fly = closes()[closes().length - 1];
  const row = Array.from(fly.querySelectorAll('[aria-label]')).find(
    (e: any) =>
      (e.getAttribute('aria-label') || '') === 'Find' &&
      e.className.toString().includes('list'),
  );
  P2.clickEl(row!.querySelector('.dropdown-btn') || row);
  await wait(600);
  for (const f of closes().reverse()) {
    const el = Array.from(f.querySelectorAll('*')).find(
      (e: any) =>
        e.children.length === 0 &&
        (e.textContent || '').trim() === 'Go To Special...' &&
        e.getBoundingClientRect().width > 0,
    );
    if (el) {
      P2.clickEl(el);
      break;
    }
  }
  await wait(800);
  const dlg = P2.dlg();
  if (!dlg) return JSON.stringify({ ...out, err: 'no dialog' });
  const r = Array.from(dlg.querySelectorAll('*')).find(
    (e: any) =>
      e.children.length === 0 &&
      (e.textContent || '').trim() === radio &&
      e.getBoundingClientRect().width > 0,
  );
  out.found = !!r;
  if (r) {
    P2.clickEl(r);
    await wait(400);
  }
  const ok = Array.from(dlg.querySelectorAll('button')).find((b: any) =>
    /^ok$/i.test((b.textContent || '').trim()),
  );
  P2.clickEl(ok);
  await wait(600);
  const sel = s.getSelections();
  out.sel = JSON.stringify(
    sel.map((x: any) => [x.row, x.col, x.rowCount, x.colCount]).sort(),
  );
  return JSON.stringify(out);
}
