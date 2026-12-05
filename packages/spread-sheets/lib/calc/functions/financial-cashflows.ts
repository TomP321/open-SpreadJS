export function irr(values: number[], guess: number): number {
  let rate = guess;
  for (let iteration = 0; iteration < 200; iteration++) {
    let f = 0;
    let derivative = 0;
    for (let index = 0; index < values.length; index++) {
      const factor = Math.pow(1 + rate, index);
      f += values[index]! / factor;
      if (index > 0)
        derivative -= (index * values[index]!) / Math.pow(1 + rate, index + 1);
    }
    if (Math.abs(f) < 1e-14) break;
    if (derivative === 0 || !Number.isFinite(f) || !Number.isFinite(derivative))
      break;
    const next = rate - f / derivative;
    if (!Number.isFinite(next) || next <= -1) break;
    if (Math.abs(next - rate) < 1e-15) {
      rate = next;
      break;
    }
    rate = next;
  }
  return rate;
}

export function xnpv(rate: number, values: number[], dates: number[]): number {
  let sum = 0;
  const first = dates[0]!;
  for (let index = 0; index < values.length; index++) {
    sum += values[index]! / Math.pow(1 + rate, (dates[index]! - first) / 365);
  }
  return sum;
}

export function xirr(values: number[], dates: number[]): number {
  let rate = 0.1;
  for (let iteration = 0; iteration < 200; iteration++) {
    const f = xnpv(rate, values, dates);
    if (Math.abs(f) < 1e-12) break;
    const delta = 1e-6;
    const slope =
      (xnpv(rate + delta, values, dates) - xnpv(rate - delta, values, dates)) /
      (2 * delta);
    if (!Number.isFinite(slope) || slope === 0) break;
    const next = rate - f / slope;
    if (!Number.isFinite(next) || next <= -1) break;
    if (Math.abs(next - rate) < 1e-14) {
      rate = next;
      break;
    }
    rate = next;
  }
  return rate;
}
