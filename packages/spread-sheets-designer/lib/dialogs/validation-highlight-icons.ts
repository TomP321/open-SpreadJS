/** Built-in invalid-data flags; every glyph is drawn by this file. */
export const DV_ICONS: { name: string; path: string }[] = [
  { name: 'cross', path: 'M2 2l20 20M22 2L2 22' },
  { name: 'check', path: 'M4 13l5 6L20 5' },
  { name: 'warning', path: 'M12 2l10 20H2zM12 10v5m0 3v1' },
  {
    name: 'info',
    path: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 5v1m0 3v6',
  },
  { name: 'stop', path: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM6 12h12' },
  { name: 'arrow', path: 'M4 12h14m-5-6 6 6-6 6' },
  { name: 'dot', path: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z' },
  {
    name: 'star',
    path: 'm12 3 2.6 5.6 6 .7-4.4 4.1 1.2 5.9L12 16.3 6.6 19.4l1.2-5.9L3.4 9.3l6-.7z',
  },
];

export function iconDataUrl(path: string, color: string): string {
  const svgText = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="${path}" fill="none" stroke="${encodeURIComponent(color)}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `data:image/svg+xml;utf8,${svgText.replace(/#/g, '%23')}`;
}
