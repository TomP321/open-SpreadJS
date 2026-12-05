/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 111 dev-only driver #10: Settings tab (General/ScrollBars/Calculation/Tab Strip/Spread Settings)
// and zoom re-verification with working state accessors.
export async function settingsProbe(P: any, which: string): Promise<string> {
  const w: any = window;
  const wait = P.wait;
  const sp = () => w.__designerCompare.spread;
  const sh = () => sp().getActiveSheet();
  const out: any = { which };
  const clickTab = async (name: string) => {
    const el = Array.from(
      document.querySelectorAll('.gc-designer-ribbon-tab-nav-text'),
    ).find((e: any) => {
      const t = (e.textContent || '').trim();
      return t === name || t === name + name;
    });
    if (!el) return false;
    P.clickEl(el);
    await wait(700);
    return true;
  };
  const state = () => {
    const s = sh();
    return {
      zoom: (() => {
        try {
          return Math.round(s.zoom() * 100);
        } catch {
          return 'ERR';
        }
      })(),
      tabStrip: sp().options.tabStripVisible,
      hScroll: sp().options.showHorizontalScrollbar,
      vScroll: sp().options.showVerticalScrollbar,
      calcMode: (() => {
        try {
          return sp().getCalcEngine
            ? 'has'
            : sp().options.calcMode !== undefined
              ? sp().options.calcMode
              : 'n/a';
        } catch {
          return 'ERR';
        }
      })(),
      optKeys: (() => {
        try {
          return Object.keys(sp().options)
            .filter((k) => /scroll|tab|calc|formula/i.test(k))
            .map((k) => k + '=' + sp().options[k]);
        } catch {
          return 'ERR';
        }
      })(),
    };
  };
  const dlgInfo = () => {
    const d = P.dlg();
    if (!d) return null;
    const b = d.getBoundingClientRect();
    const inputs = Array.from(
      d.querySelectorAll(
        'input,select,[role=checkbox],[class*=switch],[class*=radio]',
      ),
    )
      .filter((e: any) => e.getBoundingClientRect().width > 0)
      .map((e: any) => {
        const r = e.getBoundingClientRect();
        return (
          e.tagName +
          '(' +
          (e.getAttribute('type') || e.getAttribute('role') || '') +
          ',v=' +
          (e.value !== undefined ? String(e.value).slice(0, 12) : '?') +
          (e.checked ? ',on' : '') +
          ')@' +
          Math.round(r.x) +
          ',' +
          Math.round(r.y)
        );
      });
    return {
      rect: [Math.round(b.width), Math.round(b.height)],
      title: (d.querySelector('.gc-dialog-title')
        ? d.querySelector('.gc-dialog-title').textContent
        : ''
      ).trim(),
      text: (d.innerText || '').replace(/\s+/g, ' ').slice(0, 420),
      inputs,
    };
  };
  if (which === 'zoom-check') {
    await clickTab('View');
    out.before = state();
    P.clickEl(document.querySelector('[data-command="ribbon.zoom"]'));
    await wait(800);
    const dlg = P.dlg();
    if (dlg) {
      const inp = Array.from(dlg.querySelectorAll('input')).find(
        (e: any) => e.getBoundingClientRect().width > 20,
      );
      if (inp) {
        P.setValue(inp, '150');
        await wait(200);
      }
      const ok = Array.from(dlg.querySelectorAll('button')).find((b: any) =>
        /^ok$/i.test((b.textContent || '').trim()),
      );
      if (ok) {
        P.clickEl(ok);
        await wait(700);
      }
    }
    out.afterDialog150 = state();
    P.clickEl(document.querySelector('[data-command="ribbon.zoomDefault"]'));
    await wait(600);
    out.afterDefault = state();
    sh().setActiveCell(7, 6);
    sh().setSelection(7, 6, 2, 2);
    await wait(200);
    P.clickEl(document.querySelector('[data-command="ribbon.zoomSelection"]'));
    await wait(700);
    out.afterZoomSel = state();
    await clickTab('Home');
    return JSON.stringify(out);
  }
  // Settings tab: open each control, dump dialog/menu, close.
  await clickTab('Settings');
  out.state0 = state();
  const opens: Record<string, string> = {
    general: 'General',
    scrollbars: 'ScrollBars',
    calculation: 'Calculation',
    tabstrip2: 'Tab Strip',
    spreadsettings: 'Spread Settings',
  };
  if (opens[which]) {
    const groups = Array.from(
      document.querySelectorAll('.gc-designer-ribbon-group, .gcd-ribbon-group'),
    ).filter((g: any) => g.getBoundingClientRect().width > 0);
    const items = groups
      .flatMap((g: any) => Array.from(g.querySelectorAll('*')))
      .filter(
        (e: any) =>
          e.children.length === 0 &&
          (e.textContent || '').trim() === opens[which] &&
          e.getBoundingClientRect().width > 0,
      );
    if (!items.length) {
      out.err = 'no ' + opens[which];
      return JSON.stringify(out);
    }
    P.clickEl(items[items.length - 1]);
    await wait(800);
    out.dlg = dlgInfo();
    if (!out.dlg) {
      const fly = Array.from(
        document.querySelectorAll('.gc-designer-ribbon-dropdown'),
      )
        .filter((f: any) => f.getBoundingClientRect().width > 0)
        .pop();
      out.menu = fly
        ? Array.from(fly.querySelectorAll('*'))
            .filter(
              (e: any) =>
                e.children.length === 0 &&
                (e.textContent || '').trim() &&
                e.getBoundingClientRect().width > 0,
            )
            .map((e: any) => (e.textContent || '').trim().slice(0, 30))
        : 'NOTHING OPENED';
    }
    // dismiss
    const cancel =
      P.dlg() &&
      Array.from(P.dlg().querySelectorAll('button')).find((b: any) =>
        /cancel|close/i.test((b.textContent || '').trim()),
      );
    if (cancel) {
      P.clickEl(cancel);
      await wait(400);
    }
    document.dispatchEvent(
      new w.KeyboardEvent('keydown', {
        key: 'Escape',
        keyCode: 27,
        which: 27,
        bubbles: true,
        cancelable: true,
        view: w,
      }),
    );
    document.body.click();
    await wait(300);
  } else if (which === 'calc-manual') {
    // Settings > Calculation > Manual, then edit a cell and see if the formula recalcs.
    const groups = Array.from(
      document.querySelectorAll('.gc-designer-ribbon-group, .gcd-ribbon-group'),
    ).filter((g: any) => g.getBoundingClientRect().width > 0);
    const items = groups
      .flatMap((g: any) => Array.from(g.querySelectorAll('*')))
      .filter(
        (e: any) =>
          e.children.length === 0 &&
          (e.textContent || '').trim() === 'Calculation' &&
          e.getBoundingClientRect().width > 0,
      );
    if (!items.length) {
      out.err = 'no Calculation';
      return JSON.stringify(out);
    }
    P.clickEl(items[items.length - 1]);
    await wait(600);
    const fly = Array.from(
      document.querySelectorAll('.gc-designer-ribbon-dropdown'),
    )
      .filter((f: any) => f.getBoundingClientRect().width > 0)
      .pop();
    out.menu = fly
      ? Array.from(fly.querySelectorAll('*'))
          .filter(
            (e: any) =>
              e.children.length === 0 &&
              (e.textContent || '').trim() &&
              e.getBoundingClientRect().width > 0,
          )
          .map((e: any) => (e.textContent || '').trim().slice(0, 30))
      : 'NOTHING';
    const man =
      fly &&
      Array.from(fly.querySelectorAll('*')).find(
        (e: any) =>
          e.children.length === 0 &&
          /manual/i.test((e.textContent || '').trim()) &&
          e.getBoundingClientRect().width > 0,
      );
    if (man) {
      P.clickEl(man);
      await wait(600);
    }
    const s = sh();
    s.setValue(9, 5, 10);
    s.setValue(10, 5, 32);
    s.setFormula(11, 5, '=H10+H11');
    await wait(400);
    out.sum = s.getValue(11, 5);
    s.setValue(10, 5, 100);
    await wait(500);
    out.sumAfterEdit = s.getValue(11, 5);
    // calc status / recalc UI? try Calc Sheet button in the dropdown (open again)
    P.clickEl(items[items.length - 1]);
    await wait(500);
    const fly2 = Array.from(
      document.querySelectorAll('.gc-designer-ribbon-dropdown'),
    )
      .filter((f: any) => f.getBoundingClientRect().width > 0)
      .pop();
    if (fly2) {
      const calc = Array.from(fly2.querySelectorAll('*')).find(
        (e: any) =>
          e.children.length === 0 &&
          /^calculate now$|^calc$/i.test((e.textContent || '').trim()) &&
          e.getBoundingClientRect().width > 0,
      );
      if (calc) {
        P.clickEl(calc);
        await wait(600);
        out.sumAfterCalc = s.getValue(11, 5);
      } else
        out.fly2Items = Array.from(fly2.querySelectorAll('*'))
          .filter(
            (e: any) => e.children.length === 0 && (e.textContent || '').trim(),
          )
          .map((e: any) => (e.textContent || '').trim().slice(0, 24));
    }
    s.setValue(9, 5, null);
    s.setValue(10, 5, null);
    s.setFormula(11, 5, '');
    document.body.click();
    await wait(250);
  } else if (which === 'scrollbars') {
    // handled by opens above; this legacy alias kept for symmetry
  }
  await clickTab('Home');
  out.state1 = state();
  return JSON.stringify(out);
}
