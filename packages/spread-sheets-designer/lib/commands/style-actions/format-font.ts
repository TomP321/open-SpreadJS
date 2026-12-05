import { UNDERLINE_DECORATION } from '../../dialogs/number-format.ts';

export function applyFormatFont(
  data: Record<string, unknown>,
  set: (property: string, value: unknown) => void,
): void {
  if (data.fontFamily !== undefined) set('fontFamily', String(data.fontFamily));
  if (data.fontStyle !== undefined) {
    set(
      'fontStyle',
      /italic/i.test(String(data.fontStyle)) ? 'italic' : 'normal',
    );
    set('fontWeight', /bold/i.test(String(data.fontStyle)) ? 'bold' : 'normal');
  } else if (data.fontWeight !== undefined)
    set('fontWeight', String(data.fontWeight));
  if (data.fontSize !== undefined)
    set(
      'fontSize',
      /^\d+(?:\.\d+)?$/.test(String(data.fontSize))
        ? `${data.fontSize}pt`
        : String(data.fontSize),
    );
  if (data.underline !== undefined)
    set('textDecoration', String(data.underline) === 'None' ? 0 : 1);
  if (data.color !== undefined) set('foreColor', String(data.color));
  if (data.font !== undefined) {
    // The Font tab sends its whole widget state plus the set of touched fields; OK writes only
    // the touched members, matching the trial (probed: size/family edits alone leave foreColor
    // and textDecoration unset). textDecoration = underline bits | lineThrough(2).
    interface FontDraft {
      family: string;
      style: string;
      size: string;
      underline: number;
      strike: boolean;
      color: string;
      touched?: string[];
    }
    // The Font tab submits this widget state through the generic command payload.
    const font = data.font as FontDraft;
    const touched = font.touched ?? [
      'family',
      'style',
      'size',
      'underline',
      'strike',
      'color',
    ];
    if (touched.includes('family'))
      set('fontFamily', String(font.family) || undefined);
    if (touched.includes('style')) {
      /* TASK 149 (ex/fc font-style-italic/bold/bolditalic-ok, official): the trial stores the combo's
       * DISPLAY string verbatim in fontStyle (probed {fontStyle:'Italic'}, {fontStyle:'Bold'},
       * {fontStyle:'Bold Italic'}) and writes no fontWeight from this dialog; the CSS slots accept
       * style/weight in either order, so the canvas keeps rendering. */
      set('fontStyle', String(font.style) || 'Normal');
    }
    if (touched.includes('size')) {
      /* TASK 149 (ex/fc-font-size-abc-ok, official): even non-numeric sizes get the unit appended
       * (probed: typing "abc" stores fontSize "abcpt" and NO fontFamily — the trailing family name
       * in the shorthand parser ("abcpt Calibri") is what wrote a bogus fontFamily before). */
      const size = String(font.size ?? '').trim();
      if (size) set('fontSize', `${size}pt`);
    }
    if (touched.includes('color'))
      set('foreColor', font.color === '' ? '#000000' : String(font.color));
    if (touched.includes('underline') || touched.includes('strike'))
      set(
        'textDecoration',
        (UNDERLINE_DECORATION[Number(font.underline)] ?? 0) |
          (font.strike ? 2 : 0),
      );
  }
}
