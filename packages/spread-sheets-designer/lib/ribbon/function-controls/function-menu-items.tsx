import { type MenuProps } from 'antd';
import type { CSSProperties } from 'react';
import type { DesignerApi } from '../../designer-api.ts';
import {
  functionDisplayName,
  moreFunctionCategories,
  ribbonFunctions,
} from '../../function-library.ts';
import { resource } from '../../app-helpers.ts';
import { FunctionCategoryGlyph } from './FunctionCategoryGlyph.tsx';

export function functionMenuItems(
  command: string,
  category: string,
): NonNullable<MenuProps['items']> {
  return ribbonFunctions(category).map((name) => {
    const label = functionDisplayName(name);
    return {
      key: name,
      label,
      title: label,
      'aria-label': label,
      'data-command': `ribbon.${command}`,
      'data-value': name,
      'data-text': label,
    };
  });
}

export function moreFunctionMenuItems(
  designer: DesignerApi,
  popupStyle: CSSProperties,
  onOpenCategory: (category: string) => void,
): NonNullable<MenuProps['items']> {
  return moreFunctionCategories.map((entry) => {
    const label = resource(designer, entry.label);
    return {
      key: entry.category,
      label,
      title: label,
      icon: <FunctionCategoryGlyph category={entry.category} />,
      'data-command': 'ribbon.moreFunctions',
      'data-value': entry.category,
      popupStyle,
      onTitleClick: () => onOpenCategory(entry.category),
      children: functionMenuItems('moreFunctions', entry.category),
    };
  });
}
