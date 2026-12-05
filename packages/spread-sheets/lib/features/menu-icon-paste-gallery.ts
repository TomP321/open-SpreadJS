import type { C2D } from './menu-icon-primitives.ts';
import { fr } from './menu-icon-primitives.ts';
import {
  clipHead24,
  BLUE,
  clipHead24Lite,
  clipboardFrame,
  clipHead24Wide,
} from './menu-icon-clipboard.ts';
import {
  digits123,
  percentBadgeLite,
  paintBrush,
  percentBadge,
  cursiveFx,
} from './menu-icon-paste-badges.ts';

/** 24px paste gallery: clipboard frame + per-command badge (all measured runs). */
export function drawPasteGallery24(c: C2D, kind: string) {
  const all = /pasteAll/i.test(kind);
  const wide = /pasteValuesFormatting|pasteFormulaFormatting/i.test(kind); // trial lays these out 2px right
  if (all) {
    clipHead24(c);
    fr(c, 0, 5, 3, 1, BLUE);
    fr(c, 14, 5, 3, 1, BLUE);
    fr(c, 0, 6, 18, 13, BLUE);
    fr(c, 1, 19, 8, 1, BLUE);
    fr(c, 2, 20, 7, 1, BLUE);
    // white document with 1px grey outline and folded top-right corner
    c.fillStyle = '#fdfdfd';
    c.beginPath();
    c.moveTo(10.5, 21.5);
    c.lineTo(10.5, 9.5);
    c.lineTo(17, 9.5);
    c.lineTo(20.5, 13);
    c.lineTo(20.5, 21.5);
    c.closePath();
    c.fill();
    c.strokeStyle = '#717171';
    c.lineWidth = 1;
    c.stroke();
    c.beginPath();
    c.moveTo(17, 9.5);
    c.lineTo(17, 13);
    c.lineTo(20.5, 13);
    c.stroke();
    return;
  }
  if (/pasteValues$|pasteFormatting/i.test(kind) && !wide) {
    // The Values and Formatting variants: left+bottom bar as one round-capped
    // stroke, right bar as short strokes where the trial leaves them visible.
    clipHead24Lite(c);
    const values = /pasteValues$/i.test(kind);
    clipboardFrame(
      c,
      1.25,
      5.5,
      16.25,
      values
        ? [[4.5, 14.25]]
        : [
            [4.5, 9.25],
            [17.25, 19.25],
          ],
    );
    if (values) digits123(c, 5);
    else {
      percentBadgeLite(c);
      paintBrush(c);
    }
    return;
  }
  if (wide) clipHead24Wide(c);
  else clipHead24(c);
  const leftX = wide ? 2 : 0;
  fr(c, leftX, 5, 3, 15, BLUE);
  const rightX = wide ? 18 : 14;
  let rightHeight = 1;
  switch (true) {
    case /pasteValues$/i.test(kind):
      rightHeight = 10;
      break;
    case /pasteFormatting/i.test(kind):
      rightHeight = 4;
      break;
    case /pasteFormulaFormatting/i.test(kind):
      rightHeight = 6;
      break;
  }
  fr(c, rightX, 5, 3, rightHeight, BLUE);
  switch (true) {
    case /pasteValues$/i.test(kind):
      fr(c, 0, 19, 6, 1, BLUE);
      fr(c, 1, 20, 5, 1, BLUE);
      fr(c, 2, 21, 3, 1, BLUE);
      break;
    case /pasteValuesFormatting/i.test(kind):
      fr(c, 2, 19, 5, 3, BLUE);
      break;
    case wide:
      fr(c, 2, 19, 8, 2, BLUE);
      fr(c, 3, 21, 6, 1, BLUE);
      break;
    default:
      fr(c, 0, 19, 9, 1, BLUE);
      fr(c, 1, 20, 8, 1, BLUE);
      fr(c, 2, 21, 6, 1, BLUE);
  }

  if (/pasteFormulaFormatting/i.test(kind)) {
    percentBadge(c);
    cursiveFx(c, 13, 13.5, 21, 9, 18.5, '#6a6a6a');
  } else if (/pasteValuesFormatting/i.test(kind)) {
    percentBadge(c);
    c.fillStyle = '#8f8f8f';
    c.font = '9px Arial, sans-serif';
    c.fillText('123', 7.5, 22.5);
  } else if (/pasteFormula$/i.test(kind)) {
    cursiveFx(c, 19, 9.5, 22.5, 11, 14.5, '#6a6a6a');
  }
}
