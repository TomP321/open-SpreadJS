const fc = (key: string): string => `\${res.ribbon.functionCategories.${key}}`;

/**
 * Functions the Formulas tab galleries leave out although the Insert Function
 * dialog lists them: the dynamic-array / LAMBDA family, which the trial keeps
 * out of the ribbon (verified against every gallery).
 */
export const ribbonHiddenFunctions: string[] = [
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
];

/** Gallery of a Formulas tab button: ribbon command name to dialog category. */
export const ribbonCategories: {
  command: string;
  category: string;
  label: string;
}[] = [
  {
    command: 'formulaFinancial',
    category: 'Financial',
    label: fc('financial'),
  },
  { command: 'logicalFormula', category: 'Logical', label: fc('logical') },
  { command: 'formulaText', category: 'Text', label: fc('text') },
  {
    command: 'formulaDateTime',
    category: 'Date and Time',
    label: fc('dateTime'),
  },
  {
    command: 'formulaLookupReference',
    category: 'Lookup and Reference',
    label: fc('lookupReference'),
  },
  {
    command: 'formulaMathTrig',
    category: 'Math and Trigonometry',
    label: fc('mathTrig'),
  },
];

/** Categories behind the Formulas tab's More Functions gallery. */
export const moreFunctionCategories: {
  command: string;
  category: string;
  label: string;
}[] = [
  {
    command: 'formulaStatistical',
    category: 'Statistical',
    label: fc('statistical'),
  },
  {
    command: 'formulaEngineering',
    category: 'Engineering',
    label: fc('engineering'),
  },
  {
    command: 'formulaInformation',
    category: 'Information',
    label: fc('information'),
  },
  { command: 'formulaDatabase', category: 'Database', label: fc('database') },
  { command: 'formulaWeb', category: 'Web', label: fc('web') },
];

/** Every command that opens a function gallery, mapped to its dialog category. */
export const functionGalleryCategories: Record<string, string> =
  Object.fromEntries(
    [...ribbonCategories, ...moreFunctionCategories].map((entry) => [
      entry.command,
      entry.category,
    ]),
  );
