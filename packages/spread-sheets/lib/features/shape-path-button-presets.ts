import type { GeomCtx } from './shape-geometry-types.ts';
import { actionButton } from './shape-path-action-button.ts';

export function shapePathButtons(g: GeomCtx, prst: string): boolean {
  switch (prst) {
    case 'actionButtonHome':
      actionButton(g, 'home');
      return true;
    case 'actionButtonHelp':
      actionButton(g, '?');
      return true;
    case 'actionButtonInformation':
      actionButton(g, 'i');
      return true;
    case 'actionButtonBackorPrevious':
      actionButton(g, '<');
      return true;
    case 'actionButtonForwardorNext':
      actionButton(g, '>');
      return true;
    case 'actionButtonBeginning':
      actionButton(g, '|<');
      return true;
    case 'actionButtonEnd':
      actionButton(g, '>|');
      return true;
    case 'actionButtonReturn':
      actionButton(g, 'return');
      return true;
    case 'actionButtonDocument':
      actionButton(g, 'doc');
      return true;
    case 'actionButtonSound':
      actionButton(g, 'sound');
      return true;
    case 'actionButtonMovie':
      actionButton(g, 'film');
      return true;
    case 'actionButtonCustom':
      actionButton(g, '');
      return true;
  }
  return false;
}
