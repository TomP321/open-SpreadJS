export function wrappedLines(
  text: string,
  width: number,
  measure: (text: string) => number,
): string[] {
  const result: string[] = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const token of paragraph.match(/\S+\s*|\s+/g) ?? ['']) {
      if (line && measure(line + token.trimEnd()) > width) {
        result.push(line.trimEnd());
        line = '';
      }
      if (measure(token.trimEnd()) <= width) line += token;
      else
        for (const char of token) {
          if (line && measure(line + char) > width) {
            result.push(line);
            line = '';
          }
          line += char;
        }
    }
    result.push(line.trimEnd());
  }
  return result;
}
