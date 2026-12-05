// TASK 124 (measured on the trial): DB uses a 3-decimal rate, charges the first
// period cost*rate*month/12 and — when month is 1..11 — a period life+1 charged at
// remaining*rate*(12-month)/12. period outside 1..(life + (month<12?1:0)) answers #NUM!.
function dbRate(cost: number, salvage: number, life: number): number {
  return Math.round((1 - Math.pow(salvage / cost, 1 / life)) * 1000) / 1000;
}

export function dbDepreciation(
  cost: number,
  salvage: number,
  life: number,
  period: number,
  month: number,
): number {
  const rate = dbRate(cost, salvage, life);
  const lastPeriod = month < 12 ? life + 1 : life;
  if (period > lastPeriod) return Number.NaN;
  let total = 0;
  let depreciation = 0;
  for (let current = 1; current <= period; current++) {
    if (current === 1) depreciation = cost * rate * (month / 12);
    else if (current === life + 1)
      depreciation = (cost - total) * rate * ((12 - month) / 12);
    else depreciation = (cost - total) * rate;
    total += depreciation;
  }
  return depreciation;
}

export function ddbDepreciation(
  cost: number,
  salvage: number,
  life: number,
  period: number,
  factor: number,
): number {
  let value = cost;
  let depreciation = 0;
  for (let current = 1; current <= period; current++) {
    depreciation = Math.min(value * (factor / life), value - salvage);
    value -= depreciation;
  }
  return depreciation;
}

// TASK 124 (measured on the trial): VDB charges each whole period min(value*factor/life,
// value-salvage); unless no_switch is TRUE it switches to straight-line
// (value-salvage)/(life-period) once that is larger (total then reaches exactly
// cost-salvage, VDB(24000,2000,10,0,10) = 22000). start/end fractions multiply the
// period depreciation by the covered length, and start > end / end > life answer #NUM!.
export function vdbDepreciation(
  cost: number,
  salvage: number,
  life: number,
  start: number,
  end: number,
  factor: number,
  noSwitch: boolean,
): number {
  // Schedule of the whole-period depreciations up to the range end; once switched to
  // straight-line the remaining periods use the straight-line amount.
  const endPeriod = Math.ceil(end);
  const depreciations: number[] = [];
  let value = cost;
  let switched = noSwitch;
  for (let period = 0; period < endPeriod; period++) {
    let depreciation = Math.min(value * (factor / life), value - salvage);
    if (!switched) {
      const straight = (value - salvage) / (life - period);
      if (straight > depreciation) {
        depreciation = straight;
        switched = true;
      }
    }
    depreciations.push(depreciation);
    value -= depreciation;
  }
  // Value at the (possibly fractional) start: whole-period depreciations before it,
  // plus the elapsed fraction of the period it falls in (measured: the partial start
  // is charged from this interpolated value).
  const startPeriod = Math.floor(start);
  const startFraction = start - startPeriod;
  let charged = 0;
  let running = cost;
  for (let period = 0; period < startPeriod; period++)
    running -= depreciations[period]!;
  const startValue = running - startFraction * depreciations[startPeriod]!;
  charged +=
    Math.min(startValue * (factor / life), startValue - salvage) *
    (Math.min(startPeriod + 1, end) - start);
  for (let period = startPeriod + 1; period < endPeriod; period++) {
    charged += depreciations[period]! * (Math.min(period + 1, end) - period);
  }
  return charged;
}
