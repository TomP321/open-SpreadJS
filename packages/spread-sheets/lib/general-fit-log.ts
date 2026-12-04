/**
 * TASK 91 test hook (opt-in, off by default → zero cost when disabled): records the text the
 * renderer actually painted for every `General` numeric cell of the current paint pass, so
 * compatibility specs can assert the fitted DISPLAY strings as text (not pixels).
 */
let fitLog: Map<string, string> | null = null;
export function setGeneralFitLog(on: boolean): Map<string, string> | null {
  if (on) fitLog ??= new Map<string, string>();
  else fitLog = null;
  return fitLog;
}
export function recordGeneralFit(key: string, shown: string): void {
  fitLog?.set(key, shown);
}
