import { pdfNumberText } from './pdf-writer.ts';
import {
  createPdfReport,
  type PdfReport,
  type PdfResourcePool,
} from './pdf-resources.ts';
import type { EmbeddedTrueTypeFont } from './pdf-embedded.ts';
import {
  PX_TO_PT,
  IDENTITY_MATRIX,
  type CanvasState,
  type PdfCanvasContextOptions,
  type Base14Key,
} from './pdf-canvas-state.ts';

/** Shared page state for the internal canvas recorder layers. */
export abstract class PdfCanvasCore {
  /** Page size in print pixels. */
  readonly width: number;
  readonly height: number;
  readonly heightPt: number;
  /** Object number reserved for this page's content stream. */
  readonly contentObject: number;
  protected readonly out: string[] = [];
  protected path: string[] = [];
  protected lastX: number | null = null;
  protected lastY: number | null = null;
  protected readonly stack: CanvasState[] = [];
  protected state: CanvasState;
  protected readonly report: PdfReport;
  protected readonly pool: PdfResourcePool;
  /** Resolved text font, valid while the bold/italic/family state is unchanged. */
  protected textFontCache: EmbeddedTrueTypeFont | Base14Key | undefined;
  protected textFontKey = '';

  constructor(options: PdfCanvasContextOptions) {
    this.width = options.width;
    this.height = options.height;
    this.heightPt = this.height * PX_TO_PT;
    this.pool = options.pool;
    this.report = options.report ?? createPdfReport();
    this.state = {
      fillStyle: '#000000',
      strokeStyle: '#000000',
      lineWidth: 1,
      lineDash: [],
      lineDashOffset: 0,
      lineCap: 'butt',
      lineJoin: 'miter',
      miterLimit: 10,
      fontString: '10px sans-serif',
      bold: false,
      italic: false,
      fontSize: 10,
      fontFamily: 'sans-serif',
      textAlign: 'start',
      textBaseline: 'alphabetic',
      globalAlpha: 1,
      ctm: { ...IDENTITY_MATRIX },
    };
    this.contentObject = this.pool.writer.reserve();
  }

  /* ------------------------------------------------------------ plumbing */

  /** Count an unsupported or approximated operation. */
  count(key: string): void {
    this.report.counts[key] = (this.report.counts[key] ?? 0) + 1;
  }
  get unsupported(): Record<string, number> {
    return this.report.counts;
  }
  get missingChars(): Set<number> {
    return this.report.missingChars;
  }
  protected write(text: string): void {
    this.out.push(text);
  }
  protected num(value: number): string {
    return pdfNumberText(value);
  }

  /** Device (PDF user space, points, y up) of a user-space pixel coordinate. */
  protected dx(x: number, y: number): number {
    const m = this.state.ctm;
    return PX_TO_PT * (m.a * x + m.c * y + m.e);
  }
  protected dy(x: number, y: number): number {
    const m = this.state.ctm;
    return this.heightPt - PX_TO_PT * (m.b * x + m.d * y + m.f);
  }
  /** Isotropic scale factor the CTM applies to stroke widths and dash lengths. */
  protected strokeScale(): number {
    const m = this.state.ctm;
    return Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
  }
}
