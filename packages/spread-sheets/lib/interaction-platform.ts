/** macOS / iOS: the platform whose "delete" key is Backspace and whose multi-select modifier is Cmd. */
export function isMacPlatform(): boolean {
  // Chromium exposes optional UA data absent from the standard DOM declarations.
  const nav:
    (Navigator & { userAgentData?: { platform?: string } }) | undefined =
    typeof navigator === 'undefined' ? undefined : navigator;
  if (!nav) return false;
  return (
    /mac|iphone|ipad|ipod/i.test(
      nav.userAgentData?.platform ?? nav.platform ?? '',
    ) || /Macintosh|Mac OS X/.test(nav.userAgent ?? '')
  );
}

/* TASK 143 (Mac battery `s-ctrl-shift-home`, `s-ctrl-shift-end`, `f-nf-percent`, `n-ctrl-home`,
 * `n-ctrl-end` and the chord sweep `.probe/t143/keys-{official,ours}.json`): the official Mac
 * build registers this chord family on the LITERAL Ctrl key (Excel-for-Mac legacy); the same
 * chords under Cmd are inert on a Mac page. Key tuples are [keyCode, ctrl, shift, alt, meta]. */
export const MAC_LITERAL_CTRL_CHORDS: Map<string, string> = new Map([
  ['36:1:0:0:0', 'navigationFirst'], // Ctrl+Home -> A1
  ['35:1:0:0:0', 'navigationLast'], // Ctrl+End -> the sheet's last cell (not the used range)
  ['36:1:1:0:0', 'selectionFirst'], // Ctrl+Shift+Home extends to A1
  ['35:1:1:0:0', 'selectionLast'], // Ctrl+Shift+End extends to the sheet end
  ['53:1:1:0:0', 'formatPercent'], // Ctrl+Shift+5 writes `0%`
]);

export const MAC_LITERAL_CTRL_COMMANDS: Set<string> = new Set([
  'formatPercent',
  'selectionFirst',
  'selectionLast',
]);

/** TASK 125: true in the real Gecko engine (`mozInnerScreenX` is Firefox-only; absent from
 *  Chromium and from jsdom, so unit tests and the Chromium gates never take the Gecko paths). */
export function isGeckoRuntime(): boolean {
  return typeof window !== 'undefined' && 'mozInnerScreenX' in window;
}

/** TASK 125: the trial keys its wheel pipeline off the UA string, not the engine (see the wheel
 *  handler): Firefox claims it with "Firefox" in the UA. */
export function isFirefoxUserAgent(): boolean {
  const nav = typeof navigator === 'undefined' ? undefined : navigator;
  return !!nav && /firefox/i.test(nav.userAgent ?? '');
}
