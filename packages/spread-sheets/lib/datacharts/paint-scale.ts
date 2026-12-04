/** Trial step ladders: zero-anchored axes use 1,2,2.5,5 (seven intervals max,
 *  measured: 666 -> 0..700/100, 1097 -> 0..1200/200, 2539 -> 0..3000/500);
 *  the positive-band rule additionally shows 4 and 8 (369.75 -> step 40). */
const NICE_STEPS = [1, 2, 2.5, 4, 5, 8, 10];
const AXIS_STEPS = [1, 2, 2.5, 5, 10];

function niceStepOf(raw: number, steps: number[]): number {
    const magnitude = Math.pow(10, Math.floor(Math.log10(Math.abs(raw) || 1e-12)));
    for (const c of [...steps].sort((a, b) => a - b)) if (c * magnitude >= raw - 1e-9) return c * magnitude;
    return 10 * magnitude;
}

/**
 * Value axis scale (trial behaviour, measured on the comparison crops):
 * zero-anchored axes pick the smallest step of 1,2,2.5,5 x 10^n that keeps the
 * axis within seven intervals (0..666 -> 0..700/100; 0..1097 -> 0..1200/200;
 * 0..2539 -> 0..3000/500). When the data sits strictly above zero a different
 * rule applies: the axis maximum is a round tenth of the data maximum and the
 * floor six steps below it (262.5..369.75 -> 160..400 step 40). Stock axes ask
 * for eight intervals; scatter x axes for ten.
 */
export function niceScale(min: number, max: number, maxIntervals = 7, steps = AXIS_STEPS, positiveRule = true): { min: number; max: number; ticks: number[] } {
    if (!Number.isFinite(min) || !Number.isFinite(max)) return { min: 0, max: 1, ticks: [0, 1] };
    if (min === max) {
        if (min === 0) return { min: 0, max: 1, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1] };
        const span = Math.abs(min);
        min = min > 0 ? 0 : min - span;
        max = max > 0 ? max + span : 0;
    }
    let step: number;
    let niceMin: number;
    let niceMax: number;
    if (min > 0 && positiveRule) {
        step = niceStepOf((max - min) / 6, NICE_STEPS);
        step = Math.max(step, niceStepOf(max / 10, NICE_STEPS));
        niceMax = Math.ceil(max / step) * step;
        niceMin = Math.max(0, round6(niceMax - 6 * step));
        if (niceMin > min) niceMin = Math.floor(min / step) * step;
    } else {
        step = niceStepOf((max - min) / maxIntervals, steps);
        niceMin = Math.floor(min / step) * step;
        niceMax = Math.ceil(max / step) * step;
        if (niceMax - niceMin > (maxIntervals + 0.5) * step) { // span forced wider than the target
            step = niceStepOf((niceMax - niceMin) / maxIntervals, steps);
            niceMin = Math.floor(min / step) * step;
            niceMax = Math.ceil(max / step) * step;
        }
    }
    const ticks: number[] = [];
    const count = Math.min(60, Math.round((niceMax - niceMin) / step));
    for (let i = 0; i <= count; i++) ticks.push(round6(niceMin + step * i));
    return { min: ticks[0], max: ticks[ticks.length - 1], ticks };
}

export function round6(value: number): number { return Math.round(value * 1e6) / 1e6; }
