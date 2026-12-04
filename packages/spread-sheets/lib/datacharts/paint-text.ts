import type { IFormatOption } from './types.ts';
import { formatNumber } from './binding.ts';
import { round6 } from './paint-scale.ts';
import { isPercentStack } from './cartesian-extent.ts';

/**
 * Ink width of a label (the trial lays its gutters out on the painted glyph
 * bounds, not the advance width, which is a couple of px wider).
 */
export function inkWidth(ctx: CanvasRenderingContext2D, text: string, fontSpec: string): number {
    const previousAlign = ctx.textAlign;
    ctx.textAlign = 'left'; // the bounding-box metrics are anchor relative
    ctx.font = fontSpec;
    const m = ctx.measureText(text);
    ctx.textAlign = previousAlign;
    // Both extents are measured from the anchor and positive outwards.
    const left = Number(m.actualBoundingBoxLeft ?? 0);
    const right = Number(m.actualBoundingBoxRight ?? m.width);
    const ink = Math.abs(right) + Math.abs(left);
    return Number.isFinite(ink) && ink > 0 ? Math.ceil(ink) : Math.ceil(m.width);
}

export function applyNumberFormat(value: number, format: IFormatOption | undefined, _ctx?: CanvasRenderingContext2D): string {
    if (!format) return formatNumber(value);
    const valueFormat = String(format.value ?? '');
    if (format.type) {
        const divisors: Record<string, number> = {
            Hundreds: 100, Thousands: 1e3, '10000': 1e4, '100000': 1e5, Millions: 1e6, '10000000': 1e7, '100000000': 1e8, Billions: 1e9, Trillions: 1e12,
        };
        const div = divisors[String(format.type)];
        if (div) return formatNumber(round6(value / div)) + valueFormat;
    }
    // No scaling type: a .NET/Excel custom format string (0/# placeholders,
    // thousands grouping, %, literals).
    return formatCustom(value, valueFormat);
}

/**
 * Trial-measured axis formats are .NET/Excel CUSTOM format strings: `0`/`#`
 * digit placeholders, `,` thousands grouping, `.` decimal point, trailing `%`,
 * any other character a literal. The axis format ",.0f" paints 1200 as
 * "1,200.0f" (measured on the axis-format crop).
 */
export function formatCustom(value: number, fmt: string): string {
    if (!/[0#]/.test(fmt)) return fmt;
    const percent = /%/.test(fmt);
    const body = fmt.replace(/%/g, '');
    const dot = body.indexOf('.');
    const intPart = dot < 0 ? body : body.slice(0, dot);
    const decPart = dot < 0 ? '' : body.slice(dot + 1);
    let decimals = 0;
    let decLiteral = '';
    for (const ch of decPart) { if (ch === '0' || ch === '#') decimals++; else decLiteral += ch; }
    const prefix = intPart.replace(/[0#,]/g, '');
    let text = Math.abs(value).toFixed(decimals);
    if (decimals && /#/.test(decPart)) text = text.replace(/\.?0+$/, '');
    if (intPart.includes(',')) {
        const [int, frac] = text.split('.');
        text = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (frac ? '.' + frac : '');
    }
    return (value < 0 ? '-' : '') + prefix + text + decLiteral + (percent ? '%' : '');
}

export function formatTick(tick: number, type: string, axisFormat?: string): string {
    if (isPercentStack(type)) return `${Math.round(tick * 100)}%`;
    if (axisFormat) return formatCustom(tick, axisFormat);
    return formatNumber(tick);
}
