import { type Rect } from '../rendering-geometry.ts';

export function drawDistributedText(ctx: CanvasRenderingContext2D, rect: Rect, lines: string[], pad: number, indent: number, y: number, baseline: number, lineHeight: number): void {
      // Trial `distributed`: words are spread over the full cell width (first flush left, last
      // flush right, equal gaps); words that cannot keep at least one space gap are dropped
      // (task 56 `t56-alignment`: 'shrink distributed long text' paints 'shrink distributed long').
      const space = ctx.measureText(' ').width;
      const avail = Math.max(1, rect.width - 1 - 2 * pad - indent);
      for (let i = 0; i < lines.length; i++) {
        const words = lines[i].split(' ');
        while (words.length > 1 && !words[words.length - 1].length) words.pop();
        let n = words.length;
        while (n > 1) {
          const sum = words.slice(0, n).reduce((total, word) => total + ctx.measureText(word).width, 0);
          if (avail - sum >= (n - 1) * space) break;
          n--;
        }
        const kept = words.slice(0, n);
        const sum = kept.reduce((total, word) => total + ctx.measureText(word).width, 0);
        const gap = n > 1 ? (avail - sum) / (n - 1) : 0;
        let cursor = rect.x + pad + indent;
        ctx.textAlign = 'left';
        for (const word of kept) { ctx.fillText(word, cursor, y + baseline + i * lineHeight); cursor += ctx.measureText(word).width + gap; }
      }
}
