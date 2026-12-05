/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 111 dev-only driver #9: View tab workflows (freeze, gridlines, headers, zoom).
// Runs the SAME script on both sides and dumps sheet/spread state + ribbon check-state.
export async function viewProbe(P: any, which: string): Promise<string> {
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
  const groups = () =>
    Array.from(
      document.querySelectorAll('.gc-designer-ribbon-group, .gcd-ribbon-group'),
    ).filter((g: any) => g.getBoundingClientRect().width > 0);
  const findBtn = (label: string) =>
    groups()
      .flatMap((g: any) => Array.from(g.querySelectorAll('*')))
      .find(
        (e: any) =>
          e.children.length === 0 &&
          (e.textContent || '').trim() === label &&
          e.getBoundingClientRect().width > 0,
      );
  const state = () => {
    const s = sh();
    const g = (name: string) => {
      try {
        const v = s.options.gridline;
        return name === 'h'
          ? !!v.showHorizontalGridline
          : !!v.showVerticalGridline;
      } catch {
        return null;
      }
    };
    const st: any = {
      frozen: (() => {
        try {
          return [
            s.frozenRowCount(),
            s.frozenColumnCount(),
            s.frozenTrailingRowCount(),
            s.frozenTrailingColumnCount(),
          ];
        } catch {
          return 'ERR';
        }
      })(),
      gridH: g('h'),
      gridV: g('v'),
      rowHdr: (() => {
        try {
          return !!s.options.rowHeaderVisible;
        } catch {
          return null;
        }
      })(),
      colHdr: (() => {
        try {
          return !!s.options.colHeaderVisible;
        } catch {
          return null;
        }
      })(),
      zoom: (() => {
        try {
          return Math.round(s.zoom() * 100);
        } catch {
          return 'ERR';
        }
      })(),
      spreadOpt: (() => {
        try {
          const o = sp().options;
          return {
            tabStrip: o.tabStripVisible,
            hScroll: o.showHorizontalScrollbar,
            vScroll: o.showVerticalScrollbar,
          };
        } catch {
          return 'ERR';
        }
      })(),
    };
    return st;
  };
  if (which === 'dump') {
    await clickTab('View');
    out.buttons = groups()
      .map((g: any) => {
        const items = Array.from(g.querySelectorAll('*'))
          .filter((e: any) => {
            if (e.children.length !== 0 && !e.getAttribute('aria-label'))
              return false;
            const r = e.getBoundingClientRect();
            if (r.width <= 0) return false;
            const t = (e.textContent || '').trim();
            const a = e.getAttribute('aria-label') || '';
            const ti = e.getAttribute('title') || '';
            const cls = (e.className || '').toString();
            const isBtn =
              /gc-designer-ribbon|gc-btn|button|dropdown-btn|list-btn/.test(
                cls,
              ) || e.tagName === 'BUTTON';
            return isBtn && (t || a || ti)
              ? {
                  t: t.slice(0, 24),
                  a,
                  ti,
                  cls: cls.slice(0, 44),
                  x: Math.round(r.x),
                  w: Math.round(r.width),
                }
              : null;
          })
          .filter(Boolean);
        return items;
      })
      .filter((x: any) => x.length);
    // open each dropdown found (caret buttons) one by one
    out.dropdowns = [];
    const caretOf = (label: string) => {
      const b = findBtn(label);
      if (!b) return null;
      const bb = b as any;
      const host = bb.closest('[data-command]') || bb.parentElement;
      return host;
    };
    for (const label of [
      'Freeze Panes',
      'Show/Hide',
      'Tab Strip',
      'Zoom',
      'Viewport',
      'Pane',
    ]) {
      const host = caretOf(label);
      if (!host) {
        out.dropdowns.push({ label, err: 'no host' });
        continue;
      }
      P.clickEl(
        host.querySelector(
          '.gc-designer-ribbon-list-hover-item[class*=dropdown]',
        ) ||
          host.querySelector('[class*=dropdown]') ||
          host,
      );
      await wait(500);
      const fly = Array.from(
        document.querySelectorAll('.gc-designer-ribbon-dropdown'),
      )
        .filter((f: any) => f.getBoundingClientRect().width > 0)
        .pop();
      out.dropdowns.push({
        label,
        items: fly
          ? Array.from(fly.querySelectorAll('*'))
              .filter(
                (e: any) =>
                  e.children.length === 0 &&
                  (e.textContent || '').trim() &&
                  e.getBoundingClientRect().width > 0,
              )
              .map((e: any) => (e.textContent || '').trim().slice(0, 28))
          : 'NO FLYOUT',
      });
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
      await wait(200);
      document.body.click();
      await wait(250);
    }
    out.state = state();
    await clickTab('Home');
    return JSON.stringify(out);
  }
  out.before = state();
  await clickTab('View');
  const cmd = (name: string) => {
    const el = document.querySelector('[data-command="ribbon.' + name + '"]');
    if (!el) return false;
    P.clickEl(el);
    return true;
  };
  switch (which) {
    case 'freeze-panes': {
      sh().setActiveCell(2, 2);
      sh().setSelection(2, 2, 1, 1);
      await wait(200);
      if (!cmd('viewportFreezePanes')) out.err = 'no viewportFreezePanes';
      await wait(700);
      break;
    }
    case 'freeze-top-row':
    case 'freeze-first-col':
    case 'freeze-bottom-row':
    case 'freeze-last-col': {
      const label = {
        'freeze-top-row': 'Freeze Top Row',
        'freeze-first-col': 'Freeze First Column',
        'freeze-bottom-row': 'Freeze Bottom Row',
        'freeze-last-col': 'Freeze Last Column',
      }[which];
      if (which === 'freeze-bottom-row') {
        sh().setActiveCell(2, 0);
        await wait(150);
      }
      if (which === 'freeze-last-col') {
        sh().setActiveCell(0, 2);
        await wait(150);
      }
      const host = document.querySelector(
        '[data-command="ribbon.viewportFreezePanes"]',
      );
      if (!host) {
        out.err = 'no viewportFreezePanes host';
        break;
      }
      const caret =
        host.querySelector(
          '.gc-designer-ribbon-list-hover-item[class*=dropdown]',
        ) || host.querySelector('[class*=dropdown]');
      P.clickEl(caret || host);
      await wait(500);
      const fly = Array.from(
        document.querySelectorAll('.gc-designer-ribbon-dropdown'),
      )
        .filter((f: any) => f.getBoundingClientRect().width > 0)
        .pop();
      const item =
        fly &&
        Array.from(fly.querySelectorAll('*')).find(
          (e: any) =>
            e.children.length === 0 &&
            (e.textContent || '').trim() === label &&
            e.getBoundingClientRect().width > 0,
        );
      if (!item) {
        out.err = 'no ' + label;
        break;
      }
      P.clickEl(item);
      await wait(700);
      break;
    }
    case 'unfreeze': {
      if (!cmd('unfreezePanes')) out.err = 'no unfreezePanes';
      await wait(700);
      break;
    }
    case 'zoom-default': {
      if (!cmd('zoomDefault')) out.err = 'no zoomDefault';
      await wait(700);
      break;
    }
    case 'grid-h': {
      const b = findBtn('Horizontal Gridlines');
      if (b) {
        P.clickEl(b);
        await wait(600);
      } else out.err = 'no Horizontal Gridlines';
      break;
    }
    case 'grid-v': {
      const b = findBtn('Vertical Gridlines');
      if (b) {
        P.clickEl(b);
        await wait(600);
      } else out.err = 'no Vertical Gridlines';
      break;
    }
    case 'rowheader': {
      const b = findBtn('Row Header');
      if (b) {
        P.clickEl(b);
        await wait(600);
      } else out.err = 'no Row Header';
      break;
    }
    case 'colheader': {
      const b = findBtn('Column Header');
      if (b) {
        P.clickEl(b);
        await wait(600);
      } else out.err = 'no Column Header';
      break;
    }
    case 'tabstrip': {
      const b = findBtn('Tab Strip');
      if (b) {
        P.clickEl(b);
        await wait(600);
      } else out.err = 'no Tab Strip';
      break;
    }
    case 'showhide': {
      const b = findBtn('Focus Cell');
      if (b) {
        P.clickEl(b);
        await wait(600);
      } else out.err = 'no Focus Cell';
      break;
    }
    case 'zoom-dialog': {
      const b = findBtn('Zoom');
      if (b) {
        P.clickEl(b);
        await wait(800);
      } else {
        out.err = 'no Zoom';
        break;
      }
      const dlg = P.dlg();
      if (dlg) {
        out.dlgText = (dlg.innerText || '').replace(/\s+/g, ' ').slice(0, 200);
        const inp = Array.from(dlg.querySelectorAll('input')).find(
          (e: any) => e.getBoundingClientRect().width > 20,
        );
        if (inp) out.zoomInput = (inp as any).value;
        const ok = Array.from(dlg.querySelectorAll('button')).find((bt: any) =>
          /^ok$/i.test((bt.textContent || '').trim()),
        );
        if (inp) {
          P.setValue(inp, '150');
          await wait(200);
        }
        if (ok) {
          P.clickEl(ok);
          await wait(700);
        }
      } else out.dlgText = 'NO DIALOG';
      break;
    }
    case 'zoom-to-selection': {
      sh().setActiveCell(8, 4);
      sh().setSelection(8, 4, 3, 3);
      await wait(200);
      const b = findBtn('Zoom to Selection');
      if (b) {
        P.clickEl(b);
        await wait(700);
      } else out.err = 'no Zoom to Selection';
      break;
    }
  }
  out.after = state();
  await clickTab('Home');
  return JSON.stringify(out);
}
