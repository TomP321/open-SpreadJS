
export function isValidTableName(name: string): boolean {
  if (!/^[A-Za-z_][A-Za-z0-9_.]*$/.test(name)) return false;
  if (/^(TRUE|FALSE)$/i.test(name)) return false;
  // Trial-observed reserved families (probes f40zb-*, fresh-sheet single adds):
  // `T1`-style (the auto-naming family), `Tb1`-style, and `Table11`-style
  // (`Table` + two or more digits; `Table1` itself is the trial's own default
  // name and stays valid). Names that parse as a 1-3 letter cell reference
  // (`A11`, `CA1`, `ZZ999`, `abc123`) are rejected too.
  if (/^T\d+$/i.test(name)) return false;
  if (/^TB\d+$/i.test(name)) return false;
  if (/^TABLE\d{2,}$/i.test(name)) return false;
  if (/^[A-Za-z]{1,3}\d+$/.test(name)) return false;
  if (/^R\d+C\d+$/i.test(name)) return false;
  return true;
}
