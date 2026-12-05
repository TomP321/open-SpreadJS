/**
 * Canvas text and the default cell font.
 *
 * The default cell font is "11pt Calibri", the same as the official component. Calibri ships with Windows and Office only, so
 * on macOS without Office and on Linux the browser drew cell text with a serif fallback. Where Calibri is missing, we add a
 * FontFace named "Calibri" built from "Sheetsmith Calibri Fallback". That is a Latin subset of Carlito, which has the same
 * metrics as Calibri, so column widths and wrapping stay the same (web-fonts-data.ts, SIL OFL 1.1).
 * - With Calibri installed (or aliased by the system, e.g. Carlito through fontconfig), nothing is added or downloaded.
 * - The font data is a separate module imported on demand, so ESM bundles split it out and only fetch it when needed.
 * - Canvas text already drawn is not redrawn by the browser when a face arrives, so each renderer repaints on `loadingdone`.
 * - Italic and bold italic use the browser's synthetic slant of these two faces.
 */
// Keep the literal tuple type for callers of the font matcher.
export const DEFAULT_CELL_FACES = [
  '11pt Calibri',
  'bold 11pt Calibri',
] as const;

let installing: Promise<boolean> | undefined;

/** `true` when the browser has a real Calibri (or a metric alias): its text width differs from both generic fallbacks. */
export function hasCalibri(doc: Document = document): boolean {
  const context = doc.createElement('canvas').getContext?.('2d');
  if (!context) return true; // no canvas (jsdom, workers): nothing to draw, nothing to fix
  const sample = 'mmmmmmmmmmlli 0123456789 WQ';
  const width = (font: string) => {
    context.font = font;
    return context.measureText(sample).width;
  };
  return ['monospace', 'serif', 'sans-serif'].every(
    (generic) => width(`72px Calibri, ${generic}`) !== width(`72px ${generic}`),
  );
}

/** Adds the Calibri fallback faces once per page when Calibri is missing. Resolves `true` when faces were added. */
export function ensureCalibriFallback(
  doc: Document = document,
): Promise<boolean> {
  const fonts = doc.fonts;
  if (!fonts || typeof FontFace === 'undefined' || typeof atob === 'undefined')
    return Promise.resolve(false);
  installing ??= (async () => {
    if (hasCalibri(doc)) return false;
    const data = await import('./web-fonts-data.ts');
    const faces = [
      new FontFace('Calibri', decode(data.CALIBRI_FALLBACK_REGULAR), {
        weight: '400',
        style: 'normal',
      }),
      new FontFace('Calibri', decode(data.CALIBRI_FALLBACK_BOLD), {
        weight: '700',
        style: 'normal',
      }),
    ];
    for (const face of faces) fonts.add(face);
    await Promise.all(faces.map((face) => face.load()));
    return true;
  })().catch(() => false);
  return installing;
}

function decode(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

/** Called by each renderer: install the fallback if needed and repaint whenever fonts finish loading. */
export function watchWebFonts(signal: AbortSignal, repaint: () => void): void {
  const fonts = typeof document === 'undefined' ? undefined : document.fonts;
  if (!fonts) return;
  if (typeof fonts.addEventListener === 'function')
    fonts.addEventListener('loadingdone', () => repaint(), { signal });
  void ensureCalibriFallback().then((added) => {
    if (added && !signal.aborted) repaint();
  });
}

/** Test hook: forget the once-per-page installation. */
export function _resetCalibriFallback(): void {
  installing = undefined;
}
