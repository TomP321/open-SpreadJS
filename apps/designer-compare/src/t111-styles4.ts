/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 111 dev-only driver #4: apply a Format as Table gallery style through the UI
// and dump the resulting table + resolved styles. Run identically on both sides.
export async function runApplyTable(P: any, name: string): Promise<string> {
  const w: any = window;
  const wait = P.wait;
  const sh = () => w.__designerCompare.spread.getActiveSheet();
  const out: any = { name };
  try {
    // remove pre-existing tables for a clean start
    sh()
      .tables.all()
      .forEach((t: any) => sh().tables.remove(t.name()));
    sh().setSelection(0, 0, 5, 6);
    const g = Array.from(
      document.querySelectorAll('.gc-designer-ribbon-group, .gcd-ribbon-group'),
    ).find((e: any) => /^Styles$/.test((e.textContent || '').trim()));
    P.clickEl(g!.querySelector('.dropdown-btn'));
    await wait(600);
    const fly = Array.from(
      document.querySelectorAll('.gc-designer-ribbon-dropdown'),
    )
      .filter((f: any) => f.getBoundingClientRect().width > 0)
      .pop();
    const item = Array.from(fly!.querySelectorAll('*'))
      .filter(
        (e: any) =>
          e.children.length === 0 &&
          (e.textContent || '').trim() === 'Format Table',
      )
      .pop();
    const r0 = item!.getBoundingClientRect();
    const p0 = {
      bubbles: true,
      cancelable: true,
      view: w,
      clientX: r0.left + r0.width / 2,
      clientY: r0.top + r0.height / 2,
    };
    item!.dispatchEvent(new w.MouseEvent('mouseenter', p0));
    item!.dispatchEvent(new w.MouseEvent('mouseover', p0));
    await wait(500);
    P.clickEl(item);
    await wait(800);
    const flies = Array.from(
      document.querySelectorAll('.gc-designer-ribbon-dropdown'),
    ).filter((f: any) => f.getBoundingClientRect().width > 0);
    const gal = flies[flies.length - 1];
    const th = Array.from(gal.querySelectorAll('[title]')).find(
      (e: any) =>
        (e.getAttribute('title') || '').toLowerCase() === name.toLowerCase(),
    );
    out.clicked = !!th;
    if (th) {
      P.clickEl(th);
      await wait(900);
    }
    const tables = sh().tables.all();
    out.tables = tables.map((t: any) => {
      const r = t.range();
      const g = (f: string) => {
        try {
          return typeof t[f] === 'function' ? t[f]() : 'n/a';
        } catch {
          return 'ERR';
        }
      };
      return {
        name: t.name(),
        r: [r.row, r.col, r.rowCount, r.colCount],
        style: g('style'),
        styleName: g('getStyleName'),
        hdr: g('showHeader'),
        tot: g('showFooter'),
        bandR: g('bandRows'),
        bandC: g('bandColumns'),
        hCol: g('highlightFirstColumn'),
        lCol: g('highlightLastColumn'),
        fBtn: g('filterButtonVisible'),
        hdrIdx: g('headerIndex'),
        totIdx: g('footerIndex'),
      };
    });
    const s = (r: number, c: number) => {
      const a: any = sh().getActualStyle(r, c) || {};
      return {
        back: a.backColor,
        fore: a.foreColor,
        bold: a.font && /bold/.test(a.font),
        fmt: a.formatter,
        bottom: a.borderBottom
          ? [String(a.borderBottom.color).toUpperCase(), a.borderBottom.style]
          : null,
        top: a.borderTop
          ? [String(a.borderTop.color).toUpperCase(), a.borderTop.style]
          : null,
      };
    };
    out.cells = {
      hdr: s(0, 0),
      hdrB: s(0, 1),
      data: s(1, 0),
      dataB: s(1, 1),
      band: s(2, 1),
      last: s(4, 1),
      tot: s(5, 0),
    };
    out.json = JSON.stringify((sh().toJSON() as any).tables || null);
  } catch (e: any) {
    out.err = e.message;
  }
  return JSON.stringify(out);
}
