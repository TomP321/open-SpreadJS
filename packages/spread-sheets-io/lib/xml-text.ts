const XML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
  '\r': '&#13;',
};
export function escapeXml(value: unknown): string {
  const text = String(value ?? '');
  // TASK 119: un passaggio su una sola alternanza è più rapido di sei sostituzioni consecutive (profilo export).
  return /[&<>"'\r]/.test(text)
    ? text.replace(/[&<>"'\r]/g, (ch) => XML_ESCAPES[ch])
    : text;
}
export function unescapeXml(text: string): string {
  if (text.indexOf('&') < 0) return text;
  return text.replace(
    /&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi,
    (_, name: string) => {
      if (name[0] === '#') {
        const n =
          name[1].toLowerCase() === 'x'
            ? parseInt(name.slice(2), 16)
            : +name.slice(1);
        return n <= 0x10ffff && n >= 0 && !(n >= 0xd800 && n <= 0xdfff)
          ? String.fromCodePoint(n)
          : '\ufffd';
      }
      const entities: Record<string, string> = {
        amp: '&',
        lt: '<',
        gt: '>',
        quot: '"',
        apos: "'",
      };
      return entities[name] ?? _;
    },
  );
}
export function attrs(text: string): Record<string, string> {
  // Object.create(null) non ha un tipo di ritorno preciso per dizionari nella libreria standard.
  const result: Record<string, string> = Object.create(null) as Record<
    string,
    string
  >;
  for (const m of text.matchAll(/([^\s=<>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))
    result[m[1]] = unescapeXml(m[2] ?? m[3]);
  return result;
}
