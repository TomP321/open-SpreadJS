/** The panel item-menu items, in the trial's order (separators after the
 *  Move group and after the area group; the value-field last row differs). */
export function pivotItemMenuItems(
  isValue: boolean,
): { text: string; command: string; separator?: boolean }[] {
  const items: { text: string; command: string; separator?: boolean }[] = [
    { text: 'Move Up', command: 'pivotItemMoveUp' },
    { text: 'Move Down', command: 'pivotItemMoveDown' },
    { text: 'Move to Beginning', command: 'pivotItemMoveBeginning' },
    { text: 'Move to End', command: 'pivotItemMoveEnd' },
    {
      text: 'Move to Report Filter',
      command: 'pivotItemToFilter',
      separator: true,
    },
    { text: 'Move to Row Labels', command: 'pivotItemToRows' },
    { text: 'Move to Column Labels', command: 'pivotItemToColumns' },
    { text: 'Move to Values', command: 'pivotItemToValues' },
    { text: 'Remove Field', command: 'pivotItemRemove', separator: true },
  ];
  items.push(
    isValue
      ? { text: 'Value Field Settings...', command: 'pivotItemValueSettings' }
      : { text: 'Field Settings...', command: 'pivotItemFieldSettings' },
  );
  return items;
}
