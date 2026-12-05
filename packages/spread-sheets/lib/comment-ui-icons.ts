export type IconName = 'gear' | 'pencil' | 'trash' | 'check' | 'close';

/** Small stroke icons drawn by us (no stock or vendor assets). */
export function iconSvg(
  name: IconName,
  size = 16,
  color = 'currentColor',
): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 16 16');
  const paths: Record<IconName, string[]> = {
    gear: [
      'M8 1.8v2.4M8 11.8v2.4M1.8 8h2.4M11.8 8h2.4M3.6 3.6l1.7 1.7M10.7 10.7l1.7 1.7M12.4 3.6l-1.7 1.7M5.3 10.7l-1.7 1.7',
    ],
    pencil: ['M2.4 11.2 10.6 3l2.8 2.8L5.2 14H2.4v-2.8Z'],
    trash: ['M2.8 4.4h10.4M6.4 4.4V2.8h3.2v1.6M4.4 4.4 5.2 14.2h5.6l.8-9.8'],
    check: ['M3 8.6 6.4 12 13 4.6'],
    close: ['M3.6 3.6l8.8 8.8M12.4 3.6l-8.8 8.8'],
  };
  for (const d of paths[name]) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', color);
    path.setAttribute('stroke-width', '1.5');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    svg.append(path);
  }
  if (name === 'gear') {
    const circle = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'circle',
    );
    circle.setAttribute('cx', '8');
    circle.setAttribute('cy', '8');
    circle.setAttribute('r', '2.8');
    circle.setAttribute('fill', 'none');
    circle.setAttribute('stroke', color);
    circle.setAttribute('stroke-width', '1.5');
    svg.append(circle);
  }
  return svg;
}
