/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 111 dev-only driver #5b: Editing flyout sub-menus (Fill/Clear/Find) — hover the row's
// own dropdown. Same script both sides.
export async function editingSubs(P: any, label: string): Promise<string> {
  const wait = P.wait;
  const closes = () =>
    Array.from(
      document.querySelectorAll('.gc-designer-ribbon-dropdown'),
    ).filter((f: any) => f.getBoundingClientRect().width > 0);
  const leafs = (root: any) => [
    ...new Set(
      Array.from(root.querySelectorAll('*'))
        .filter(
          (e: any) =>
            e.children.length === 0 &&
            (e.textContent || '').trim() &&
            e.getBoundingClientRect().width > 0,
        )
        .map((e: any) => (e.textContent || '').trim()),
    ),
  ];
  for (let i = 0; i < 5 && closes().length; i++) {
    document.body.click();
    await wait(150);
  }
  const g = Array.from(
    document.querySelectorAll('.gc-designer-ribbon-group, .gcd-ribbon-group'),
  ).find((e: any) => /^Editing$/.test((e.textContent || '').trim()));
  P.clickEl(g!.querySelector('.dropdown-btn'));
  await wait(550);
  const fly = closes()[closes().length - 1];
  if (!fly) return 'no editing fly';
  // the row for the label: find its dropdown (own .dropdown-btn child or an element with aria-label)
  const row = Array.from(fly.querySelectorAll('[aria-label]')).find(
    (e: any) =>
      (e.getAttribute('aria-label') || '') === label &&
      e.className.toString().includes('list'),
  );
  if (!row) return 'no row ' + label + ' items=' + JSON.stringify(leafs(fly));
  const dd = row.querySelector('.dropdown-btn') || row;
  P.clickEl(dd);
  await wait(650);
  const flies = closes();
  const sub = flies.length > 1 ? flies[flies.length - 1] : null;
  return JSON.stringify({
    n: flies.length,
    items: sub ? leafs(sub) : leafs(fly),
  });
}
