/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 111 dev-only driver: Home > Styles gallery probe (both sides, same script).
export async function runStyles(P: any): Promise<string> {
  const w: any = window;
  const wait = P.wait;
  const openGallery = async (groupTitle: string) => {
    const groups = Array.from(
      document.querySelectorAll('.gcd-ribbon-group, .gc-designer-ribbon-group'),
    );
    const grp = groups.find((e: any) => {
      const title = (
        e.querySelector('.gc-designer-ribbon-group-title') || {
          textContent: '',
        }
      ).textContent.trim();
      const text = (e.textContent || '').trim();
      return (
        title === groupTitle ||
        text === groupTitle ||
        (text.startsWith(groupTitle) && text.length <= groupTitle.length + 4)
      );
    });
    if (!grp) return 'no group ' + groupTitle;
    const dd =
      grp.querySelector('.dropdown-btn') ||
      grp.querySelector('[class*=list-btn]') ||
      grp.querySelector('[class*=hover-item]');
    if (!dd) return 'no dropdown in ' + groupTitle;
    P.clickEl(dd);
    await wait(650);
    const fly = document.querySelector('.gc-designer-ribbon-dropdown');
    if (!fly) return 'no flyout ' + groupTitle;
    const r = fly.getBoundingClientRect();
    const items = Array.from(
      fly.querySelectorAll('[role=option], [title], [aria-label]'),
    )
      .map((e: any) =>
        (
          e.getAttribute('title') ||
          e.getAttribute('aria-label') ||
          (e.textContent || '').trim()
        ).trim(),
      )
      .filter((t: string) => t && t.length < 30);
    const texts = Array.from(fly.querySelectorAll('*'))
      .filter(
        (e: any) => e.children.length === 0 && (e.textContent || '').trim(),
      )
      .map((e: any) => (e.textContent || '').trim());
    return {
      size: [Math.round(r.width), Math.round(r.height)],
      items: [...new Set(items)],
      texts: [...new Set(texts)].slice(0, 40),
    };
  };
  const close = async () => {
    document.dispatchEvent(
      new w.KeyboardEvent('keydown', {
        key: 'Escape',
        keyCode: 27,
        which: 27,
        bubbles: true,
      }),
    );
    await wait(350);
  };
  const out: any = {};
  out.cellStyles = await openGallery('Styles');
  await close();
  return JSON.stringify(out);
}
