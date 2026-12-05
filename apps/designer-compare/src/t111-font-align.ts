/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 111 dev-only driver: Alignment merge re-check + Font tab apply, run the same
// way on both sides through the trial's visible widgets (lists, combos, checkboxes).
export async function runFontAlign(P: any): Promise<string> {
  const w: any = window;
  const wait = P.wait;
  const sh = () => w.__designerCompare.spread.getActiveSheet();
  const GC = w.GC;
  const st = () => JSON.stringify(sh().getStyle(7, 2) || null);
  const spans = () =>
    JSON.stringify(
      (sh().getSpans(new GC.Spread.Sheets.Range(0, 0, 100, 30)) || []).map(
        (s: any) => [s.row, s.col, s.rowCount, s.colCount],
      ),
    );
  const reset = () => {
    sh().removeSpan(6, 1);
    sh().setStyle(
      7,
      2,
      new GC.Spread.Sheets.Style(),
      GC.Spread.Sheets.SheetArea.viewport,
    );
  };
  const out: any[] = [];
  const dlgLeaf = (txt: string) =>
    Array.from(P.dlg().querySelectorAll('*')).filter(
      (e: any) =>
        e.children.length === 0 &&
        (e.textContent || '').trim() === txt &&
        e.getBoundingClientRect().width > 0,
    );
  const pickText = async (txt: string, scope?: any) => {
    const root = scope || P.dlg();
    const els = dlgLeaf(txt).filter((e: any) => root.contains(e));
    if (!els.length) return 'no ' + txt;
    P.clickEl(els[els.length - 1]);
    await wait(280);
    return 'ok';
  };
  const openCombo = async (aria: string) => {
    const d = P.dlg();
    let ctl =
      d.querySelector('[role=combobox][aria-label="' + aria + '"]') ||
      d.querySelector('.dropdown-button[aria-label="' + aria + '"]');
    if (!ctl)
      ctl = Array.from(
        d.querySelectorAll('input[aria-label="' + aria + '"]'),
      ).map((i: any) =>
        i.parentElement.querySelector(
          '.dropdown-button, [role=button], [class*=dropdown]',
        ),
      )[0];
    if (!ctl) return false;
    P.clickEl(ctl);
    await wait(450);
    return true;
  };
  const pickOption = async (txt: string) => {
    const els = Array.from(
      w.document.querySelectorAll(
        '.gc-list-control-item-text, [role=option], .gc-dialog-list-item, .gc-designer-list-option-container, [title], [aria-label]',
      ),
    ).filter(
      (e: any) =>
        ((e.textContent || '').trim() === txt ||
          e.getAttribute('title') === txt ||
          e.getAttribute('aria-label') === txt) &&
        e.getBoundingClientRect().width > 0,
    );
    if (!els.length) return 'no opt ' + txt;
    P.clickEl(els[els.length - 1]);
    await wait(280);
    return 'ok';
  };
  const checkAria = async (aria: string) => {
    const el = P.dlg().querySelector(
      '[aria-label="' +
        aria +
        '"][role=checkbox], .check-box-container[aria-label="' +
        aria +
        '"]',
    );
    if (!el) return 'no ' + aria;
    P.clickEl(el);
    await wait(200);
    return 'ok';
  };

  /* ---- merge through the dialog on a 2x2 range ---- */
  reset();
  sh().setStyle(
    6,
    1,
    new GC.Spread.Sheets.Style(),
    GC.Spread.Sheets.SheetArea.viewport,
  ); // clear leftovers from earlier ribbon merges
  sh().setSelection(6, 1, 2, 2);
  await P.openFC();
  await P.tab('Alignment');
  out.push({ step: 'merge-check', r: await checkAria('Merge cells') });
  await P.ok();
  out.push({
    spans2x2: spans(),
    anchorStyle: JSON.stringify(sh().getStyle(6, 1) || null),
  });

  /* ---- Font tab ---- */
  reset();
  sh().setValue(7, 2, 'Hello');
  sh().setSelection(7, 2, 1, 1);
  await P.openFC();
  await P.tab('Font');
  out.push({
    fam: await pickText('Georgia'),
    sty: await pickText('Bold Italic'),
    siz: await pickText('16'),
  });
  const ud = await openCombo('Underline:');
  out.push({ under: ud ? await pickOption('Double') : 'no underline combo' });
  out.push({ strike: await checkAria('Strikethrough') });
  const cd = await openCombo('Color:');
  out.push({ color: cd ? await pickOption('Accent 1') : 'no color combo' });
  await P.ok();
  out.push({ fontStyle: st() });
  reset();
  return JSON.stringify(out);
}
