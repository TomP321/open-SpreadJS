import { builtinNames } from '../calc/evaluate.ts';

export function filterFormulaNames(names: string[], prefix: string): string[] {
  const upper = prefix.toUpperCase();
  return [...new Set(names.map((name) => name.toUpperCase()))]
    .filter((name) => name.startsWith(upper))
    .sort();
}

// Names observed in the v19 autocomplete UI that are not calculation-engine registrations.
const additionalHintNames =
  `BOXPLOTSPARKLINE BULLETSPARKLINE CALCULATE CASCADESPARKLINE CHILDREN CUMEDIST DATEPART DBCS DENSERANK EURO FILTERJSON FIRSTVALUE FRAMEGROUPS FRAMERANGE FRAMEROWS GAUGEKPISPARKLINE HISTOGRAMSPARKLINE IMAGE LAG LASTVALUE LEAD LEVEL LEVELROWNUMBER LOLLIPOPVARISPARKLINE MONTHSPARKLINE NTHVALUE NTILE OBJECT ONLYCHILDREN ORDERASC ORDERBY ORDERDESC PARENT PARETOSPARKLINE PARTITIONBY PERCENTOF PHI PROGRESSSPARKLINE PROPERTY QUERY R.A R.CUMULATIVE R.CURRENTPAGE R.INDEX R.MOM R.PAGECOUNT R.PROPORTION R.R R.RANK R.V R.YOY RANGEBLOCKSPARKLINE REFRESH REGEXEXTRACT REGEXREPLACE REGEXTEST REMOVEFILTERS ROWNUMBER SCATTERSPARKLINE SJS.ENDWITH SJS.FISCALYEAR SJS.STARTWITH SJS.TABLE SJS.UUID SPREADSPARKLINE STACKEDSPARKLINE TRIMRANGE VARISPARKLINE WINDOW WINDOWDEF W_PERCENTRANK W_RANK YEARSPARKLINE`.split(
    ' ',
  );

const hiddenBuiltinHintNames = new Set([
  'DATESTRING',
  'FORECAST.LINEAR',
  'INFO',
  'JIS',
  'PHONETIC',
]);

export function builtinHintNames(): string[] {
  return [
    ...builtinNames().filter((name) => !hiddenBuiltinHintNames.has(name)),
    ...additionalHintNames,
  ];
}

export const dynamicNames = new Set([
  'BYCOL',
  'BYROW',
  'CHOOSECOLS',
  'CHOOSEROWS',
  'DROP',
  'EXPAND',
  'FILTER',
  'GROUPBY',
  'HSTACK',
  'MAKEARRAY',
  'MAP',
  'PIVOTBY',
  'RANDARRAY',
  'REDUCE',
  'SCAN',
  'SEQUENCE',
  'SORT',
  'SORTBY',
  'TAKE',
  'TEXTSPLIT',
  'TOCOL',
  'TOROW',
  'UNIQUE',
  'VSTACK',
  'WRAPCOLS',
  'WRAPROWS',
]);
