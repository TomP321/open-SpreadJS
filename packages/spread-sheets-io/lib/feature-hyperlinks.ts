import { address, obj, type RecordValue } from './common.ts';
import { tag } from './xml.ts';
import { type Relationship, REL } from './zip.ts';
export function writeHyperlinks(
  data: RecordValue,
  rels: Relationship[],
): string {
  const links: string[] = [];
  for (const [r, row] of Object.entries(data))
    for (const [c, raw] of Object.entries(obj(row))) {
      const h = obj(obj(raw).hyperlink);
      if (!h.url) continue;
      const url = String(h.url),
        internal = url.startsWith('#');
      let id: string | undefined;
      if (!internal) {
        id = `rId${rels.length + 1}`;
        while (rels.some((r) => r.id === id)) id += 'x';
        rels.push({
          id,
          type: REL + '/hyperlink',
          target: url,
          external: true,
        });
      }
      links.push(
        tag('hyperlink', {
          ref: address(+r, +c),
          'r:id': id,
          location: internal ? url.slice(1) : undefined,
          tooltip: h.tooltip,
          display: h.display,
        }),
      );
    }
  return links.length ? tag('hyperlinks', {}, links.join('')) : '';
}
