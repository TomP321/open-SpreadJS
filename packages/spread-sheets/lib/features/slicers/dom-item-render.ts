import type { ItemSlicer } from './dom-item-slicer.ts';
import type { ItemSlicerDomState } from './dom-item-state.ts';
import { orderedEntries, displayText } from './state.ts';
import { resolveSlicerColor } from './styles.ts';
import { SLICER_BLANK_TEXT, slicerBlankLabel } from './types.ts';

export function refreshItemSlicerDom(receiver: ItemSlicer): void {
  // Internal view of the original receiver, keeping the private fields and prototype methods intact.
  const state = receiver as unknown as ItemSlicerDomState;
  if (!state.element || !state.slicerData) {
    state.rendered = false;
    return;
  }
  if (typeof state.element.querySelector !== 'function') return;
  const entries = orderedEntries(
    {
      slicerData: state.slicerData,
      columnName: () => state.columnName,
      sortState: () => state.props.sortState,
      showNoDataItems: () => state.props.showNoDataItems,
      showNoDataItemsInLast: () => state.props.showNoDataItemsInLast !== false,
    },
    false,
  );
  const selected =
    state.slicerData.getSelectedIndexes?.(state.columnName) ?? null;
  const header = String(state.props.captionName ?? state.columnName);
  const itemHeight = Number(state.props.itemHeight ?? 21) + 6;
  const rows = entries
    .map((entry: { index: number; text: string }, position: number) => {
      const isSelected =
        selected === null ? true : selected.includes(entry.index);
      const background = isSelected
        ? resolveSlicerColor('Accent 1 60')
        : '#FFFFFF';
      const border = isSelected ? '#999999' : '#CCCCCC';
      return (
        `<div class="gc-slicer-item" data-index="${entry.index}" style="position:absolute;left:6px;right:6px;` +
        `top:${Number(state.props.showHeader !== false ? 27 : 2) + position * itemHeight}px;height:${itemHeight - 3}px;` +
        `background:${background};border:1px solid ${border};border-radius:2px;box-sizing:border-box;` +
        `font:normal 11pt Calibri;color:#000;line-height:${itemHeight - 1}px;padding-left:4px;overflow:hidden;` +
        `white-space:nowrap;text-overflow:ellipsis">${entry.text === '' || entry.text === SLICER_BLANK_TEXT ? slicerBlankLabel() : displayText(entry.text)}</div>`
      );
    })
    .join('');
  const headerHtml =
    state.props.showHeader === false
      ? ''
      : `<div class="gc-slicer-header" style="position:absolute;left:0;right:0;top:0;height:26px;font:bold 11pt Calibri;` +
        `color:#000;border-bottom:1px solid ${resolveSlicerColor('Accent 1')};line-height:26px;padding-left:6px;` +
        `box-sizing:border-box;overflow:hidden;white-space:nowrap">${header}</div>`;
  state.element.style.position = state.element.style.position || 'relative';
  state.element.style.width = `${Number(state.props.width)}px`;
  state.element.style.height = `${Number(state.props.height)}px`;
  state.element.style.overflow = 'auto';
  state.element.innerHTML = `${headerHtml}<div class="gc-slicer-list" style="position:relative;height:${entries.length * itemHeight}px">${rows}</div>`;
  state.rendered = true;
}
