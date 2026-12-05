import type { FontParts } from './style-font-types.ts';
import { quoteFontFamily } from './style-font-family.ts';
import type { Style } from './primitive-style.ts';

/** The trial's canonical shorthand order: style, weight, size, family (multi-word families quoted). */
export function composeFontParts(parts: FontParts): string | undefined {
  const composed = [
    parts.fontStyle,
    parts.fontWeight,
    parts.fontSize,
    parts.fontFamily === undefined
      ? undefined
      : quoteFontFamily(String(parts.fontFamily)),
  ].filter(Boolean);
  return composed.length ? composed.join(' ') : undefined;
}

/** The shorthand a style reports: the composition of its own current font long-hands. */
export function composeFont(style: Style): string | undefined {
  return composeFontParts(fontPartsSnapshot(style));
}
export function fontPartsSnapshot(style: Style): FontParts {
  return {
    fontStyle: style.fontStyle as string,
    fontWeight: style.fontWeight as string,
    fontSize: style.fontSize as string,
    fontFamily: style.fontFamily as string,
  };
}
