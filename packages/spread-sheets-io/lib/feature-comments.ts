import { address, arr, cellPosition, obj, type RecordValue } from './common.ts';
import {
  child,
  children,
  declaration,
  descendants,
  escapeXml,
  parseXml,
  tag,
  textOf,
} from './xml.ts';
import { MAIN } from './zip.ts';
import { escapeFormula } from './feature-formulas.ts';
export function commentsXml(values: unknown): string {
  return (
    declaration +
    tag(
      'comments',
      { xmlns: MAIN },
      tag('authors', {}, tag('author', {}, 'Author')) +
        tag(
          'commentList',
          {},
          arr(values)
            .map((v) => {
              const c = obj(v);
              return tag(
                'comment',
                {
                  ref: address(Number(c.rowIndex), Number(c.colIndex)),
                  authorId: 0,
                },
                tag(
                  'text',
                  {},
                  tag(
                    't',
                    { 'xml:space': 'preserve' },
                    escapeFormula(String(c.text ?? '')),
                  ),
                ),
              );
            })
            .join(''),
        ),
    )
  );
}
export function readComments(xml: string): RecordValue[] {
  return children(child(parseXml(xml), 'commentList'), 'comment').map((n) => {
    const [rowIndex, colIndex] = cellPosition(n.attrs.ref);
    return { rowIndex, colIndex, text: textOf(child(n, 'text')) };
  });
}
export function commentsVml(values: unknown): string {
  return (
    `<xml xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">` +
    tag(
      'o:shapelayout',
      { 'v:ext': 'edit' },
      tag('o:idmap', { 'v:ext': 'edit', data: 1 }),
    ) +
    tag(
      'v:shapetype',
      {
        id: '_x0000_t202',
        coordsize: '21600,21600',
        'o:spt': 202,
        path: 'm,l,21600r21600,l21600,xe',
      },
      tag('v:stroke', { joinstyle: 'miter' }) +
        tag('v:path', { gradientshapeok: 't', 'o:connecttype': 'rect' }),
    ) +
    arr(values)
      .map((v, i) => {
        const c = obj(v);
        return tag(
          'v:shape',
          {
            id: `_x0000_s${1025 + i}`,
            type: '#_x0000_t202',
            style:
              'position:absolute;margin-left:80pt;margin-top:5pt;width:108pt;height:59pt;z-index:1;visibility:hidden',
            fillcolor: '#ffffe1',
            'o:insetmode': 'auto',
          },
          tag('v:fill', { color2: '#ffffe1' }) +
            tag('v:shadow', { on: 't', color: 'black', obscured: 't' }) +
            tag('v:path', { 'o:connecttype': 'none' }) +
            tag(
              'v:textbox',
              { style: 'mso-direction-alt:auto' },
              tag('div', { style: 'text-align:left' }, ''),
            ) +
            tag(
              'x:ClientData',
              { ObjectType: 'Note' },
              tag('x:MoveWithCells') +
                tag('x:SizeWithCells') +
                tag('x:AutoFill', {}, 'False') +
                tag('x:Row', {}, String(c.rowIndex)) +
                tag('x:Column', {}, String(c.colIndex)),
            ),
        );
      })
      .join('') +
    '</xml>'
  );
}
/** Legge `xl/threadedComments/threadedCommentN.xml` (+ `people.xml`) nella struttura JSON
 *  annidata del core `threadedComments`: `{row:{col:{replies,resolved}}}` (TASK 115). */
export function readThreadedComments(
  xml: string,
  peopleXml: string | undefined,
): RecordValue {
  const names = new Map<string, string>();
  if (peopleXml)
    for (const n of descendants(parseXml(peopleXml), 'person'))
      names.set(
        n.attrs.personId ?? '',
        n.attrs.displayName ?? n.attrs.personId ?? '',
      );
  const out: RecordValue = {};
  const threads = new Map<string, RecordValue>();
  for (const n of descendants(parseXml(xml), 'threadedComment')) {
    const a = n.attrs;
    if (!a.ref) continue;
    const [rowIndex, colIndex] = cellPosition(a.ref);
    let t = threads.get(a.id ?? a.ref);
    if (!t) {
      const by = obj(out[String(rowIndex)] ?? (out[String(rowIndex)] = {}));
      t = { replies: [], resolved: false };
      by[String(colIndex)] = t;
      threads.set(a.id ?? a.ref, t);
    }
    arr(t.replies).push({
      message: [{ type: 0, value: textOf(child(n, 'text')) }],
      createdAt: a.dT ? new Date(a.dT) : new Date(),
      authorId: names.get(a.personId ?? '') ?? a.personId ?? 'Author',
    });
  }
  return out;
}
/** GUID deterministico per una chiave, così le riesportazioni conservano gli ID di persone e thread. */
function guidFor(key: string): string {
  let h1 = 0x811c9dc5,
    h2 = 0x1000193,
    h3 = 0xdeadbeef;
  for (let i = 0; i < key.length; i++) {
    const c = key.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 + c, 0x85ebca6b) >>> 0;
    h3 = Math.imul(h3 ^ c, 0xc2b2ae35) >>> 0;
  }
  const hex = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  const s = hex(h1) + hex(h2) + hex(h3);
  return `{${s.slice(0, 8)}-${s.slice(8, 12)}-4${s.slice(13, 16)}-8${s.slice(17, 20)}-${s.slice(20, 32)}}`.toUpperCase();
}
/** Genera la parte dei commenti in thread e quella delle persone del workbook (TASK 115). */
export function threadedCommentsXml(json: RecordValue): {
  comments: string;
  people: string;
} {
  const persons = new Map<string, string>();
  const nodes: string[] = [];
  let seq = 0;
  const iso = (v: unknown) => {
    const d = v instanceof Date ? v : new Date();
    const p = (n: number, w = 2) => String(n).padStart(w, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}.${p(d.getMilliseconds(), 3).slice(0, 2)}`;
  };
  for (const [rk, by] of Object.entries(json ?? {}))
    for (const [ck, raw] of Object.entries(obj(by))) {
      const th = obj(raw);
      for (const rep of arr(th.replies)) {
        const p = obj(rep);
        const message = arr(p.message)
          .map((b) => String(obj(b).value ?? ''))
          .join('');
        const author = String(p.authorId ?? 'Author') || 'Author';
        if (!persons.has(author))
          persons.set(author, guidFor('person:' + author));
        nodes.push(
          tag(
            'threadedComment',
            {
              ref: address(Number(rk), Number(ck)),
              dT: iso(p.createdAt),
              personId: persons.get(author),
              id: guidFor(`comment:${author}:${rk},${ck}:${seq++}`),
            },
            tag('text', { 'xml:space': 'preserve' }, escapeXml(message)),
          ),
        );
      }
    }
  const comments =
    declaration +
    tag(
      'ThreadedComments',
      {
        xmlns:
          'http://schemas.microsoft.com/office/spreadsheetml/2018/threadedcomments',
      },
      nodes.join(''),
    );
  const people =
    declaration +
    tag(
      'persons',
      {
        xmlns: 'http://schemas.microsoft.com/office/spreadsheetml/2016/people',
      },
      [...persons]
        .map(([displayName, personId]) =>
          tag('person', { displayName, personId }),
        )
        .join(''),
    );
  return { comments, people };
}
