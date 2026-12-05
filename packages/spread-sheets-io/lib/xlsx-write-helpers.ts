import { arr, normalFormula, obj, type RecordValue } from './common.ts';
import { escapeXml, parseXml, section, tag } from './xml.ts';
export function ownStyle(
  value: unknown,
  names: Map<string, RecordValue>,
  seen = new Set<string>(),
): RecordValue {
  if (typeof value === 'string') {
    if (seen.has(value)) return {};
    seen.add(value);
    return ownStyle(names.get(value), names, seen);
  }
  const s = obj(value);
  return { ...(s.parentName ? ownStyle(s.parentName, names, seen) : {}), ...s };
}
export function namesXml(json: RecordValue, sheets: RecordValue[]): string {
  const all: string[] = [];
  const emit = (n: unknown, i?: number) => {
    const x = obj(n);
    all.push(
      tag(
        'definedName',
        { name: x.name, localSheetId: i, comment: x.comment },
        escapeXml(normalFormula(String(x.formula ?? ''))),
      ),
    );
  };
  arr(json.names).forEach((n) => emit(n));
  sheets.forEach((s, i) => {
    arr(s.names).forEach((n) => {
      const x = obj(n);
      if (x.name === 'Print_Area' || x.name === 'Print_Titles') {
        if (
          !obj(s.printInfo)[
            x.name === 'Print_Area' ? 'printArea' : 'printTitles'
          ]
        )
          emit({ ...x, name: '_xlnm.' + x.name }, i);
      } else emit(n, i);
    });
    for (const [key, name] of [
      ['printArea', '_xlnm.Print_Area'],
      ['printTitles', '_xlnm.Print_Titles'],
    ])
      if (obj(s.printInfo)[key])
        all.push(
          tag(
            'definedName',
            { name, localSheetId: i },
            escapeXml(obj(s.printInfo)[key]),
          ),
        );
  });
  return all.length ? tag('definedNames', {}, all.join('')) : '';
}
export function topLevelRaw(xml: string): { name: string; raw: string }[] {
  if (!xml) return [];
  const noData = xml.replace(
    /<(?:\w+:)?sheetData\b[^>]*>[\s\S]*?<\/(?:\w+:)?sheetData>/,
    '<sheetData/>',
  );
  const root = parseXml(noData);
  return root.children.map((n) => ({
    name: n.name,
    raw: section(noData, n.name),
  }));
}
