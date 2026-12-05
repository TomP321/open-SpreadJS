import type { C2D } from './menu-icon-primitives.ts';
import { drawMenuSort } from './menu-icon-sort.ts';
import { drawMenuCut, drawMenuCopy } from './menu-icon-cut-copy.ts';
import { drawMenuComment } from './menu-icon-comment.ts';
import {
  drawMenuListCheck,
  drawMenuFilter,
  drawMenuCheck,
} from './menu-icon-filter.ts';
import { drawPasteGallery24 } from './menu-icon-paste-gallery.ts';
import { drawPasteBadge16 } from './menu-icon-paste-badge.ts';

/** Draw the art for one icon in native 1x pixel space. `dim` is the disabled variant. */
export function drawMenuArt(c: C2D, kind: string, size: number, dim = false) {
  c.lineWidth = 1;
  c.lineJoin = 'round';
  c.lineCap = 'butt';
  c.textBaseline = 'alphabetic';

  if (/sort|asc|desc/i.test(kind)) {
    drawMenuSort(c, kind);
    return;
  }

  if (/cut/i.test(kind)) {
    drawMenuCut(c);
    return;
  }

  if (/copy/i.test(kind)) {
    drawMenuCopy(c);
    return;
  }

  if (/paste/i.test(kind)) {
    if (size === 24) drawPasteGallery24(c, kind);
    else drawPasteBadge16(c);
    return;
  }

  if (/comment/i.test(kind)) {
    drawMenuComment(c, kind);
    return;
  }

  if (/listcheck/i.test(kind)) {
    drawMenuListCheck(c, size);
    return;
  }

  if (/clear|filter/i.test(kind)) {
    drawMenuFilter(c, size, dim);
    return;
  }

  if (/check/i.test(kind)) {
    drawMenuCheck(c, kind);
    return;
  }
}
