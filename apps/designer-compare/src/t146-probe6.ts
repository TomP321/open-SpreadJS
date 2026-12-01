/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 146 probe 6: enumerate the rendered ribbon's clickable command nodes (data-command /
// title attributes) on this side — black-box DOM observation.

export function commandNodes(): any[] {
  const out: any[] = [];
  document.querySelectorAll('[data-command]').forEach((e: any) => {
    const r = e.getBoundingClientRect();
    out.push({
      dc: e.getAttribute('data-command'),
      title: e.getAttribute('title') || e.getAttribute('aria-label') || '',
      txt: (e.textContent || '').trim().slice(0, 24),
      visible: r.width > 0 && r.height > 0,
    });
  });
  return out;
}
