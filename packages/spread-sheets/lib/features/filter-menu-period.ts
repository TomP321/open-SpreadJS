import { Condition } from './conditions.ts';
import { ftext } from './filter-menu-conditions.ts';

const monthNames = () =>
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) =>
    new Date(2001, i, 1).toLocaleString(undefined, { month: 'long' }),
  );
/**
 * Nested "All Dates in Period" flyout for the date filter submenu (trial layout:
 * Quarter 1-4 then the month names); items apply the trial's
 * `{conType: dateExCondition, expectTypeId, expected}` period conditions
 * (quarter/month indexes are zero-based, trial-measured).
 */
export function attachPeriodFlyout(
  menu: HTMLElement,
  row: HTMLElement,
  applyOne: (condition: Condition) => void,
): void {
  const flyout = document.createElement('div');
  flyout.className = 'sheetsmith-filter-period-menu';
  flyout.setAttribute('role', 'menu');
  const quarters = ['Quarter 1', 'Quarter 2', 'Quarter 3', 'Quarter 4'];
  const items: { label: string; make: () => Condition }[] = [
    ...quarters.map((label, quarter) => ({
      label: ftext(`period.q${quarter}`, label),
      make: () => Condition.fromQuarter(quarter),
    })),
    ...monthNames().map((label, month) => ({
      label,
      make: () => Condition.fromMonth(month),
    })),
  ];
  for (const item of items) {
    const button = document.createElement('div');
    button.className = 'sheetsmith-filter-period-item';
    button.tabIndex = 0;
    button.setAttribute('role', 'menuitem');
    button.textContent = item.label;
    button.addEventListener('click', () => applyOne(item.make()));
    flyout.append(button);
  }
  const show = () => {
    flyout.style.display = 'block';
    flyout.style.left = `${menu.offsetWidth + 2}px`;
    flyout.style.top = `${row.offsetTop}px`;
    const overflow =
      flyout.getBoundingClientRect().right - (window.innerWidth - 5);
    if (overflow > 0)
      flyout.style.left = `${Math.max(0, menu.offsetLeft - flyout.offsetWidth - overflow)}px`;
    const bottom =
      flyout.getBoundingClientRect().bottom - (window.innerHeight - 5);
    if (bottom > 0)
      flyout.style.top = `${Math.max(0, row.offsetTop - bottom)}px`;
  };
  row.addEventListener('pointerenter', show);
  flyout.addEventListener('pointerleave', () => {
    flyout.style.display = 'none';
  });
  menu.append(flyout);
}
