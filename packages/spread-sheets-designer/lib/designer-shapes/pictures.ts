import type { DesignerApi as Designer } from '../designer-api.ts';
import { topCell, activeSheet } from '../commands/actions.ts';
import { rangeToPixels } from '../commands/insert.ts';

/** Runs after a real mouse drag on the sheet; when the tool expects a range it hands the range to onDone. */
export async function placePicture(
  d: Designer,
  mode: 'in' | 'over',
): Promise<void> {
  const file = await pickImageFile(d);
  if (!file) return;
  if (mode === 'in')
    d.runUndoable('applyPictureInCell', { data: { src: file.src } });
  else {
    /* TASK 158 (`.probe/t158/off3.json`): the trial inserts a PICTURE SHAPE named
     * "Picture N" at the top-left cell + 20 px with the image's NATIVE pixel size
     * (an 8x8 png stayed 8x8 at (20,20) — same anchoring law the paste-linked
     * picture uses, TASK 77). `sheet.pictures` stays empty on both sides. */
    const at = topCell(activeSheet(d));
    const origin = rangeToPixels(activeSheet(d), {
      row: at.row,
      col: at.col,
      rowCount: 1,
      colCount: 1,
    });
    const size = await naturalImageSize(file.src);
    d.runUndoable('applyPicture', {
      data: {
        src: file.src,
        box: {
          x: origin.x + 20,
          y: origin.y + 20,
          width: size.width,
          height: size.height,
        },
      },
    });
  }
  d.invalidate();
}

/** Natural pixel size of a data-URL image; falls back to the trial's dialog default 180x140-ish box. */
function naturalImageSize(
  src: string,
): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () =>
      resolve({
        width: img.naturalWidth || 100,
        height: img.naturalHeight || 100,
      });
    img.onerror = () => resolve({ width: 100, height: 100 });
    img.src = src;
  });
}

/** Opens the native file picker for picture insertion; resolves with a data URL. */
export function pickImageFile(
  _d: Designer,
): Promise<{ src: string; name: string } | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.dataset.command = 'pictureFileInput';
    input.style.cssText = 'position:absolute;left:-9999px';
    input.onchange = () => {
      const file = input.files?.[0];
      input.remove();
      if (!file) {
        resolve(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = () =>
        resolve({ src: String(reader.result ?? ''), name: file.name });
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    };
    document.body.appendChild(input);
    input.click();
  });
}
