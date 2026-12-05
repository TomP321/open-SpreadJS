/** The trial's paste font size (9 pt = 12 px) and the family it falls back to when the HTML has none. */
export const PASTE_FONT_SIZE = '12';
export const PASTE_FONT_FAMILY = "'Segoe UI', Helvetica, Verdana, sans-serif";
/**
 * TASK 136 (battery ui-excel-paste): the fallback when the pasted document has no `<style>` block.
 * TASK 142 (battery key ui-excel-paste, Firefox): the trial reads it from the ENGINE — Chromium
 * answers `'Times New Roman'`, Firefox `serif` (the generic name, unquoted) — so measure the
 * document's default font instead of hard-coding Chromium's answer.
 */
/**
 * The engine default family, shaped the way the trial writes it: quotes only when the name has
 * spaces (Chromium `Times New Roman` → `'Times New Roman'`, Firefox `serif` stays bare).
 * Probed per call (pastes are rare; unit tests can stub `getComputedStyle` per test).
 */
export function pasteFontBrowserDefault(): string {
  let family = PASTE_FONT_BROWSER_DEFAULT_FALLBACK;
  try {
    const probe = document.createElement('span');
    probe.style.display = 'none';
    // `font: initial` escapes the app stylesheet's font-family and lands on the engine default.
    probe.style.font = 'initial';
    probe.textContent = ' ';
    document.body.appendChild(probe);
    const f = getComputedStyle(probe).fontFamily;
    probe.remove();
    const first = (f ?? '').split(',')[0]?.trim();
    if (first) family = first;
  } catch {
    /* non-DOM environment: keep the fallback */
  }
  const bare = family.replace(/^['"]|['"]$/g, '');
  return /\s/.test(bare) ? `'${bare}'` : bare;
}
const PASTE_FONT_BROWSER_DEFAULT_FALLBACK = "'Times New Roman'";

/** pt → px (Excel writes `font-size:11.0pt`, the component stores px: 11 pt → 14.6667px). */
export function toPx(value: string): string {
  const pt = /^(-?[\d.]+)pt$/i.exec(value.trim());
  if (pt) return String(Math.round(((Number(pt[1]) * 96) / 72) * 1e4) / 1e4);
  const px = /^(-?[\d.]+)px$/i.exec(value.trim());
  if (px) return px[1];
  return value.trim();
}
