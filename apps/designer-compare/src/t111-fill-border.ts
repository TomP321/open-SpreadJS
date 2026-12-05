/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 111 dev-only driver: Border / Fill / Protection apply phases for both sides.
export async function runBorderFillProt(P: any): Promise<string> {
  const w: any = window;
  const wait = P.wait;
  const sh = () => w.__designerCompare.spread.getActiveSheet();
  const GC = w.GC;
  const styleFull = () => {
    const s: any = sh().getStyle(7, 2) || {};
    const b = (v: any) => (v ? [v.color, v.style] : null);
    return JSON.stringify({
      top: b(s.borderTop),
      bottom: b(s.borderBottom),
      left: b(s.borderLeft),
      right: b(s.borderRight),
      hIn: b(s.borderHorizontal),
      vIn: b(s.borderVertical),
      diagUp: b(s.diagonalUp),
      diagDown: b(s.diagonalDown),
      radius: s.borderRadius,
      back: s.backColor,
      pattern: s.backPattern,
      patternColor: s.backPatternColor,
      bgImage: s.backgroundImage
        ? String(s.backgroundImage).slice(0, 80)
        : undefined,
      locked: s.locked,
      hidden: s.hidden,
      allowShapeOverflow: s.allowShapeOverflow,
    });
  };
  const reset = () =>
    sh().setStyle(
      7,
      2,
      new GC.Spread.Sheets.Style(),
      GC.Spread.Sheets.SheetArea.viewport,
    );
  const out: any[] = [];
  const byAria = (aria: string, sel = '*') =>
    Array.from(P.dlg().querySelectorAll(sel))
      .filter(
        (e: any) =>
          (e.getAttribute('aria-label') === aria ||
            e.getAttribute('title') === aria) &&
          e.getBoundingClientRect().width > 0,
      )
      .pop();
  const clickAria = async (aria: string, sel = '*') => {
    const el = byAria(aria, sel);
    if (!el) return 'no ' + aria;
    P.clickEl(el);
    await wait(280);
    return 'ok';
  };
  const openCombo = async (aria: string) => {
    const d = P.dlg();
    let ctl =
      d.querySelector('[role=combobox][aria-label="' + aria + '"]') ||
      d.querySelector('.dropdown-button[aria-label="' + aria + '"]');
    if (!ctl) {
      const inp = d.querySelector('input[aria-label="' + aria + '"]');
      if (inp && inp.parentElement)
        ctl = inp.parentElement.querySelector(
          '.dropdown-button, [role=button], [class*=dropdown]',
        );
    }
    if (!ctl) return false;
    P.clickEl(ctl);
    await wait(500);
    return true;
  };
  const pickOption = async (txt: string) => {
    const els = Array.from(
      w.document.querySelectorAll(
        '.gc-list-control-item-text, [role=option], .gc-dialog-list-item, [title], [aria-label], [class*=list-option-container]',
      ),
    ).filter((e: any) => {
      const t = (e.textContent || '').trim();
      return (
        (t === txt ||
          e.getAttribute('title') === txt ||
          e.getAttribute('aria-label') === txt) &&
        e.getBoundingClientRect().width > 0
      );
    });
    if (!els.length) return 'no opt ' + txt;
    P.clickEl(els[els.length - 1]);
    await wait(300);
    return 'ok';
  };

  /* ---------- Border: Medium line, Outline preset, Diagonal Up, Accent 2 color ---------- */
  reset();
  sh().setSelection(7, 2, 1, 1);
  await P.openFC();
  await P.tab('Border');
  out.push({
    line: await clickAria('Medium', '[role=radio]'),
    preset: await clickAria(
      'Outline',
      'button,[role=button],[class*=line-button]',
    ),
    diagUp: await clickAria(
      'Diagonal Up Line',
      'button,[role=button],[class*=line-button]',
    ),
  });
  const c1 = await openCombo('Color:');
  out.push({
    colorCombo: c1,
    color: c1 ? await pickOption('Accent 2') : 'skip',
  });
  await P.ok();
  out.push({ borderStyle: styleFull() });

  /* ---------- Fill: red back, Grid pattern, Accent 1 pattern color ---------- */
  reset();
  sh().setSelection(7, 2, 1, 1);
  await P.openFC();
  await P.tab('Fill');
  {
    // standard row colors: aria/title may be the hex or the color name; probe both
    let r: string = 'no red';
    for (const cand of ['#FF0000', 'Red', 'rgb(255, 0, 0)']) {
      r = await clickAria(
        cand,
        '[role=option],[title],[aria-label],[class*=color]',
      );
      if (r === 'ok') break;
    }
    out.push({ back: r });
  }
  const ps = await openCombo('Pattern Style:');
  out.push({ patCombo: ps, pat: ps ? await pickOption('Dark Grid') : 'skip' });
  const pc = await openCombo('Pattern Color:');
  out.push({
    patColorCombo: pc,
    patColor: pc ? await pickOption('Accent 1') : 'skip',
  });
  await P.ok();
  out.push({ fillStyle: styleFull() });

  /* ---------- Protection: Locked off, Hidden on ---------- */
  reset();
  sh().setSelection(7, 2, 1, 1);
  await P.openFC();
  await P.tab('Protection');
  out.push({
    locked: await clickAria('Locked', '[role=checkbox],[class*=check]'),
    hidden: await clickAria('Hidden', '[role=checkbox],[class*=check]'),
  });
  await P.ok();
  out.push({ protStyle: styleFull() });
  reset();
  return JSON.stringify(out);
}
