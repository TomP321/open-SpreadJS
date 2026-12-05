import type { CommentUiState } from './comment-ui-state.ts';
import type { CellPos } from './comment-ui-dom.ts';

export const commentConnectorMethods = {
  /**
   * TASK 92 item 3 — the classic-comment connector (trial, `m4-comments` probe):
   * a 1px black line from the comment box's top-left corner to the cell's
   * top-right corner (the red indicator), with a small filled arrowhead at the
   * cell end. Drawn in one layer-wide SVG kept under the boxes.
   */
  paintConnectors(): void {
    const targets: { row: number; col: number; left: number; top: number }[] =
      [];
    if (this.box && this.box.kind === 'comment') {
      targets.push({
        row: this.box.row,
        col: this.box.col,
        left: parseFloat(this.box.host.style.left) || 0,
        top: parseFloat(this.box.host.style.top) || 0,
      });
    }
    for (const node of this.layer?.querySelectorAll<HTMLElement>(
      '[data-os-always]',
    ) ?? []) {
      if (node.style.display === 'none') continue;
      targets.push({
        row: Number(node.dataset.row),
        col: Number(node.dataset.col),
        left: parseFloat(node.style.left) || 0,
        top: parseFloat(node.style.top) || 0,
      });
    }
    if (!targets.length) {
      this.connectorSvg?.replaceChildren();
      return;
    }
    const layer = this.ensureLayer();
    if (!this.connectorSvg) {
      this.connectorSvg = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'svg',
      );
      this.connectorSvg.setAttribute('class', 'os-comment-connector');
      Object.assign(this.connectorSvg.style, {
        position: 'absolute',
        left: '0',
        top: '0',
        overflow: 'visible',
        pointerEvents: 'none',
      });
      layer.prepend(this.connectorSvg);
    }
    const width = this.view.root.clientWidth || 0;
    const height = this.view.root.clientHeight || 0;
    this.connectorSvg.setAttribute('width', String(width));
    this.connectorSvg.setAttribute('height', String(height));
    const parts: SVGPathElement[] = [];
    for (const t of targets) {
      const pos = this.cellPos(t.row, t.col);
      if (!pos) continue;
      // Tip of the arrowhead at the cell's top-right corner (trial: ~1px left of the right edge).
      const tx = pos.x + pos.w - 1;
      const ty = pos.y + 2;
      const bx = t.left;
      const by = t.top;
      const dx = tx - bx;
      const dy = ty - by;
      const len = Math.hypot(dx, dy);
      if (len < 6) continue;
      const ux = dx / len;
      const uy = dy / len;
      // 7px-long, 8px-wide filled arrowhead pointing at the cell indicator.
      const baseX = tx - ux * 7;
      const baseY = ty - uy * 7;
      const px = -uy * 4;
      const py = ux * 4;
      const line = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'path',
      );
      line.setAttribute(
        'd',
        `M${bx.toFixed(1)} ${by.toFixed(1)}L${baseX.toFixed(1)} ${baseY.toFixed(1)}`,
      );
      line.setAttribute('stroke', '#000000');
      line.setAttribute('stroke-width', '1');
      const head = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'path',
      );
      head.setAttribute(
        'd',
        `M${tx.toFixed(1)} ${ty.toFixed(1)}L${(baseX + px).toFixed(1)} ${(baseY + py).toFixed(1)}L${(baseX - px).toFixed(1)} ${(baseY - py).toFixed(1)}Z`,
      );
      head.setAttribute('fill', '#000000');
      parts.push(line, head);
    }
    this.connectorSvg.replaceChildren(...parts);
  },

  cellPos(row: number, col: number): CellPos | undefined {
    if (!this.sheet) return undefined;
    const rect = this.view.cellRect(row, col);
    if (!rect) return undefined;
    return {
      x: rect.x + this.view.viewportX,
      y: rect.y + this.view.viewportY,
      w: rect.width,
      h: rect.height,
    };
  },
} satisfies ThisType<CommentUiState>;
