/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 111 comparison lib: dev-only helper evaluated into a side page
// (?side=ours / ?side=official) from browser probes. Dumps are saved to
// localStorage (same origin) under t111:<key>:<side> so a run on one side can
// be diffed against the other side's run. Never imported by the shipped app.
export function install(): any {
  const w: any = window;
  if (w.__P) return 'already on ' + w.__P.side;
  const side = location.search.indexOf('official') >= 0 ? 'official' : 'ours';
  const wait = (ms: number) => new Promise((r) => w.setTimeout(r, ms));
  const P: any = { side, wait };
  P.clickEl = (el: any) => {
    if (typeof el === 'string') el = w.document.querySelector(el);
    if (!el) return 'no el';
    const r = el.getBoundingClientRect();
    const p = {
      bubbles: true,
      cancelable: true,
      view: w,
      clientX: r.left + r.width / 2,
      clientY: r.top + r.height / 2,
    };
    el.dispatchEvent(new w.MouseEvent('mousedown', p));
    el.dispatchEvent(new w.MouseEvent('mouseup', p));
    el.dispatchEvent(new w.MouseEvent('click', p));
    return 'ok';
  };
  P.dlg = () => w.document.querySelector('.gc-designer-dialog');
  P.dlgRect = () => {
    const d = P.dlg();
    if (!d) return null;
    const r = d.getBoundingClientRect();
    return {
      w: Math.round(r.width),
      h: Math.round(r.height),
      x: Math.round(r.x),
      y: Math.round(r.y),
    };
  };
  P.openFC = async (tab?: string) => {
    const D = w.__designerCompare.designer;
    if (D.showFormatCells) D.showFormatCells(tab);
    else {
      // trial: open through the visible Number group dialog launcher (classic ribbon at >=1280)
      const el = w.document.querySelector('[aria-label=indicatorNumbers]');
      if (!el) return 'no launcher';
      P.clickEl(el);
    }
    await wait(900);
    return P.dlgRect();
  };
  P.tab = async (name: string) => {
    const d = P.dlg();
    if (!d) return 'no dialog';
    const el = Array.from(
      d.querySelectorAll(
        '[class*=tabstrip-item], [role=tab], [class*=tab-item]',
      ),
    ).find((e: any) => (e.textContent || '').trim() === name);
    if (!el) return 'no tab ' + name;
    P.clickEl(el);
    await wait(450);
    return name;
  };
  P.selTab = () => {
    const d = P.dlg();
    if (!d) return null;
    return Array.from(
      d.querySelectorAll(
        '[class*=tabstrip-item], [role=tab], [class*=tab-item]',
      ),
    )
      .filter((e: any) =>
        /selected|active|current|ui-state-active/.test(
          (e.className || '').toString(),
        ),
      )
      .map((e: any) => (e.textContent || '').trim());
  };
  /* semantic dump of the dialog: visible leaf texts, inputs, geometry */
  P.dump = () => {
    const d = P.dlg();
    if (!d) return null;
    const texts: string[] = [];
    const inputs: any[] = [];
    d.querySelectorAll('*').forEach((e: any) => {
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const tag = e.tagName.toLowerCase();
      if (tag === 'input')
        inputs.push({
          ty: e.getAttribute('type') || 'text',
          v: e.value,
          ph: e.getAttribute('placeholder') || '',
          dis: !!e.disabled,
          x: Math.round(r.x),
          y: Math.round(r.y),
          w: Math.round(r.width),
        });
      else if (tag === 'textarea')
        inputs.push({
          ty: 'textarea',
          v: e.value,
          ph: '',
          dis: !!e.disabled,
          x: Math.round(r.x),
          y: Math.round(r.y),
          w: Math.round(r.width),
        });
      if (e.children.length === 0) {
        const t = (e.textContent || '').trim();
        if (t)
          texts.push(
            t.slice(0, 40) + '@' + Math.round(r.x) + ',' + Math.round(r.y),
          );
      }
    });
    return { rect: P.dlgRect(), texts, inputs };
  };
  P.clickText = async (txt: string) => {
    const d = P.dlg();
    if (!d) return 'no root';
    const els = Array.from(d.querySelectorAll('*')).filter(
      (e: any) =>
        (e.textContent || '').trim() === txt &&
        e.children.length === 0 &&
        e.getBoundingClientRect().width > 0,
    );
    if (!els.length) return 'no text ' + txt;
    const r = P.clickEl(els[els.length - 1]);
    await wait(400);
    return r;
  };
  P.setCell = (r: number, c: number) => {
    const sh = w.__designerCompare.spread.getActiveSheet();
    sh.setActiveCell(r, c);
    sh.setSelection(r, c, 1, 1);
  };
  P.save = (key: string, v: unknown) => {
    localStorage.setItem('t111:' + key + ':' + side, JSON.stringify(v));
    return key + ':' + side;
  };
  P.close = async () => {
    const d = P.dlg();
    if (!d) return 'closed';
    const c = Array.from(d.querySelectorAll('button')).find((b: any) =>
      /cancel/i.test(b.textContent || ''),
    );
    if (c) P.clickEl(c);
    await wait(350);
    return P.dlg() ? 'still open' : 'closed';
  };
  P.ok = async () => {
    const d = P.dlg();
    if (!d) return 'no dialog';
    const c = Array.from(d.querySelectorAll('button')).find((b: any) =>
      /^ok$/i.test((b.textContent || '').trim()),
    );
    P.clickEl(c);
    await wait(550);
    return P.dlg() ? 'still open' : 'ok';
  };
  P.style = (r: number, c: number) => {
    const rng = w.__designerCompare.spread
      .getActiveSheet()
      .getRange(r, c, 1, 1);
    const g = (f: string) => {
      try {
        return (rng as any)[f]();
      } catch {
        return 'ERR';
      }
    };
    const b = (v: any) =>
      v && typeof v === 'object' && 'color' in v
        ? [v.color, v.style, (v as any).lineStyle]
        : v === undefined
          ? null
          : v;
    return {
      font: g('font'),
      fontSize: g('fontSize'),
      fore: g('foreColor'),
      back: g('backColor'),
      fmt: g('formatter'),
      hA: g('hAlign'),
      vA: g('vAlign'),
      ind: g('textIndent'),
      wrap: g('wordWrap'),
      shrink: g('shrinkToFit'),
      dec: g('textDecoration'),
      top: b(g('borderTop')),
      bottom: b(g('borderBottom')),
      left: b(g('borderLeft')),
      right: b(g('borderRight')),
      diag: b(g('diagonal')),
      locked: g('locked'),
      pattern: g('backPattern'),
      patternColor: g('backPatternColor'),
    };
  };
  P.setValue = (el: any, v: string) => {
    if (typeof el === 'string') el = P.dlg().querySelector(el);
    if (!el) return 'no input';
    const proto =
      el.tagName === 'TEXTAREA'
        ? w.HTMLTextAreaElement.prototype
        : w.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, v);
    el.dispatchEvent(new w.Event('input', { bubbles: true }));
    el.dispatchEvent(new w.Event('change', { bubbles: true }));
    return 'set ' + v;
  };
  w.__P = P;
  return 'P installed on ' + side;
}
