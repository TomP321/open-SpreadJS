import React from 'react';
import { themedIcon, useIconStyle } from './icon-theme.ts';
import { icons } from './icons/catalog.ts';
import { fallbackIcons } from './icons/fallback.tsx';

/**
 * Hand-authored, multi-colour ribbon icon set. Every glyph is vector geometry
 * defined here (paths, shapes, stroke font outlines — never <text> nodes, so
 * no DOM text leaks into accessibility/inventory scans); no artwork is taken
 * from another product. Icons are drawn on a 32-unit grid so a 16px/24px CSS
 * box maps to exact device pixels at DPR 1/2.
 *
 * Colours follow the reference Designer's accent system measured from its
 * rendered ribbon (black-box screenshots): action blue #367fc9, light blue
 * fills #81befc/#99bee3/#bfdefd, accent orange #fa7541, yellow #ffca00,
 * green #45ba6f, red #e65249, neutrals #666/#b2b2b2/#d8d8d8.
 */
/* Font-outline attributions for the catalog imported above (details beside the paths):
 * Home letter glyphs: Carlito outlines (Copyright 2013 The Carlito Project Authors;
 * https://github.com/googlefonts/carlito, SIL Open Font License 1.1, https://scripts.sil.org/OFL).
 * Insert Function, AutoSum and Themes: Liberation Serif outlines (Copyright (c) 2010 Google Corporation;
 * Copyright (c) 2012 Red Hat, Inc.; SIL Open Font License 1.1).
 * Paste, number and cell-editor menus also use these fonts' outlines, converted to paths
 * with fontTools. See the letter and menu refinement modules under ./icons/.
 */
interface IconProps {
  className?: string;
  size?: number;
}
const themedIcons: Record<string, React.ReactNode> = Object.fromEntries(
  Object.entries(icons).map(([name, content]) => [
    name,
    themedIcon(name, content),
  ]),
);
const themedFallback = themedIcon('', fallbackIcons.default);

/** Hex colours used by an icon definition (used by tests to assert multi-colour art). */
export function iconColourCount(className?: string): number {
  const node = themedIcons[className ?? ''];
  if (!node) return 0;
  const colours = new Set<string>();
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!React.isValidElement<React.SVGProps<SVGElement>>(value)) return;
    const { fill, stroke, children } = value.props;
    for (const colour of [fill, stroke])
      if (typeof colour === 'string' && colour !== 'none') colours.add(colour);
    React.Children.forEach(children, visit);
  };
  visit(node);
  return colours.size;
}

export function hasIcon(className?: string): boolean {
  return !!className && !!icons[className];
}

export const DesignerIcon: React.FC<IconProps> = ({ className, size = 16 }) => {
  const style = useIconStyle();
  const content = themedIcons[className ?? ''] ?? themedFallback;
  return (
    <svg
      className={className}
      style={style}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="none"
      aria-hidden="true"
      focusable="false"
      shapeRendering="geometricPrecision"
      data-icon={className ?? ''}
    >
      {content}
    </svg>
  );
};

export const iconClassToName = (iconClass?: string): string => iconClass ?? '';
