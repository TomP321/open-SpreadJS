import { PdfCanvasTextMetrics } from './pdf-canvas-text-metrics.ts';
import { BASE14_FONTS } from './pdf-fonts.ts';
import { PX_TO_PT } from './pdf-canvas-state.ts';
import { PdfName, encodeWinAnsi } from './pdf-writer.ts';

export abstract class PdfCanvasText extends PdfCanvasTextMetrics {
  measureText(text: string): { width: number } {
    const content = String(text ?? '');
    const missing: number[] = [];
    let total = 0;
    for (let i = 0; i < content.length; i++) {
      const code = content.codePointAt(i)!;
      if (code > 0xffff) i++;
      total += this.charWidthEm(code, missing);
    }
    for (const code of missing) this.report.missingChars.add(code);
    // Chromium's measureText ignores the CTM, so this one does too.
    return { width: (total / 1000) * this.state.fontSize };
  }

  fillText(text: string, x: number, y: number, maxWidth?: number): void {
    const content = String(text ?? '');
    if (!content) return;
    if (Number(maxWidth) > 0) this.count('fillText:maxWidth');
    const font = this.textFont();
    const size = this.state.fontSize;
    const width = this.measureText(content).width;
    const align = this.state.textAlign;
    let shift = 0;
    if (align === 'center') shift = -width / 2;
    else if (align === 'right' || align === 'end') shift = -width;
    const offset = this.baselineOffset(size);
    const px = x + shift,
      py = y + offset;
    const m = this.state.ctm;
    const rgba = this.textPaint();
    const missing: number[] = [];
    let operand: string;
    let name: PdfName;
    if (typeof font === 'string') {
      const bytes = encodeWinAnsi(content, missing);
      operand = `(${escapeBytes(bytes)})`;
      name = this.pool.font(BASE14_FONTS[font].name);
    } else {
      operand = font.encode(content, missing).hex();
      name = font.alias;
    }
    for (const code of missing) this.report.missingChars.add(code);
    this.writeColor(rgba, false);
    this.writeAlpha(rgba[3]);
    this.write('BT\n');
    // The text matrix carries the px->pt scale with the y axis flipped back,
    // so glyphs stay upright while the page space itself is y-down.
    this.write(
      `${this.num(PX_TO_PT * m.a)} ${this.num(-PX_TO_PT * m.b)} ${this.num(-PX_TO_PT * m.c)} ${this.num(PX_TO_PT * m.d)} ` +
        `${this.num(this.dx(px, py))} ${this.num(this.dy(px, py))} Tm\n`,
    );
    this.write(`/${name.value} ${this.num(size)} Tf\n`);
    this.write(`${operand} Tj\nET\n`);
  }

  strokeText(text: string, x: number, y: number): void {
    this.count('strokeText');
    this.fillText(text, x, y);
  }
}

function escapeBytes(bytes: number[]): string {
  let body = '';
  for (const byte of bytes) {
    switch (byte) {
      case 0x28:
      case 0x29:
      case 0x5c:
        body += '\\' + String.fromCharCode(byte);
        break;
      case 0x0a:
        body += '\\n';
        break;
      case 0x0d:
        body += '\\r';
        break;
      default:
        if (byte < 0x20 || byte > 0x7e)
          body += '\\' + byte.toString(8).padStart(3, '0');
        else body += String.fromCharCode(byte);
    }
  }
  return body;
}
