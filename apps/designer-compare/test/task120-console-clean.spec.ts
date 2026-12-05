/* TASK 120 (RC4 sweep): the freeze/unfreeze-pane icons drew their hatch lines as an
 * unkeyed array of <path> elements, so React logged "Each child in a list should have a
 * unique key prop" on every Designer page load. The icons mount at boot (every ribbon tab
 * is in the DOM), so the warning is the first thing a developer sees in the console.
 * This pins our own console staying clean — no React development warnings from our code. */
import { test, expect } from '@playwright/test';
import { boot } from './helpers';

test('the ours designer page logs no React development warnings', async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning')
      consoleErrors.push(message.text());
  });
  await boot(page, 'ours');
  const reactWarnings = consoleErrors.filter((text) =>
    /unique "key" prop|React development|each child in a list/i.test(text),
  );
  expect(reactWarnings, `console: ${consoleErrors.join('\n')}`).toEqual([]);
});
