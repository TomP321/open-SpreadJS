export interface HeaderFooterSegment {
  text: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
}

/** Expand the `&P`, `&N`, `&A`, `&D`, `&T` codes and the B/I/U style toggles. */
export function expandHeaderFooter(
  source: string,
  context: {
    sheetName: string;
    workbookName: string;
    pageNumber: number;
    pageCount: number;
    date: string;
    time: string;
  },
): HeaderFooterSegment[] {
  const segments: HeaderFooterSegment[] = [];
  let bold = false,
    italic = false,
    underline = false,
    pending = '';
  const flush = () => {
    if (pending) segments.push({ text: pending, bold, italic, underline });
    pending = '';
  };
  const text = String(source ?? '');
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char !== '&' || i === text.length - 1) {
      pending += char;
      continue;
    }
    const code = text[++i];
    switch (code) {
      case '&':
        pending += '&';
        break;
      case 'P':
      case 'p':
        pending += String(context.pageNumber);
        break;
      case 'N':
      case 'n':
        pending += String(context.pageCount);
        break;
      case 'A':
      case 'a':
        pending += context.sheetName;
        break;
      case 'D':
      case 'd':
        pending += context.date;
        break;
      case 'T':
      case 't':
        pending += context.time;
        break;
      case 'B':
      case 'b':
        flush();
        bold = code === 'B';
        break;
      case 'I':
      case 'i':
        flush();
        italic = code === 'I';
        break;
      case 'U':
      case 'u':
        flush();
        underline = code === 'U';
        break;
      case '"': {
        flush();
        const end = text.indexOf('"', i + 1);
        i = end < 0 ? text.length - 1 : end;
        break;
      }
      default:
        pending += code;
        break;
    }
  }
  flush();
  return segments;
}
