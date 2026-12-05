/**
 * Host detection for the Designer's own keyboard chords (TASK 107, measured on the trial with
 * `navigator.platform = 'MacIntel'`): the trial maps the command modifier to the platform — a
 * Mac fires its ribbon chords with Cmd only (Ctrl+B is ignored there), Windows/Linux with Ctrl
 * only (Cmd+B is ignored there).
 */
export function isMacHost(): boolean {
  // Browser-specific userAgentData is not declared on the standard Navigator interface.
  const browserNavigator = (
    typeof navigator === 'undefined' ? undefined : navigator
  ) as (Navigator & { userAgentData?: { platform?: string } }) | undefined;
  if (!browserNavigator) return false;
  return (
    /mac|iphone|ipad|ipod/i.test(
      browserNavigator.userAgentData?.platform ??
        browserNavigator.platform ??
        '',
    ) || /Macintosh|Mac OS X/.test(browserNavigator.userAgent ?? '')
  );
}

/** The chord modifier the trial uses on this platform: Cmd on a Mac, Ctrl elsewhere. */
export function commandModifier(event: {
  ctrlKey?: boolean;
  metaKey?: boolean;
}): boolean {
  return isMacHost()
    ? !!event.metaKey && !event.ctrlKey
    : !!event.ctrlKey && !event.metaKey;
}
