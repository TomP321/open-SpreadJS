/* eslint-disable @typescript-eslint/no-explicit-any */
import './style.css';
import { applyWorkbookContract } from './workbook-script';
// TASK 147 dev battery: context menus, status bar, name box / formula bar, side panels.
// Registers window.__t147; every function is lazy so load order does not matter.
import './t147-batt';

const params = new URLSearchParams(location.search);
const side = params.get('side');
const embed = params.get('embed') === '1';

// TASK 107 probe switch: `?mac=1` makes the side page look like a MacBook to the
// code it loads (navigator.platform/userAgent before any package is imported), so
// Cmd-style shortcuts can be compared with the official behaviour on macOS.
// TASK 143: `?platform=mac` is the symmetric switch to `?platform=win` (same emulation).
const mac = params.get('mac') === '1' || params.get('platform') === 'mac';
// TASK 112 probe switch: `?platform=win` makes the side page look like Windows to the
// code it loads (navigator.platform/userAgent before any package is imported) so the
// Windows shortcut/mouse behaviour can be compared with the official on real Windows.
const win = params.get('platform') === 'win';
function emulatePlatform() {
  if (mac) {
    const UA =
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
    Object.defineProperty(Navigator.prototype, 'platform', {
      get: () => 'MacIntel',
      configurable: true,
    });
    Object.defineProperty(Navigator.prototype, 'userAgent', {
      get: () => UA,
      configurable: true,
    });
  } else if (win) {
    const UA =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
    Object.defineProperty(Navigator.prototype, 'platform', {
      get: () => 'Win32',
      configurable: true,
    });
    Object.defineProperty(Navigator.prototype, 'userAgent', {
      get: () => UA,
      configurable: true,
    });
  }
}

async function bootSide(host: HTMLElement) {
  emulatePlatform();
  const result =
    side === 'official'
      ? await (await import('./official')).bootOfficial(host)
      : await (await import('./ours')).bootOurs(host);
  const spread = result.designer.getWorkbook();
  applyWorkbookContract(spread);
  (window as any).__designerCompare = { ...result, spread, ready: true };
  document.body.dataset.ready = 'true';
}

function layout() {
  const root = document.getElementById('root')!;
  const d = document.createElement('div');
  d.style.cssText = 'display:flex;width:100%;height:100%';
  const lang = params.get('lang') === 'it' ? '&lang=it' : '';
  const macParam = mac ? '&mac=1' : win ? '&platform=win' : '';
  const left = document.createElement('iframe');
  left.name = 'official';
  left.title = 'official';
  left.src = location.pathname + `?side=official&embed=1${lang}${macParam}`;
  left.style.cssText =
    'flex:1;border:0;border-right:1px solid #888;height:100%';
  const right = document.createElement('iframe');
  right.name = 'ours';
  right.title = 'ours';
  right.src = location.pathname + `?side=ours&embed=1${lang}${macParam}`;
  right.style.cssText = 'flex:1;border:0;height:100%';
  d.append(left, right);
  root.append(d);
}

if (!side) {
  layout();
} else if (embed) {
  document.body.style.width = '100%';
  document.body.style.height = '100%';
  const host = document.createElement('div');
  host.id = 'designer-host';
  host.style.cssText = 'width:100%;height:100%;position:relative';
  document.getElementById('root')!.append(host);
  bootSide(host).catch((error) => {
    console.error(error);
    document.body.dataset.error = String(error?.stack ?? error);
    const pre = document.createElement('pre');
    pre.textContent = String(error?.stack ?? error);
    document.getElementById('root')!.append(pre);
  });
} else {
  const host = document.createElement('div');
  host.id = 'designer-host';
  host.style.cssText = 'width:100%;height:100%';
  document.getElementById('root')!.append(host);
  bootSide(host).catch((error) => {
    console.error(error);
    document.body.dataset.error = String(error?.stack ?? error);
  });
}
