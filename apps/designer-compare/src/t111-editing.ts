/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 111 dev-only driver #5: Home > Editing (Fill, Clear, Find & Select) both sides.
export async function runEditing(P: any, phase: string): Promise<string> {
  const w: any = window;
  const wait = P.wait;
  const sh = () => w.__designerCompare.spread.getActiveSheet();
  const out: any = { phase };
  const leafs = (root: any) =>
    Array.from(root.querySelectorAll('*'))
      .filter(
        (e: any) =>
          e.children.length === 0 &&
          (e.textContent || '').trim() &&
          e.getBoundingClientRect().width > 0,
      )
      .map((e: any) => (e.textContent || '').trim());
  const closes = () =>
    Array.from(
      document.querySelectorAll('.gc-designer-ribbon-dropdown'),
    ).filter((f: any) => f.getBoundingClientRect().width > 0);
  const clearAllMenus = async () => {
    for (let i = 0; i < 5 && closes().length; i++) {
      document.body.click();
      await wait(180);
    }
  };
  const editingGroup = () =>
    Array.from(
      document.querySelectorAll('.gc-designer-ribbon-group, .gcd-ribbon-group'),
    ).find((e: any) => /^Editing$/.test((e.textContent || '').trim()));
  const openSub = async (label: string) => {
    await clearAllMenus();
    P.clickEl(editingGroup()!.querySelector('.dropdown-btn'));
    await wait(500);
    const fly = closes().pop();
    if (!fly) return null;
    const item = Array.from(fly.querySelectorAll('*'))
      .filter(
        (e: any) =>
          e.children.length === 0 && (e.textContent || '').trim() === label,
      )
      .pop();
    if (!item) return { flyout: [...new Set(leafs(fly))] };
    const r = item.getBoundingClientRect();
    const p = {
      bubbles: true,
      cancelable: true,
      view: w,
      clientX: r.left + r.width / 2,
      clientY: r.top + r.height / 2,
    };
    item.dispatchEvent(new w.MouseEvent('mouseenter', p));
    item.dispatchEvent(new w.MouseEvent('mouseover', p));
    await wait(450);
    P.clickEl(item);
    await wait(600);
    const flies = closes();
    return {
      top: [...new Set(leafs(flies[0]))],
      sub:
        flies.length > 1
          ? [...new Set(leafs(flies[flies.length - 1]))]
          : 'no submenu',
    };
  };

  if (phase === 'menus') {
    out.fill = await openSub('Fill');
    out.clear = await openSub('Clear');
    out.findSelect = await openSub('Find & Select');
    await clearAllMenus();
  } else if (phase === 'fill') {
    // series: numeric column then Fill > Series
    sh().setArray(20, 0, [[1], [2], [3], [null], [null], [null]]);
    sh().setSelection(20, 0, 6, 1);
    const r = await openSub('Fill');
    out.fillItems = r && r.sub && r.sub !== 'no submenu' ? r.sub : r && r.top;
    const fly = closes()[closes().length - 1];
    const series =
      fly &&
      Array.from(fly.querySelectorAll('*'))
        .filter(
          (e: any) =>
            e.children.length === 0 &&
            /series/i.test((e.textContent || '').trim()),
        )
        .pop();
    out.series = !!series;
    if (series) {
      P.clickEl(series);
      await wait(700);
    }
    out.afterSeries = JSON.stringify(sh().getArray(20, 0, 6, 1));
    // Fill Down
    sh().setArray(28, 0, [['x'], [null], [null]]);
    sh().setSelection(28, 0, 3, 1);
    await openSub('Fill');
    const fly2 = closes()[closes().length - 1];
    const down =
      fly2 &&
      Array.from(fly2.querySelectorAll('*'))
        .filter(
          (e: any) =>
            e.children.length === 0 &&
            /down/i.test((e.textContent || '').trim()),
        )
        .pop();
    if (down) {
      P.clickEl(down);
      await wait(500);
    }
    out.afterDown = JSON.stringify(sh().getArray(28, 0, 3, 1));
    await clearAllMenus();
  } else if (phase === 'clear') {
    sh().setValue(32, 0, 99);
    sh().setFormatter(32, 0, '0.00');
    sh().setStyle(
      32,
      0,
      Object.assign(new w.GC.Spread.Sheets.Style(), { backColor: '#ff0000' }),
      w.GC.Spread.Sheets.SheetArea.viewport,
    );
    try {
      sh().setComment(32, 0, 'hi');
    } catch {
      /* api diff */
    }
    const before = (() => {
      const a = sh().getActualStyle(32, 0) || {};
      return { fmt: a.formatter, back: a.backColor };
    })();
    out.before = JSON.stringify(before);
    const r = await openSub('Clear');
    out.clearItems = r && (r.sub !== 'no submenu' ? r.sub : r.top);
    const fly = closes()[closes().length - 1];
    const fmt =
      fly &&
      Array.from(fly.querySelectorAll('*'))
        .filter(
          (e: any) =>
            e.children.length === 0 &&
            /format/i.test((e.textContent || '').trim()),
        )
        .pop();
    if (fmt) {
      P.clickEl(fmt);
      await wait(500);
    }
    const after = (() => {
      const a = sh().getActualStyle(32, 0) || {};
      return { fmt: a.formatter, back: a.backColor };
    })();
    out.afterClearFormats = JSON.stringify(after);
    await clearAllMenus();
  }
  return JSON.stringify(out);
}
