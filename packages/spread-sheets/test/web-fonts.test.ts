// @vitest-environment jsdom
// User request 2026-11-24: on a Mac without Office the cells drew a serif face. Where Calibri is missing the core adds a
// metric-compatible "Calibri" FontFace (renamed Carlito subset) and repaints when it has loaded.
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  _resetCalibriFallback,
  DEFAULT_CELL_FACES,
  ensureCalibriFallback,
  hasCalibri,
  watchWebFonts,
} from '../lib/features/web-fonts.ts';
import {
  CALIBRI_FALLBACK_BOLD,
  CALIBRI_FALLBACK_REGULAR,
} from '../lib/features/web-fonts-data.ts';

/** A canvas whose text width depends on the family only when `calibri` is installed. */
function fakeCanvas(calibri: boolean) {
  let font = '';
  const context = {
    set font(value: string) {
      font = value;
    },
    get font() {
      return font;
    },
    measureText: () => ({
      width:
        calibri && /Calibri/.test(font)
          ? 100
          : font.includes('monospace')
            ? 120
            : font.includes('sans-serif')
              ? 110
              : 115,
    }),
  };
  return vi
    .spyOn(document, 'createElement')
    .mockImplementation(((tag: string) =>
      tag === 'canvas'
        ? { getContext: () => context }
        : document.createElementNS(
            'http://www.w3.org/1999/xhtml',
            tag,
          )) as never);
}

function fakeFonts() {
  const target = new EventTarget();
  const added: { family: string; descriptors: FontFaceDescriptors }[] = [];
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: Object.assign(target, {
      add: (face: { family: string; descriptors: FontFaceDescriptors }) =>
        added.push(face),
    }),
  });
  vi.stubGlobal(
    'FontFace',
    class {
      constructor(
        readonly family: string,
        readonly source: ArrayBuffer,
        readonly descriptors: FontFaceDescriptors,
      ) {}
      load() {
        return Promise.resolve(this);
      }
    },
  );
  return { target, added };
}

describe('Calibri fallback for canvas text', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document, 'fonts');
    _resetCalibriFallback();
  });

  it('detects an installed Calibri by its text width', () => {
    fakeCanvas(true);
    expect(hasCalibri()).toBe(true);
    vi.restoreAllMocks();
    fakeCanvas(false);
    expect(hasCalibri()).toBe(false);
  });

  it('adds a regular and a bold "Calibri" face once, only when Calibri is missing', async () => {
    fakeCanvas(false);
    const { added } = fakeFonts();
    expect(await ensureCalibriFallback()).toBe(true);
    expect(await ensureCalibriFallback()).toBe(true);
    expect(added.map((face) => [face.family, face.descriptors.weight])).toEqual(
      [
        ['Calibri', '400'],
        ['Calibri', '700'],
      ],
    );
  });

  it('adds nothing when Calibri is installed', async () => {
    fakeCanvas(true);
    const { added } = fakeFonts();
    expect(await ensureCalibriFallback()).toBe(false);
    expect(added).toEqual([]);
  });

  it('repaints on loadingdone until the renderer is destroyed', async () => {
    fakeCanvas(true);
    const { target } = fakeFonts();
    const repaint = vi.fn();
    const abort = new AbortController();
    watchWebFonts(abort.signal, repaint);
    target.dispatchEvent(new Event('loadingdone'));
    expect(repaint).toHaveBeenCalledTimes(1);
    abort.abort();
    target.dispatchEvent(new Event('loadingdone'));
    expect(repaint).toHaveBeenCalledTimes(1);
  });

  it('ships WOFF2 data for the default faces', () => {
    expect(DEFAULT_CELL_FACES).toEqual(['11pt Calibri', 'bold 11pt Calibri']);
    for (const data of [CALIBRI_FALLBACK_REGULAR, CALIBRI_FALLBACK_BOLD])
      expect(atob(data).slice(0, 4)).toBe('wOF2');
  });
});
