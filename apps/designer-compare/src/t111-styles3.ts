/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 111 dev-only driver #3: full Home > Styles workflows (apply, table style,
// New Cell Style, Manage Cell States modify/delete) — run identically on both sides.
export async function runStyles3(P: any): Promise<string> {
  const w: any = window;
  const wait = P.wait;
  const sh = () => w.__designerCompare.spread.getActiveSheet();
  const wb = () => w.__designerCompare.spread;
  const out: any = {};
  const groups = () =>
    Array.from(
      document.querySelectorAll('.gc-designer-ribbon-group, .gcd-ribbon-group'),
    );
  const stylesGroup = () =>
    groups().find((e: any) => /^Styles$/.test((e.textContent || '').trim()));
  const flyouts = () =>
    Array.from(
      document.querySelectorAll('.gc-designer-ribbon-dropdown'),
    ).filter((f: any) => f.getBoundingClientRect().width > 0);
  const leafs = (root: any) =>
    Array.from(root.querySelectorAll('*'))
      .filter(
        (e: any) =>
          e.children.length === 0 &&
          (e.textContent || '').trim() &&
          e.getBoundingClientRect().width > 0,
      )
      .map((e: any) => (e.textContent || '').trim());
  const findLeaf = (root: any, txt: string) =>
    Array.from(root.querySelectorAll('*'))
      .filter(
        (e: any) =>
          e.children.length === 0 &&
          (e.textContent || '').trim() === txt &&
          e.getBoundingClientRect().width > 0,
      )
      .pop();
  const hover = async (el: any) => {
    const r = el.getBoundingClientRect();
    const p = {
      bubbles: true,
      cancelable: true,
      view: w,
      clientX: r.left + r.width / 2,
      clientY: r.top + r.height / 2,
    };
    el.dispatchEvent(new w.MouseEvent('mouseenter', p));
    el.dispatchEvent(new w.MouseEvent('mouseover', p));
    el.dispatchEvent(new w.MouseEvent('mousemove', p));
    await wait(400);
  };
  const openStylesSub = async (label: string) => {
    for (let i = 0; i < 3 && flyouts().length; i++) {
      P.clickEl(document.body);
      await wait(250);
    }
    P.clickEl(stylesGroup()!.querySelector('.dropdown-btn') || stylesGroup()!);
    await wait(600);
    const fly = flyouts().pop();
    if (!fly) return null;
    const item = findLeaf(fly, label);
    if (!item) return null;
    await hover(item);
    P.clickEl(item);
    await wait(750);
    return flyouts().pop() || fly;
  };

  /* A. apply built-in style 'Good' to C8 */
  try {
    sh().setStyle(
      7,
      2,
      new w.GC.Spread.Sheets.Style(),
      w.GC.Spread.Sheets.SheetArea.viewport,
    );
    sh().setValue(7, 2, 250);
    sh().setSelection(7, 2, 1, 1);
    const gal = await openStylesSub('Cell Styles');
    const good = gal ? findLeaf(gal, 'Good') : null;
    out.A_foundGood = !!good;
    if (good) {
      P.clickEl(good);
      await wait(600);
    }
    const a: any = sh().getActualStyle(7, 2) || {};
    out.A_good = {
      back: a.backColor,
      fore: a.foreColor,
      fmt: a.formatter,
      font: a.font,
      border: !!(a.borderTop && a.borderTop.color),
    };
  } catch (e: any) {
    out.A_err = e.message;
  }

  /* B. Format Table gallery contents + apply first Custom style to A1:F5 */
  try {
    const gal = await openStylesSub('Format Table');
    out.B_exists = !!gal;
    if (gal) {
      const r = gal.getBoundingClientRect();
      out.B_size = [Math.round(r.width), Math.round(r.height)];
      const t = [...new Set(leafs(gal))];
      out.B_items = t.slice(0, 60);
      const cs1 =
        findLeaf(gal, 'Custom Style 1') ||
        Array.from(gal.querySelectorAll('[title]'))
          .filter((e: any) =>
            /Custom Style 1$/.test(e.getAttribute('title') || ''),
          )
          .pop();
      sh().setSelection(0, 0, 5, 6);
      out.B_click = !!cs1;
      if (cs1) {
        P.clickEl(cs1);
        await wait(800);
      }
      const tables = sh().tables.all();
      out.B_tables = tables.map((t2: any) => ({
        name: t2.name(),
        row: t2.row(),
        col: t2.col(),
        rc: t2.rowCount(),
        cc: t2.columnCount(),
        style: t2.style(),
        hdr: t2.hasHeader(),
        sRow: t2.startRow(),
        fRow: t2.filterButtonRowCount(),
        hdrRow: t2.headerRowCount(),
        tot: t2.showTotals(),
      }));
    }
  } catch (e: any) {
    out.B_err = e.message;
  }

  /* C. New Cell Style dialog -> create MyStyle111 */
  try {
    sh().setSelection(7, 2, 1, 1);
    const gal = await openStylesSub('Cell Styles');
    const nc = gal ? findLeaf(gal, 'New Cell Style...') : null;
    out.C_foundNew = !!nc;
    if (nc) {
      P.clickEl(nc);
      await wait(900);
    }
    const dlg = P.dlg();
    out.C_dialog = dlg
      ? {
          title: (
            (
              dlg.querySelector('.gc-designer-dialog-header') ||
              dlg.querySelector('[class*=header]') ||
              {}
            ).textContent || ''
          ).trim(),
          inputs: Array.from(dlg.querySelectorAll('input,button'))
            .filter((e: any) => e.getBoundingClientRect().width > 0)
            .map(
              (e: any) =>
                e.tagName +
                ':' +
                ((e.value || e.textContent || '') + '').trim().slice(0, 22) +
                (e.getAttribute('aria-label')
                  ? '[' + e.getAttribute('aria-label') + ']'
                  : ''),
            ),
        }
      : 'no dialog';
    if (dlg) {
      const name = Array.from(dlg.querySelectorAll('input')).find(
        (e: any) => e.getBoundingClientRect().width > 0,
      );
      if (name) P.setValue(name, 'MyStyle111');
      await wait(250);
      const ok = Array.from(dlg.querySelectorAll('button')).find((b: any) =>
        /^ok$/i.test((b.textContent || '').trim()),
      );
      if (ok) {
        P.clickEl(ok);
        await wait(600);
      }
    }
    out.C_named = (() => {
      try {
        const s = wb().getNamedStyle('MyStyle111');
        return s
          ? JSON.stringify({
              back: s.backColor,
              fore: s.foreColor,
              fmt: s.formatter,
              font: s.font,
            })
          : null;
      } catch (e: any) {
        return 'ERR ' + e.message;
      }
    })();
  } catch (e: any) {
    out.C_err = e.message;
  }

  /* D. Manage Cell States: list contains MyStyle111? Modify -> dialog opens? Delete -> gone */
  try {
    const gal = await openStylesSub('Cell Styles');
    const mc = gal ? findLeaf(gal, 'Manage Cell States') : null;
    out.D_foundManage = !!mc;
    if (mc) {
      P.clickEl(mc);
      await wait(900);
    }
    const dlg = P.dlg();
    out.D_dialog = dlg
      ? {
          title: (
            (
              dlg.querySelector('.gc-designer-dialog-header') ||
              dlg.querySelector('[class*=header]') ||
              {}
            ).textContent || ''
          ).trim(),
          text: (dlg.innerText || '').replace(/\s+/g, ' ').slice(0, 200),
          btns: Array.from(dlg.querySelectorAll('button'))
            .filter((e: any) => e.getBoundingClientRect().width > 0)
            .map((e: any) => (e.textContent || '').trim())
            .filter(Boolean),
        }
      : 'no dialog';
    if (dlg) {
      // select the style row
      const row = findLeaf(dlg, 'MyStyle111');
      if (row) {
        P.clickEl(row);
        await wait(400);
      }
      out.D_rowFound = !!row;
      // Delete button
      const del = Array.from(dlg.querySelectorAll('button')).find((b: any) =>
        /^delete$/i.test((b.textContent || '').trim()),
      );
      out.D_hasDelete = !!del;
      if (del) {
        P.clickEl(del);
        await wait(500);
      }
      out.D_afterDelete = (() => {
        try {
          return !!wb().getNamedStyle('MyStyle111');
        } catch (e: any) {
          return 'ERR ' + e.message;
        }
      })();
      const close = Array.from(dlg.querySelectorAll('button')).find((b: any) =>
        /close|cancel|^ok$/i.test((b.textContent || '').trim()),
      );
      if (close) {
        P.clickEl(close);
        await wait(400);
      }
    }
  } catch (e: any) {
    out.D_err = e.message;
  }

  /* E. gallery hover delete affordance on a custom style (create one quickly first) */
  try {
    if (!wb().getNamedStyle('HoverTest111'))
      wb().addNamedStyle(
        (() => {
          const s = new w.GC.Spread.Sheets.Style();
          s.name = 'HoverTest111';
          s.backColor = '#ffeedd';
          wb().addNamedStyle(s);
          return s;
        })(),
      );
  } catch (e: any) {
    out.E_addErr = e.message;
  }
  try {
    const gal = await openStylesSub('Cell Styles');
    const row = gal
      ? Array.from(gal.querySelectorAll('[title]')).find(
          (e: any) => (e.getAttribute('title') || '') === 'HoverTest111',
        )
      : null;
    out.E_foundCustom = !!row;
    if (row) {
      await hover(row);
      const kids = Array.from(row.parentElement!.querySelectorAll('*'))
        .map((e: any) => (e.className || '').toString())
        .filter((c: string) => /del|remove|clear/i.test(c));
      out.E_hoverDel = kids.slice(0, 5);
    }
  } catch (e: any) {
    out.E_err = e.message;
  }

  /* F. New Table Style dialog */
  try {
    for (let i = 0; i < 3 && flyouts().length; i++) {
      P.clickEl(document.body);
      await wait(250);
    }
    const gal = await openStylesSub('Format Table');
    const nt = gal ? findLeaf(gal, 'New Table Style...') : null;
    out.F_found = !!nt;
    if (!nt && gal)
      out.F_items = [...new Set(leafs(gal))].filter((t: string) =>
        /new|clear/i.test(t),
      );
    if (nt) {
      P.clickEl(nt);
      await wait(900);
    }
    const dlg = P.dlg();
    out.F_dialog = dlg
      ? {
          title: (
            (
              dlg.querySelector('.gc-designer-dialog-header') ||
              dlg.querySelector('[class*=header]') ||
              {}
            ).textContent || ''
          ).trim(),
          text: (dlg.innerText || '').replace(/\s+/g, ' ').slice(0, 260),
        }
      : 'no dialog';
    if (dlg) {
      const cancel = Array.from(dlg.querySelectorAll('button')).find((b: any) =>
        /cancel|close/i.test(b.textContent || ''),
      );
      if (cancel) P.clickEl(cancel);
      await wait(350);
    }
  } catch (e: any) {
    out.F_err = e.message;
  }

  return JSON.stringify(out);
}
