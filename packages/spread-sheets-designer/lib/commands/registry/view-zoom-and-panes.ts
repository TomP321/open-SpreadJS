import type { Spec } from './spec.ts';
import { rc } from './resources.ts';

export const createViewZoomAndPanesSpecs = (): Record<string, Spec> => ({
  zoom: {
    text: rc('zoom'),
    title: rc('zoom'),
    iconClass: 'ribbon-button-zoom',
    bigButton: true,
    maxWidth: 50,
  },
  zoomDefault: {
    text: rc('zoomDefault'),
    title: rc('zoomDefault'),
    iconClass: 'ribbon-button-zoomdefault',
    bigButton: true,
    maxWidth: 50,
  },
  zoomSelection: {
    text: rc('zoomSelection'),
    title: rc('zoomSelection'),
    iconClass: 'ribbon-button-zoomtoselection',
    bigButton: true,
    maxWidth: 70,
  },
  viewportFreezePanes: {
    text: rc('viewportFreezePanes'),
    title: rc('viewportFreezePanes'),
    iconClass: 'ribbon-button-freezepane',
    bigButton: true,
    dropdownMaxWidth: 200,
  },
  freezePanes: { text: rc('freezePanes'), title: rc('freezePanes') },
  freezeTopRow: { text: rc('freezeTopRow'), title: rc('freezeTopRow') },
  freezeFirstColumn: {
    text: rc('freezeFirstColumn'),
    title: rc('freezeFirstColumn'),
  },
  freezeBottomRow: {
    text: rc('freezeBottomRow'),
    title: rc('freezeBottomRow'),
  },
  freezeLastColumn: {
    text: rc('freezeLastColumn'),
    title: rc('freezeLastColumn'),
  },
  unfreezePanes: {
    text: rc('unfreezePanes'),
    title: rc('unfreezePanes'),
    iconClass: 'ribbon-button-unfreezepane',
    bigButton: true,
    maxWidth: 70,
  },
  selectionPaneButton: {
    text: rc('selectionPaneButtonText'),
    title: rc('selectionPaneButton'),
    type: 'checkbox',
    iconClass: 'gc-designer-selection-pane-ribbon',
    bigButton: true,
    maxWidth: 74,
  },
  commandPaletteButton: {
    text: rc('commandPaletteButtonText'),
    title: rc('commandPaletteButton'),
    iconClass: 'ribbon-button-command-palette',
    bigButton: true,
    maxWidth: 70,
  },
});
