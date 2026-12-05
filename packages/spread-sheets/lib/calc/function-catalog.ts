/** Metadata for formula hints. Optional arguments are shown in brackets. */
export interface FunctionHint {
  description: string;
  parameters: string[];
  /** Index of the first displayed argument in a repeating group. */
  repeatFrom?: number;
}

// Signatures are based on the public SpreadJS and Excel formula references.
// An ellipsis indicates that the preceding argument or argument group can repeat.
export const functionCatalog: Record<string, FunctionHint> = {
  ABS: {
    description: 'Returns the distance of a number from zero.',
    parameters: ['number'],
  },
  ACCRINT: {
    description:
      'Calculates accrued interest for a security with periodic payments.',
    parameters: [
      'issue',
      'first_interest',
      'settlement',
      'rate',
      '[par]',
      'frequency',
      '[basis]',
      '[calc_method]',
    ],
  },
  ACCRINTM: {
    description: 'Calculates accrued interest for a security paid at maturity.',
    parameters: ['issue', 'settlement', 'rate', '[par]', '[basis]'],
  },
  ACOS: {
    description: 'Finds the angle whose cosine is the given number.',
    parameters: ['number'],
  },
  ACOSH: {
    description: 'Finds the inverse hyperbolic cosine of a number.',
    parameters: ['number'],
  },
  ACOT: {
    description: 'Finds the angle whose cotangent is the given number.',
    parameters: ['number'],
  },
  ACOTH: {
    description: 'Finds the inverse hyperbolic cotangent of a number.',
    parameters: ['number'],
  },
  ADDRESS: {
    description: 'Builds a cell address from row and column numbers.',
    parameters: ['row_num', 'column_num', '[abs_num]', '[a1]', '[sheet_text]'],
  },
  AGGREGATE: {
    description:
      'Applies a selected aggregate while optionally ignoring errors or hidden rows.',
    parameters: ['function_num', 'options', 'ref1', '[ref2]', '...'],
  },
  AMORDEGRC: {
    description:
      'Calculates depreciation for an accounting period using a depreciation coefficient.',
    parameters: [
      'cost',
      'date_purchased',
      'first_period',
      'salvage',
      'period',
      'rate',
      '[basis]',
    ],
  },
  AMORLINC: {
    description:
      'Calculates depreciation for an accounting period on a prorated basis.',
    parameters: [
      'cost',
      'date_purchased',
      'first_period',
      'salvage',
      'period',
      'rate',
      '[basis]',
    ],
  },
  AND: {
    description: 'Tests whether all supplied conditions are true.',
    parameters: ['logical1', '[logical2]', '...'],
  },
  ARABIC: {
    description: 'Converts a Roman numeral to a number.',
    parameters: ['text'],
  },
  AREAS: {
    description: 'Counts the separate areas in a reference.',
    parameters: ['reference'],
  },
  AREASPARKLINE: {
    description: 'Displays a series as a compact area chart.',
    parameters: [
      'points',
      '[min]',
      '[max]',
      '[line1]',
      '[line2]',
      '[colorPositive]',
      '[colorNegative]',
    ],
  },
  ARRAYTOTEXT: {
    description: 'Formats an array as text.',
    parameters: ['array', '[format]'],
  },
  ASC: {
    description:
      'Converts full-width characters to their half-width equivalents.',
    parameters: ['text'],
  },
  ASIN: {
    description: 'Finds the angle whose sine is the given number.',
    parameters: ['number'],
  },
  ASINH: {
    description: 'Finds the inverse hyperbolic sine of a number.',
    parameters: ['number'],
  },
  ATAN: {
    description: 'Finds the angle whose tangent is the given number.',
    parameters: ['number'],
  },
  ATAN2: {
    description: 'Finds the angle corresponding to a pair of coordinates.',
    parameters: ['x_num', 'y_num'],
  },
  ATANH: {
    description: 'Finds the inverse hyperbolic tangent of a number.',
    parameters: ['number'],
  },
  AVEDEV: {
    description: 'Finds the mean absolute deviation from the average.',
    parameters: ['number1', '[number2]', '...'],
  },
  AVERAGE: {
    description: 'Finds the arithmetic mean of numeric values.',
    parameters: ['number1', '[number2]', '...'],
  },
  AVERAGEA: {
    description:
      'Finds the average including logical values and text in references.',
    parameters: ['value1', '[value2]', '...'],
  },
  AVERAGEIF: {
    description: 'Averages values selected by one condition.',
    parameters: ['range', 'criteria', '[average_range]'],
  },
  AVERAGEIFS: {
    description: 'Averages values that meet all supplied conditions.',
    parameters: [
      'average_range',
      'criteria_range1',
      'criteria1',
      '[criteria_range2]',
      '[criteria2]',
      '...',
    ],
    repeatFrom: 3,
  },
  BAHTTEXT: {
    description: 'Writes a number as Thai text with a baht suffix.',
    parameters: ['number'],
  },
  BASE: {
    description: 'Writes a number in the specified base.',
    parameters: ['number', 'radix', '[min_length]'],
  },
  BESSELI: {
    description: 'Calculates the modified Bessel function of the first kind.',
    parameters: ['x', 'n'],
  },
  BESSELJ: {
    description: 'Calculates the Bessel function of the first kind.',
    parameters: ['x', 'n'],
  },
  BESSELK: {
    description: 'Calculates the modified Bessel function of the second kind.',
    parameters: ['x', 'n'],
  },
  BESSELY: {
    description: 'Calculates the Bessel function of the second kind.',
    parameters: ['x', 'n'],
  },
  'BETA.DIST': {
    description: 'Calculates a beta distribution probability or density.',
    parameters: ['x', 'alpha', 'beta', 'cumulative', '[A]', '[B]'],
  },
  'BETA.INV': {
    description: 'Finds a value at a given cumulative beta probability.',
    parameters: ['probability', 'alpha', 'beta', '[A]', '[B]'],
  },
  BETADIST: {
    description: 'Calculates a cumulative beta distribution probability.',
    parameters: ['x', 'alpha', 'beta', '[A]', '[B]'],
  },
  BETAINV: {
    description: 'Finds a value at a given cumulative beta probability.',
    parameters: ['probability', 'alpha', 'beta', '[A]', '[B]'],
  },
  BIN2DEC: {
    description: 'Converts a binary number to decimal.',
    parameters: ['number'],
  },
  BIN2HEX: {
    description: 'Converts a binary number to hexadecimal.',
    parameters: ['number', '[places]'],
  },
  BIN2OCT: {
    description: 'Converts a binary number to octal.',
    parameters: ['number', '[places]'],
  },
  'BINOM.DIST': {
    description: 'Calculates a binomial probability for a number of successes.',
    parameters: ['number_s', 'trials', 'probability_s', 'cumulative'],
  },
  'BINOM.DIST.RANGE': {
    description:
      'Calculates the binomial probability for a range of successes.',
    parameters: ['trials', 'probability_s', 'number_s', '[number_s2]'],
  },
  'BINOM.INV': {
    description:
      'Finds the smallest success count reaching a cumulative binomial probability.',
    parameters: ['trials', 'probability_s', 'alpha'],
  },
  BINOMDIST: {
    description: 'Calculates a binomial probability for a number of successes.',
    parameters: ['number_s', 'trials', 'probability_s', 'cumulative'],
  },
  BITAND: {
    description: 'Combines two integers with a bitwise AND.',
    parameters: ['number1', 'number2'],
  },
  BITLSHIFT: {
    description: 'Shifts the bits of an integer to the left.',
    parameters: ['number', 'shift_amount'],
  },
  BITOR: {
    description: 'Combines two integers with a bitwise OR.',
    parameters: ['number1', 'number2'],
  },
  BITRSHIFT: {
    description: 'Shifts the bits of an integer to the right.',
    parameters: ['number', 'shift_amount'],
  },
  BITXOR: {
    description: 'Combines two integers with a bitwise exclusive OR.',
    parameters: ['number1', 'number2'],
  },
  BC_CODABAR: {
    description: 'Renders a Codabar barcode in the cell.',
    parameters: [
      'value',
      '[color]',
      '[backColor]',
      '[showLabel]',
      '[quietZoneLeft]',
      '[quietZoneTop]',
      '[labelPosition]',
      '[fontStyle]',
      '[fontWeight]',
      '[textDecoration]',
      '[addOn]',
      '[addOnLabelPosition]',
      '[textAlign]',
      '[fontFamily]',
      '[fontSize]',
      '[quietZoneBottom]',
    ],
  },
  BC_CODE39: {
    description: 'Renders a Code 39 barcode in the cell.',
    parameters: [
      'value',
      '[color]',
      '[backColor]',
      '[showLabel]',
      '[quietZoneLeft]',
      '[quietZoneTop]',
      '[labelPosition]',
      '[fontStyle]',
      '[fontWeight]',
      '[textDecoration]',
      '[addOn]',
      '[addOnLabelPosition]',
      '[textAlign]',
      '[fontFamily]',
      '[fontSize]',
      '[quietZoneBottom]',
    ],
  },
  BC_CODE49: {
    description: 'Renders a Code 49 barcode in the cell.',
    parameters: ['value', '[color]', '[backColor]'],
  },
  BC_CODE93: {
    description: 'Renders a Code 93 barcode in the cell.',
    parameters: [
      'value',
      '[color]',
      '[backColor]',
      '[showLabel]',
      '[quietZoneLeft]',
      '[quietZoneTop]',
      '[labelPosition]',
      '[fontStyle]',
      '[fontWeight]',
      '[textDecoration]',
      '[addOn]',
      '[addOnLabelPosition]',
      '[textAlign]',
      '[fontFamily]',
      '[fontSize]',
      '[quietZoneBottom]',
    ],
  },
  BC_CODE128: {
    description: 'Renders a Code 128 barcode in the cell.',
    parameters: [
      'value',
      '[color]',
      '[backColor]',
      '[showLabel]',
      '[quietZoneLeft]',
      '[quietZoneTop]',
      '[labelPosition]',
      '[fontStyle]',
      '[fontWeight]',
      '[textDecoration]',
      '[addOn]',
      '[addOnLabelPosition]',
      '[textAlign]',
      '[fontFamily]',
      '[fontSize]',
      '[quietZoneBottom]',
    ],
  },
  BC_DATAMATRIX: {
    description: 'Renders a Data Matrix code in the cell.',
    parameters: ['value', '[color]', '[backColor]'],
  },
  BC_EAN13: {
    description: 'Renders an EAN-13 barcode in the cell.',
    parameters: [
      'value',
      '[color]',
      '[backColor]',
      '[showLabel]',
      '[quietZoneLeft]',
      '[quietZoneTop]',
      '[labelPosition]',
      '[fontStyle]',
      '[fontWeight]',
      '[textDecoration]',
      '[addOn]',
      '[addOnLabelPosition]',
      '[textAlign]',
      '[fontFamily]',
      '[fontSize]',
      '[quietZoneBottom]',
    ],
  },
  BC_EAN8: {
    description: 'Renders an EAN-8 barcode in the cell.',
    parameters: [
      'value',
      '[color]',
      '[backColor]',
      '[showLabel]',
      '[quietZoneLeft]',
      '[quietZoneTop]',
      '[labelPosition]',
      '[fontStyle]',
      '[fontWeight]',
      '[textDecoration]',
      '[addOn]',
      '[addOnLabelPosition]',
      '[textAlign]',
      '[fontFamily]',
      '[fontSize]',
      '[quietZoneBottom]',
    ],
  },
  BC_GS1_128: {
    description: 'Renders a GS1-128 barcode in the cell.',
    parameters: [
      'value',
      '[color]',
      '[backColor]',
      '[showLabel]',
      '[quietZoneLeft]',
      '[quietZoneTop]',
      '[labelPosition]',
      '[fontStyle]',
      '[fontWeight]',
      '[textDecoration]',
      '[addOn]',
      '[addOnLabelPosition]',
      '[textAlign]',
      '[fontFamily]',
      '[fontSize]',
      '[quietZoneBottom]',
    ],
  },
  BC_PDF417: {
    description: 'Renders a PDF417 barcode in the cell.',
    parameters: ['value', '[color]', '[backColor]'],
  },
  BC_QRCODE: {
    description: 'Renders a QR code in the cell.',
    parameters: [
      'value',
      '[color]',
      '[backColor]',
      '[errorCorrectionLevel]',
      '[model]',
      '[version]',
      '[mask]',
      '[connection]',
      '[connectionNo]',
      '[charCode]',
      '[charset]',
      '[quietZoneLeft]',
      '[quietZoneTop]',
      '[quietZoneRight]',
      '[quietZoneBottom]',
    ],
  },
  BOXPLOTSPARKLINE: {
    description: 'Shows the distribution of values as a compact box plot.',
    parameters: [
      'points',
      'boxPlotClass',
      '[showAverage]',
      '[scaleStart]',
      '[scaleEnd]',
      '[acceptableStart]',
      '[acceptableEnd]',
      '[colorScheme]',
      '[style]',
      '[vertical]',
    ],
  },
  BULLETSPARKLINE: {
    description: 'Displays a measure against a target and performance ranges.',
    parameters: [
      'measure',
      'target',
      'maxi',
      '[good]',
      '[bad]',
      '[forecast]',
      '[tickUnit]',
      '[colorScheme]',
      '[vertical]',
      '[measureColor]',
      '[targetColor]',
      '[maxiColor]',
      '[goodColor]',
      '[badColor]',
      '[forecastColor]',
      '[allowMeasureOverMaxi]',
      '[barSize]',
    ],
  },
  BYCOL: {
    description: 'Applies a lambda to each column of an array.',
    parameters: ['array', 'lambda'],
  },
  BYROW: {
    description: 'Applies a lambda to each row of an array.',
    parameters: ['array', 'lambda'],
  },
  CEILING: {
    description: 'Rounds a number up to a multiple of the significance.',
    parameters: ['number', 'significance'],
  },
  'CEILING.MATH': {
    description: 'Rounds a number up to an integer or specified multiple.',
    parameters: ['number', '[significance]', '[mode]'],
  },
  'CEILING.PRECISE': {
    description: 'Rounds a number up to a multiple of the significance.',
    parameters: ['number', '[significance]'],
  },
  CHAR: {
    description: 'Finds the character represented by a character code.',
    parameters: ['number'],
  },
  CHIDIST: {
    description: 'Calculates a right-tailed chi-square probability.',
    parameters: ['x', 'deg_freedom'],
  },
  CHIINV: {
    description: 'Finds a chi-square value for a right-tailed probability.',
    parameters: ['probability', 'deg_freedom'],
  },
  'CHISQ.DIST': {
    description: 'Calculates a chi-square probability or density.',
    parameters: ['x', 'deg_freedom', 'cumulative'],
  },
  'CHISQ.DIST.RT': {
    description: 'Calculates a right-tailed chi-square probability.',
    parameters: ['x', 'deg_freedom'],
  },
  'CHISQ.INV': {
    description: 'Finds a chi-square value for a cumulative probability.',
    parameters: ['probability', 'deg_freedom'],
  },
  'CHISQ.INV.RT': {
    description: 'Finds a chi-square value for a right-tailed probability.',
    parameters: ['probability', 'deg_freedom'],
  },
  'CHISQ.TEST': {
    description: 'Tests whether observed and expected frequencies differ.',
    parameters: ['actual_range', 'expected_range'],
  },
  CHITEST: {
    description: 'Tests whether observed and expected frequencies differ.',
    parameters: ['actual_range', 'expected_range'],
  },
  CHOOSE: {
    description: 'Selects a value from a list by its position.',
    parameters: ['index_num', 'value1', '[value2]', '...'],
  },
  CHOOSECOLS: {
    description: 'Selects columns from an array by position.',
    parameters: ['array', 'col_num1', '[col_num2]', '...'],
  },
  CHOOSEROWS: {
    description: 'Selects rows from an array by position.',
    parameters: ['array', 'row_num1', '[row_num2]', '...'],
  },
  CLEAN: {
    description: 'Removes nonprinting characters from text.',
    parameters: ['text'],
  },
  CODE: {
    description: 'Finds the character code of the first character in text.',
    parameters: ['text'],
  },
  COLUMN: {
    description: 'Finds the column number of a reference.',
    parameters: ['[reference]'],
  },
  COLUMNS: {
    description: 'Counts the columns in an array or reference.',
    parameters: ['array'],
  },
  COLUMNSPARKLINE: {
    description: 'Displays values in a compact column chart.',
    parameters: [
      'data',
      'dataOrientation',
      '[dateAxisData]',
      '[dateAxisOrientation]',
      '[setting]',
    ],
  },
  COMBIN: {
    description: 'Counts combinations of items without repetition.',
    parameters: ['number', 'number_chosen'],
  },
  COMBINA: {
    description: 'Counts combinations of items with repetition allowed.',
    parameters: ['number', 'number_chosen'],
  },
  COMPLEX: {
    description: 'Forms a complex number from real and imaginary parts.',
    parameters: ['real_num', 'i_num', '[suffix]'],
  },
  CONCAT: {
    description: 'Joins text from individual values or ranges.',
    parameters: ['text1', '[text2]', '...'],
  },
  CONCATENATE: {
    description: 'Joins text values into one string.',
    parameters: ['text1', '[text2]', '...'],
  },
  CONFIDENCE: {
    description:
      'Calculates a confidence interval using a normal distribution.',
    parameters: ['alpha', 'standard_dev', 'size'],
  },
  'CONFIDENCE.NORM': {
    description:
      'Calculates a confidence interval using a normal distribution.',
    parameters: ['alpha', 'standard_dev', 'size'],
  },
  'CONFIDENCE.T': {
    description: 'Calculates a confidence interval using a t distribution.',
    parameters: ['alpha', 'standard_dev', 'size'],
  },
  CONVERT: {
    description: 'Converts a number between measurement units.',
    parameters: ['number', 'from_unit', 'to_unit'],
  },
  CORREL: {
    description: 'Calculates the correlation between two data sets.',
    parameters: ['array1', 'array2'],
  },
  COS: {
    description: 'Calculates the cosine of an angle in radians.',
    parameters: ['number'],
  },
  COSH: {
    description: 'Calculates the hyperbolic cosine of a number.',
    parameters: ['number'],
  },
  COT: {
    description: 'Calculates the cotangent of an angle in radians.',
    parameters: ['number'],
  },
  COTH: {
    description: 'Calculates the hyperbolic cotangent of a number.',
    parameters: ['number'],
  },
  COUNTBLANK: {
    description: 'Counts empty cells in a range.',
    parameters: ['range'],
  },
  COUPDAYBS: {
    description: 'Counts days from the start of a coupon period to settlement.',
    parameters: ['settlement', 'maturity', 'frequency', '[basis]'],
  },
  COUPDAYS: {
    description: 'Counts days in the coupon period containing settlement.',
    parameters: ['settlement', 'maturity', 'frequency', '[basis]'],
  },
  COUPDAYSNC: {
    description: 'Counts days from settlement to the next coupon date.',
    parameters: ['settlement', 'maturity', 'frequency', '[basis]'],
  },
  COUPNCD: {
    description: 'Finds the next coupon date after settlement.',
    parameters: ['settlement', 'maturity', 'frequency', '[basis]'],
  },
  COUPNUM: {
    description: 'Counts coupon payments due between settlement and maturity.',
    parameters: ['settlement', 'maturity', 'frequency', '[basis]'],
  },
  COUPPCD: {
    description: 'Finds the coupon date before settlement.',
    parameters: ['settlement', 'maturity', 'frequency', '[basis]'],
  },
  // TASK 108: the Designer's Insert Function search also matches description words, so the
  // covariance wording must carry the statistical term users search for (trial: searching
  // "average" answers the COVAR family too — their definitions read "...average of the products...").
  COVAR: {
    description:
      'Returns the covariance, the average of the products of paired deviations for two sets of numbers.',
    parameters: ['array1', 'array2'],
  },
  'COVARIANCE.P': {
    description:
      'Returns the population covariance, the average of the products of paired deviations for two sets of numbers.',
    parameters: ['array1', 'array2'],
  },
  'COVARIANCE.S': {
    description:
      'Returns the sample covariance, the average of the products of paired deviations for two sets of numbers.',
    parameters: ['array1', 'array2'],
  },
  CRITBINOM: {
    description:
      'Finds the smallest success count reaching a cumulative binomial probability.',
    parameters: ['trials', 'probability_s', 'alpha'],
  },
  CSC: {
    description: 'Calculates the cosecant of an angle in radians.',
    parameters: ['number'],
  },
  CSCH: {
    description: 'Calculates the hyperbolic cosecant of a number.',
    parameters: ['number'],
  },
  CUMIPMT: {
    description: 'Adds interest payments over a range of loan periods.',
    parameters: ['rate', 'nper', 'pv', 'start_period', 'end_period', 'type'],
  },
  CUMPRINC: {
    description: 'Adds principal payments over a range of loan periods.',
    parameters: ['rate', 'nper', 'pv', 'start_period', 'end_period', 'type'],
  },
  COUNT: {
    description: 'Counts numeric values in its arguments.',
    parameters: ['value1', '[value2]', '...'],
  },
  COUNTA: {
    description: 'Counts nonempty values in its arguments.',
    parameters: ['value1', '[value2]', '...'],
  },
  COUNTIF: {
    description: 'Counts cells that meet a condition.',
    parameters: ['range', 'criteria'],
  },
  COUNTIFS: {
    description: 'Counts cells that meet all supplied conditions.',
    parameters: [
      'criteria_range1',
      'criteria1',
      '[criteria_range2]',
      '[criteria2]',
      '...',
    ],
    repeatFrom: 2,
  },
  DATE: {
    description: 'Constructs a date from year, month and day.',
    parameters: ['year', 'month', 'day'],
  },
  DATEDIF: {
    description:
      'Calculates the difference between two dates in a chosen unit.',
    parameters: ['start_date', 'end_date', 'unit'],
  },
  DATEVALUE: {
    description: 'Converts date text to a date serial number.',
    parameters: ['date_text'],
  },
  DAVERAGE: {
    description: 'Averages database records that match criteria.',
    parameters: ['database', 'field', 'criteria'],
  },
  DAY: {
    description: 'Extracts the day of the month from a date.',
    parameters: ['serial_number'],
  },
  DAYS: {
    description: 'Counts days between two dates.',
    parameters: ['end_date', 'start_date'],
  },
  DAYS360: {
    description: 'Counts days between dates using a 360-day year.',
    parameters: ['start_date', 'end_date', '[method]'],
  },
  DB: {
    description: 'Calculates fixed-declining depreciation for a period.',
    parameters: ['cost', 'salvage', 'life', 'period', '[month]'],
  },
  DBCS: {
    description: 'Converts half-width characters to full-width characters.',
    parameters: ['text'],
  },
  DCOUNT: {
    description: 'Counts numeric database records that match criteria.',
    parameters: ['database', 'field', 'criteria'],
  },
  DCOUNTA: {
    description: 'Counts nonempty database records that match criteria.',
    parameters: ['database', 'field', 'criteria'],
  },
  DDB: {
    description: 'Calculates declining-balance depreciation for a period.',
    parameters: ['cost', 'salvage', 'life', 'period', '[factor]'],
  },
  DEC2BIN: {
    description: 'Converts a decimal integer to binary.',
    parameters: ['number', '[places]'],
  },
  DEC2HEX: {
    description: 'Converts a decimal integer to hexadecimal.',
    parameters: ['number', '[places]'],
  },
  DEC2OCT: {
    description: 'Converts a decimal integer to octal.',
    parameters: ['number', '[places]'],
  },
  DECIMAL: {
    description:
      'Converts text representing a number in a given base to decimal.',
    parameters: ['text', 'radix'],
  },
  DEGREES: {
    description: 'Converts an angle from radians to degrees.',
    parameters: ['angle'],
  },
  DELTA: {
    description: 'Tests whether two numbers are equal.',
    parameters: ['number1', '[number2]'],
  },
  DEVSQ: {
    description: 'Adds squared deviations from the mean.',
    parameters: ['number1', '[number2]', '...'],
  },
  DGET: {
    description: 'Retrieves a single database value matching criteria.',
    parameters: ['database', 'field', 'criteria'],
  },
  DISC: {
    description: 'Calculates the discount rate of a security.',
    parameters: ['settlement', 'maturity', 'pr', 'redemption', '[basis]'],
  },
  DMAX: {
    description: 'Finds the largest database value matching criteria.',
    parameters: ['database', 'field', 'criteria'],
  },
  DMIN: {
    description: 'Finds the smallest database value matching criteria.',
    parameters: ['database', 'field', 'criteria'],
  },
  DOLLAR: {
    description: 'Formats a number as currency text.',
    parameters: ['number', '[decimals]'],
  },
  DOLLARDE: {
    description: 'Converts a fractional dollar price to a decimal price.',
    parameters: ['fractional_dollar', 'fraction'],
  },
  DOLLARFR: {
    description: 'Converts a decimal dollar price to a fractional price.',
    parameters: ['decimal_dollar', 'fraction'],
  },
  DPRODUCT: {
    description: 'Multiplies database values matching criteria.',
    parameters: ['database', 'field', 'criteria'],
  },
  DROP: {
    description: 'Removes rows or columns from the edges of an array.',
    parameters: ['array', 'rows', '[columns]'],
  },
  DSTDEV: {
    description:
      'Calculates sample standard deviation for matching database records.',
    parameters: ['database', 'field', 'criteria'],
  },
  DSTDEVP: {
    description:
      'Calculates population standard deviation for matching database records.',
    parameters: ['database', 'field', 'criteria'],
  },
  DSUM: {
    description: 'Adds database values matching criteria.',
    parameters: ['database', 'field', 'criteria'],
  },
  DURATION: {
    description: 'Calculates the Macauley duration of a security.',
    parameters: [
      'settlement',
      'maturity',
      'coupon',
      'yld',
      'frequency',
      '[basis]',
    ],
  },
  DVAR: {
    description: 'Calculates sample variance for matching database records.',
    parameters: ['database', 'field', 'criteria'],
  },
  DVARP: {
    description:
      'Calculates population variance for matching database records.',
    parameters: ['database', 'field', 'criteria'],
  },
  CASCADESPARKLINE: {
    description:
      'Shows successive increases and decreases as a compact waterfall chart.',
    parameters: [
      'pointsRange',
      'pointIndex',
      '[labelsRange]',
      '[minimum]',
      '[maximum]',
      '[colorPositive]',
      '[colorNegative]',
      '[vertical]',
      '[itemTypeRange]',
      '[colorTotal]',
    ],
  },
  CUMEDIST: {
    description: 'Finds the cumulative position of a row within its partition.',
    parameters: [],
  },
  DENSERANK: {
    description: 'Ranks a row within its partition without gaps for ties.',
    parameters: [],
  },
  EDATE: {
    description: 'Moves a date by a specified number of months.',
    parameters: ['start_date', 'months'],
  },
  EFFECT: {
    description: 'Calculates an effective annual rate from a nominal rate.',
    parameters: ['nominal_rate', 'npery'],
  },
  ENCODEURL: {
    description: 'Encodes text for use in a URL.',
    parameters: ['text'],
  },
  EOMONTH: {
    description: 'Finds the last day of a month offset from a date.',
    parameters: ['start_date', 'months'],
  },
  ERF: {
    description: 'Calculates the error function between two limits.',
    parameters: ['lower_limit', '[upper_limit]'],
  },
  'ERF.PRECISE': {
    description: 'Calculates the error function from zero to a limit.',
    parameters: ['x'],
  },
  ERFC: {
    description: 'Calculates the complementary error function.',
    parameters: ['x'],
  },
  'ERFC.PRECISE': {
    description: 'Calculates the complementary error function.',
    parameters: ['x'],
  },
  'ERROR.TYPE': {
    description: 'Identifies an error by its numeric code.',
    parameters: ['error_val'],
  },
  EURO: {
    description:
      'Reports how much a listed euro-area currency amounted to one euro.',
    parameters: ['code'],
  },
  EUROCONVERT: {
    description: 'Converts between euro and participating currencies.',
    parameters: [
      'number',
      'source',
      'target',
      '[full_precision]',
      '[triangulation_precision]',
    ],
  },
  EVEN: {
    description: 'Rounds a number away from zero to an even integer.',
    parameters: ['number'],
  },
  EXACT: {
    description: 'Compares two text strings with case sensitivity.',
    parameters: ['text1', 'text2'],
  },
  EXP: { description: 'Raises e to a given power.', parameters: ['number'] },
  EXPAND: {
    description: 'Expands an array to specified dimensions.',
    parameters: ['array', 'rows', '[columns]', '[pad_with]'],
  },
  'EXPON.DIST': {
    description: 'Calculates an exponential probability or density.',
    parameters: ['x', 'lambda', 'cumulative'],
  },
  EXPONDIST: {
    description: 'Calculates an exponential probability or density.',
    parameters: ['x', 'lambda', 'cumulative'],
  },
  'F.DIST': {
    description: 'Calculates an F distribution probability or density.',
    parameters: ['x', 'deg_freedom1', 'deg_freedom2', 'cumulative'],
  },
  'F.DIST.RT': {
    description: 'Calculates a right-tailed F distribution probability.',
    parameters: ['x', 'deg_freedom1', 'deg_freedom2'],
  },
  'F.INV': {
    description: 'Finds an F distribution value for a cumulative probability.',
    parameters: ['probability', 'deg_freedom1', 'deg_freedom2'],
  },
  'F.INV.RT': {
    description:
      'Finds an F distribution value for a right-tailed probability.',
    parameters: ['probability', 'deg_freedom1', 'deg_freedom2'],
  },
  'F.TEST': {
    description: 'Compares the variances of two samples.',
    parameters: ['array1', 'array2'],
  },
  FACT: {
    description: 'Calculates the factorial of a number.',
    parameters: ['number'],
  },
  FACTDOUBLE: {
    description: 'Calculates the double factorial of a number.',
    parameters: ['number'],
  },
  FALSE: { description: 'Provides the logical value false.', parameters: [] },
  FDIST: {
    description: 'Calculates a right-tailed F distribution probability.',
    parameters: ['x', 'deg_freedom1', 'deg_freedom2'],
  },
  FILTER: {
    description: 'Selects array rows or columns using a condition.',
    parameters: ['array', 'include', '[if_empty]'],
  },
  FILTERXML: {
    description: 'Selects data from XML using an XPath expression.',
    parameters: ['xml', 'xpath'],
  },
  FIND: {
    description: 'Finds text within another string, respecting case.',
    parameters: ['find_text', 'within_text', '[start_num]'],
  },
  FINDB: {
    description: 'Finds text within another string using byte positions.',
    parameters: ['find_text', 'within_text', '[start_num]'],
  },
  FINV: {
    description:
      'Finds an F distribution value for a right-tailed probability.',
    parameters: ['probability', 'deg_freedom1', 'deg_freedom2'],
  },
  FISHER: {
    description: 'Calculates the Fisher transformation of a value.',
    parameters: ['x'],
  },
  FISHERINV: {
    description: 'Reverses the Fisher transformation.',
    parameters: ['y'],
  },
  FIXED: {
    description: 'Formats a number as text with a fixed number of decimals.',
    parameters: ['number', '[decimals]', '[no_commas]'],
  },
  FLOOR: {
    description: 'Rounds a number down to a multiple of the significance.',
    parameters: ['number', 'significance'],
  },
  'FLOOR.MATH': {
    description: 'Rounds a number down to an integer or specified multiple.',
    parameters: ['number', '[significance]', '[mode]'],
  },
  'FLOOR.PRECISE': {
    description: 'Rounds a number down to a multiple of the significance.',
    parameters: ['number', '[significance]'],
  },
  FORECAST: {
    description: 'Predicts a value using linear regression.',
    parameters: ['x', "known_y's", "known_x's"],
  },
  FORMULATEXT: {
    description: 'Returns the formula in a referenced cell as text.',
    parameters: ['reference'],
  },
  FREQUENCY: {
    description: 'Counts values falling into intervals defined by bins.',
    parameters: ['data_array', 'bins_array'],
  },
  FTEST: {
    description: 'Compares the variances of two samples.',
    parameters: ['array1', 'array2'],
  },
  FV: {
    description: 'Calculates the future value of an investment.',
    parameters: ['rate', 'nper', 'pmt', '[pv]', '[type]'],
  },
  FVSCHEDULE: {
    description: 'Calculates future value using a schedule of interest rates.',
    parameters: ['principal', 'schedule'],
  },
  GAMMA: {
    description: 'Calculates the gamma function at a value.',
    parameters: ['number'],
  },
  'GAMMA.DIST': {
    description: 'Calculates a gamma distribution probability or density.',
    parameters: ['x', 'alpha', 'beta', 'cumulative'],
  },
  'GAMMA.INV': {
    description:
      'Finds a gamma distribution value for a cumulative probability.',
    parameters: ['probability', 'alpha', 'beta'],
  },
  GAMMADIST: {
    description: 'Calculates a gamma distribution probability or density.',
    parameters: ['x', 'alpha', 'beta', 'cumulative'],
  },
  GAMMAINV: {
    description:
      'Finds a gamma distribution value for a cumulative probability.',
    parameters: ['probability', 'alpha', 'beta'],
  },
  GAMMALN: {
    description: 'Calculates the natural logarithm of the gamma function.',
    parameters: ['x'],
  },
  'GAMMALN.PRECISE': {
    description: 'Calculates the natural logarithm of the gamma function.',
    parameters: ['x'],
  },
  GAUSS: {
    description:
      'Finds the normal probability between zero and a standardized value.',
    parameters: ['z'],
  },
  GCD: {
    description: 'Finds the greatest common divisor of integers.',
    parameters: ['number1', '[number2]', '...'],
  },
  GEOMEAN: {
    description: 'Calculates the geometric mean of positive values.',
    parameters: ['number1', '[number2]', '...'],
  },
  GESTEP: {
    description: 'Tests whether a number is at least a threshold.',
    parameters: ['number', '[step]'],
  },
  GETPIVOTDATA: {
    description: 'Retrieves a value from a pivot table by field and item.',
    parameters: ['data_field', 'pivot_table', '[field1]', '[item1]', '...'],
    repeatFrom: 2,
  },
  GROWTH: {
    description: 'Predicts values using an exponential growth trend.',
    parameters: ["known_y's", "[known_x's]", "[new_x's]", '[const]'],
  },
  HARMEAN: {
    description: 'Calculates the harmonic mean of positive values.',
    parameters: ['number1', '[number2]', '...'],
  },
  HBARSPARKLINE: {
    description: 'Displays a value as a compact horizontal bar.',
    parameters: ['value', '[colorScheme]'],
  },
  HEX2BIN: {
    description: 'Converts a hexadecimal number to binary.',
    parameters: ['number', '[places]'],
  },
  HEX2DEC: {
    description: 'Converts a hexadecimal number to decimal.',
    parameters: ['number'],
  },
  HEX2OCT: {
    description: 'Converts a hexadecimal number to octal.',
    parameters: ['number', '[places]'],
  },
  HLOOKUP: {
    description: 'Looks across the first row of a table for a matching value.',
    parameters: [
      'lookup_value',
      'table_array',
      'row_index_num',
      '[range_lookup]',
    ],
  },
  HOUR: {
    description: 'Extracts the hour from a time.',
    parameters: ['serial_number'],
  },
  HSTACK: {
    description: 'Combines arrays side by side.',
    parameters: ['array1', '[array2]', '...'],
  },
  HYPERLINK: {
    description: 'Creates a link with optional display text.',
    parameters: ['link_location', '[friendly_name]'],
  },
  'HYPGEOM.DIST': {
    description:
      'Calculates a hypergeometric probability or cumulative probability.',
    parameters: [
      'sample_s',
      'number_sample',
      'population_s',
      'number_pop',
      'cumulative',
    ],
  },
  HYPGEOMDIST: {
    description: 'Calculates a hypergeometric probability.',
    parameters: ['sample_s', 'number_sample', 'population_s', 'number_pop'],
  },
  IFNA: {
    description: 'Replaces a not-available error with an alternative.',
    parameters: ['value', 'value_if_na'],
  },
  IFS: {
    description: 'Returns the result for the first true condition.',
    parameters: [
      'logical_test1',
      'value_if_true1',
      '[logical_test2]',
      '[value_if_true2]',
      '...',
    ],
    repeatFrom: 2,
  },
  IMABS: {
    description: 'Calculates the magnitude of a complex number.',
    parameters: ['inumber'],
  },
  IMAGINARY: {
    description: 'Extracts the imaginary coefficient of a complex number.',
    parameters: ['inumber'],
  },
  IMARGUMENT: {
    description: 'Finds the angle of a complex number.',
    parameters: ['inumber'],
  },
  IMCONJUGATE: {
    description: 'Finds the complex conjugate of a number.',
    parameters: ['inumber'],
  },
  IMCOS: {
    description: 'Calculates the cosine of a complex number.',
    parameters: ['inumber'],
  },
  IMCOSH: {
    description: 'Calculates the hyperbolic cosine of a complex number.',
    parameters: ['inumber'],
  },
  IMCOT: {
    description: 'Calculates the cotangent of a complex number.',
    parameters: ['inumber'],
  },
  IMCSC: {
    description: 'Calculates the cosecant of a complex number.',
    parameters: ['inumber'],
  },
  IMCSCH: {
    description: 'Calculates the hyperbolic cosecant of a complex number.',
    parameters: ['inumber'],
  },
  IMDIV: {
    description: 'Divides one complex number by another.',
    parameters: ['inumber1', 'inumber2'],
  },
  IMEXP: {
    description: 'Calculates e raised to a complex power.',
    parameters: ['inumber'],
  },
  IMLN: {
    description: 'Calculates the natural logarithm of a complex number.',
    parameters: ['inumber'],
  },
  IMLOG10: {
    description: 'Calculates the base-ten logarithm of a complex number.',
    parameters: ['inumber'],
  },
  IMLOG2: {
    description: 'Calculates the base-two logarithm of a complex number.',
    parameters: ['inumber'],
  },
  IMPOWER: {
    description: 'Raises a complex number to a power.',
    parameters: ['inumber', 'number'],
  },
  IMPRODUCT: {
    description: 'Multiplies complex numbers.',
    parameters: ['inumber1', '[inumber2]', '...'],
  },
  IMREAL: {
    description: 'Extracts the real coefficient of a complex number.',
    parameters: ['inumber'],
  },
  IMSEC: {
    description: 'Calculates the secant of a complex number.',
    parameters: ['inumber'],
  },
  IMSECH: {
    description: 'Calculates the hyperbolic secant of a complex number.',
    parameters: ['inumber'],
  },
  IMSIN: {
    description: 'Calculates the sine of a complex number.',
    parameters: ['inumber'],
  },
  IMSINH: {
    description: 'Calculates the hyperbolic sine of a complex number.',
    parameters: ['inumber'],
  },
  IMSQRT: {
    description: 'Calculates the square root of a complex number.',
    parameters: ['inumber'],
  },
  IMSUB: {
    description: 'Subtracts one complex number from another.',
    parameters: ['inumber1', 'inumber2'],
  },
  IMSUM: {
    description: 'Adds complex numbers.',
    parameters: ['inumber1', '[inumber2]', '...'],
  },
  IMTAN: {
    description: 'Calculates the tangent of a complex number.',
    parameters: ['inumber'],
  },
  INDIRECT: {
    description: 'Resolves a cell reference supplied as text.',
    parameters: ['ref_text', '[a1]'],
  },
  INT: {
    description: 'Rounds a number down to an integer.',
    parameters: ['number'],
  },
  INTERCEPT: {
    description: 'Finds the intercept of a linear regression line.',
    parameters: ['known_y', 'known_x'],
  },
  INTRATE: {
    description: 'Calculates the interest rate of a fully invested security.',
    parameters: [
      'settlement',
      'maturity',
      'investment',
      'redemption',
      '[basis]',
    ],
  },
  IPMT: {
    description: 'Calculates the interest portion of a payment for a period.',
    parameters: ['rate', 'per', 'nper', 'pv', '[fv]', '[type]'],
  },
  IRR: {
    description:
      'Calculates the internal rate of return for periodic cash flows.',
    parameters: ['values', '[guess]'],
  },
  ISBLANK: {
    description: 'Tests whether a value refers to an empty cell.',
    parameters: ['value'],
  },
  ISERR: {
    description: 'Tests for an error other than not available.',
    parameters: ['value'],
  },
  ISERROR: {
    description: 'Tests whether a value is an error.',
    parameters: ['value'],
  },
  ISEVEN: {
    description: 'Tests whether an integer is even.',
    parameters: ['number'],
  },
  ISFORMULA: {
    description: 'Tests whether a referenced cell contains a formula.',
    parameters: ['reference'],
  },
  ISLOGICAL: {
    description: 'Tests whether a value is logical.',
    parameters: ['value'],
  },
  ISNA: {
    description: 'Tests whether a value is a not-available error.',
    parameters: ['value'],
  },
  ISNONTEXT: {
    description: 'Tests whether a value is not text.',
    parameters: ['value'],
  },
  ISNUMBER: {
    description: 'Tests whether a value is numeric.',
    parameters: ['value'],
  },
  'ISO.CEILING': {
    description: 'Rounds a number up to a multiple of the significance.',
    parameters: ['number', '[significance]'],
  },
  ISODD: {
    description: 'Tests whether an integer is odd.',
    parameters: ['number'],
  },
  ISOMITTED: {
    description: 'Tests whether a lambda argument was omitted.',
    parameters: ['argument'],
  },
  ISOWEEKNUM: {
    description: 'Finds the ISO week number for a date.',
    parameters: ['date'],
  },
  ISPMT: {
    description: 'Calculates interest paid in a specified investment period.',
    parameters: ['rate', 'per', 'nper', 'pv'],
  },
  ISREF: {
    description: 'Tests whether a value is a reference.',
    parameters: ['value'],
  },
  ISTEXT: {
    description: 'Tests whether a value is text.',
    parameters: ['value'],
  },
  KURT: {
    description: 'Calculates excess kurtosis for a sample.',
    parameters: ['number1', '[number2]', '...'],
  },
  LAG: {
    description:
      'Reads a value from a row a given number of positions before the current row.',
    parameters: ['value_function', '[offset_value]', '[default_value]'],
  },
  LARGE: {
    description: 'Finds a value by its descending rank in a data set.',
    parameters: ['array', 'k'],
  },
  LASTVALUE: {
    description: 'Reads a value from the last row of the window frame.',
    parameters: ['value_function'],
  },
  LCM: {
    description: 'Finds the least common multiple of integers.',
    parameters: ['number1', '[number2]', '...'],
  },
  LEAD: {
    description:
      'Reads a value from a row a given number of positions after the current row.',
    parameters: ['value_function', '[offset_value]', '[default_value]'],
  },
  LEFTB: {
    description: 'Takes bytes from the beginning of text.',
    parameters: ['text', '[num_bytes]'],
  },
  LEN: { description: 'Counts characters in text.', parameters: ['text'] },
  LENB: { description: 'Counts bytes in text.', parameters: ['text'] },
  LINESPARKLINE: {
    description: 'Displays values in a compact line chart.',
    parameters: [
      'data',
      'dataOrientation',
      '[dateAxisData]',
      '[dateAxisOrientation]',
      '[setting]',
    ],
  },
  LN: {
    description: 'Calculates the natural logarithm of a number.',
    parameters: ['number'],
  },
  LOG: {
    description: 'Calculates a logarithm in a specified base.',
    parameters: ['number', '[base]'],
  },
  LOG10: {
    description: 'Calculates the base-ten logarithm of a number.',
    parameters: ['number'],
  },
  LOGINV: {
    description: 'Finds a lognormal value for a cumulative probability.',
    parameters: ['probability', 'mean', 'standard_dev'],
  },
  'LOGNORM.DIST': {
    description: 'Calculates a lognormal probability or density.',
    parameters: ['x', 'mean', 'standard_dev', 'cumulative'],
  },
  'LOGNORM.INV': {
    description: 'Finds a lognormal value for a cumulative probability.',
    parameters: ['probability', 'mean', 'standard_dev'],
  },
  LOGNORMDIST: {
    description: 'Calculates a cumulative lognormal probability.',
    parameters: ['x', 'mean', 'standard_dev'],
  },
  LOOKUP: {
    description: 'Looks up a value in a vector or array.',
    parameters: ['lookup_value', 'lookup_vector', '[result_vector]'],
  },
  LOWER: { description: 'Converts text to lowercase.', parameters: ['text'] },
  MAKEARRAY: {
    description: 'Builds an array by applying a lambda to each position.',
    parameters: ['rows', 'cols', 'lambda'],
  },
  MAP: {
    description: 'Applies a lambda to corresponding values in arrays.',
    parameters: ['array1', '[array2]', '...', 'lambda'],
  },
  MAXA: {
    description:
      'Finds the largest value including logical values and text in references.',
    parameters: ['value1', '[value2]', '...'],
  },
  MAXIFS: {
    description: 'Finds the largest value meeting all conditions.',
    parameters: [
      'max_range',
      'criteria_range1',
      'criteria1',
      '[criteria_range2]',
      '[criteria2]',
      '...',
    ],
    repeatFrom: 3,
  },
  MDETERM: {
    description: 'Calculates the determinant of a matrix.',
    parameters: ['array'],
  },
  MDURATION: {
    description: 'Calculates the modified duration of a security.',
    parameters: [
      'settlement',
      'maturity',
      'coupon',
      'yld',
      'frequency',
      '[basis]',
    ],
  },
  MEDIAN: {
    description: 'Finds the middle value of a data set.',
    parameters: ['number1', '[number2]', '...'],
  },
  MID: {
    description: 'Takes characters from a position in text.',
    parameters: ['text', 'start_num', 'num_chars'],
  },
  MIDB: {
    description: 'Takes bytes from a position in text.',
    parameters: ['text', 'start_num', 'num_bytes'],
  },
  MINA: {
    description:
      'Finds the smallest value including logical values and text in references.',
    parameters: ['value1', '[value2]', '...'],
  },
  MINIFS: {
    description: 'Finds the smallest value meeting all conditions.',
    parameters: [
      'min_range',
      'criteria_range1',
      'criteria1',
      '[criteria_range2]',
      '[criteria2]',
      '...',
    ],
    repeatFrom: 3,
  },
  MINUTE: {
    description: 'Extracts the minute from a time.',
    parameters: ['serial_number'],
  },
  MINVERSE: {
    description: 'Calculates the inverse of a matrix.',
    parameters: ['array'],
  },
  MIRR: {
    description:
      'Calculates a modified internal rate of return for cash flows.',
    parameters: ['values', 'finance_rate', 'reinvest_rate'],
  },
  MMULT: {
    description: 'Multiplies two matrices.',
    parameters: ['array1', 'array2'],
  },
  MOD: {
    description: 'Finds the remainder after division.',
    parameters: ['number', 'divisor'],
  },
  MODE: {
    description: 'Finds the most frequently occurring value.',
    parameters: ['number1', '[number2]', '...'],
  },
  'MODE.MULT': {
    description: 'Finds the most frequently occurring values.',
    parameters: ['number1', '[number2]', '...'],
  },
  'MODE.SNGL': {
    description: 'Finds the most frequently occurring value.',
    parameters: ['number1', '[number2]', '...'],
  },
  MONTH: {
    description: 'Extracts the month from a date.',
    parameters: ['serial_number'],
  },
  MROUND: {
    description: 'Rounds a number to the nearest specified multiple.',
    parameters: ['number', 'multiple'],
  },
  MULTINOMIAL: {
    description: 'Calculates the multinomial of a set of numbers.',
    parameters: ['number1', '[number2]', '...'],
  },
  MUNIT: {
    description: 'Creates an identity matrix of a specified size.',
    parameters: ['dimension'],
  },
  N: {
    description: 'Converts a value to a number where possible.',
    parameters: ['value'],
  },
  NA: { description: 'Provides a not-available error.', parameters: [] },
  'NEGBINOM.DIST': {
    description:
      'Calculates a negative binomial probability or cumulative probability.',
    parameters: ['number_f', 'number_s', 'probability_s', 'cumulative'],
  },
  NEGBINOMDIST: {
    description: 'Calculates a negative binomial probability.',
    parameters: ['number_f', 'number_s', 'probability_s'],
  },
  NETWORKDAYS: {
    description: 'Counts weekdays between dates excluding specified holidays.',
    parameters: ['start_date', 'end_date', '[holidays]'],
  },
  'NETWORKDAYS.INTL': {
    description:
      'Counts working days between dates with a configurable weekend.',
    parameters: ['start_date', 'end_date', '[weekend]', '[holidays]'],
  },
  NOMINAL: {
    description: 'Calculates a nominal annual rate from an effective rate.',
    parameters: ['effect_rate', 'npery'],
  },
  'NORM.DIST': {
    description: 'Calculates a normal distribution probability or density.',
    parameters: ['x', 'mean', 'standard_dev', 'cumulative'],
  },
  'NORM.INV': {
    description:
      'Finds a normal distribution value for a cumulative probability.',
    parameters: ['probability', 'mean', 'standard_dev'],
  },
  'NORM.S.DIST': {
    description: 'Calculates a standard normal probability or density.',
    parameters: ['z', 'cumulative'],
  },
  'NORM.S.INV': {
    description: 'Finds a standard normal value for a cumulative probability.',
    parameters: ['probability'],
  },
  NORMDIST: {
    description: 'Calculates a normal distribution probability or density.',
    parameters: ['x', 'mean', 'standard_dev', 'cumulative'],
  },
  NORMINV: {
    description:
      'Finds a normal distribution value for a cumulative probability.',
    parameters: ['probability', 'mean', 'standard_dev'],
  },
  NORMSDIST: {
    description: 'Calculates a cumulative standard normal probability.',
    parameters: ['z'],
  },
  NORMSINV: {
    description: 'Finds a standard normal value for a cumulative probability.',
    parameters: ['probability'],
  },
  NOT: { description: 'Reverses a logical value.', parameters: ['logical'] },
  NPER: {
    description: 'Calculates the number of periods for an investment or loan.',
    parameters: ['rate', 'pmt', 'pv', '[fv]', '[type]'],
  },
  NPV: {
    description: 'Calculates net present value for periodic cash flows.',
    parameters: ['rate', 'value1', '[value2]', '...'],
  },
  NTHVALUE: {
    description:
      'Reads a value from a given row position within the window frame.',
    parameters: ['value_function', 'n'],
  },
  NTILE: {
    description:
      'Places the current row into one of the specified equal-sized buckets.',
    parameters: ['n'],
  },
  OBJECT: {
    description:
      'Builds an object from property names paired with expressions.',
    parameters: [
      'property1',
      'expression1',
      '[property2]',
      '[expression2]',
      '...',
    ],
    repeatFrom: 2,
  },
  OCT2BIN: {
    description: 'Converts an octal number to binary.',
    parameters: ['number', '[places]'],
  },
  OCT2DEC: {
    description: 'Converts an octal number to decimal.',
    parameters: ['number'],
  },
  OCT2HEX: {
    description: 'Converts an octal number to hexadecimal.',
    parameters: ['number', '[places]'],
  },
  ODD: {
    description: 'Rounds a number away from zero to an odd integer.',
    parameters: ['number'],
  },
  OFFSET: {
    description: 'Returns a reference offset from another reference.',
    parameters: ['reference', 'rows', 'cols', '[height]', '[width]'],
  },
  OR: {
    description: 'Tests whether any supplied condition is true.',
    parameters: ['logical1', '[logical2]', '...'],
  },
  IF: {
    description: 'Chooses a result according to a logical test.',
    parameters: ['logical_test', 'value_if_true', '[value_if_false]'],
  },
  IFERROR: {
    description: 'Replaces an error result with an alternative.',
    parameters: ['value', 'value_if_error'],
  },
  INDEX: {
    description: 'Selects a value or reference at a position in a range.',
    parameters: ['array', 'row_num', '[column_num]'],
  },
  LEFT: {
    description: 'Takes characters from the beginning of text.',
    parameters: ['text', '[num_chars]'],
  },
  MATCH: {
    description: 'Finds the position of a value in a range.',
    parameters: ['lookup_value', 'lookup_array', '[match_type]'],
  },
  MAX: {
    description: 'Finds the largest numeric value.',
    parameters: ['number1', '[number2]', '...'],
  },
  MIN: {
    description: 'Finds the smallest numeric value.',
    parameters: ['number1', '[number2]', '...'],
  },
  NOW: { description: 'Provides the current date and time.', parameters: [] },
  PI: { description: 'Provides the mathematical constant pi.', parameters: [] },
  RAND: {
    description: 'Generates a random number from zero up to one.',
    parameters: [],
  },
  RIGHT: {
    description: 'Takes characters from the end of text.',
    parameters: ['text', '[num_chars]'],
  },
  SCATTERSPARKLINE: {
    description: 'Plots pairs of values as a compact scatter chart.',
    parameters: [
      'points1',
      '[points2]',
      '[minX]',
      '[maxX]',
      '[minY]',
      '[maxY]',
      '[hLine]',
      '[vLine]',
      '[xMinZone]',
      '[xMaxZone]',
      '[yMinZone]',
      '[yMaxZone]',
      '[tags]',
      '[drawSymbol]',
      '[drawLines]',
      '[color1]',
      '[color2]',
      '[dash]',
    ],
  },
  SPREADSPARKLINE: {
    description: 'Displays the distribution of values in a compact chart.',
    parameters: [
      'points',
      '[showAverage]',
      '[scaleStart]',
      '[scaleEnd]',
      '[style]',
      '[colorScheme]',
      '[vertical]',
    ],
  },
  SUBSTITUTE: {
    description: 'Replaces matching text with new text.',
    parameters: ['text', 'old_text', 'new_text', '[instance_num]'],
  },
  SUBTOTAL: {
    description: 'Calculates a subtotal for a range.',
    parameters: ['function_num', 'ref1', '[ref2]', '...'],
  },
  SUM: {
    description: 'Adds numbers together.',
    parameters: ['number1', '[number2]', '...'],
  },
  SUMIF: {
    description: 'Adds values that meet a condition.',
    parameters: ['range', 'criteria', '[sum_range]'],
  },
  SUMIFS: {
    description: 'Adds values that meet multiple conditions.',
    parameters: [
      'sum_range',
      'criteria_range1',
      'criteria1',
      '[criteria_range2]',
      '[criteria2]',
      '...',
    ],
    repeatFrom: 3,
  },
  TODAY: { description: 'Provides the current date.', parameters: [] },
  VLOOKUP: {
    description: 'Looks down the first column of a table for a matching value.',
    parameters: [
      'lookup_value',
      'table_array',
      'col_index_num',
      '[range_lookup]',
    ],
  },

  PDURATION: {
    description:
      'Finds the number of periods needed for an investment to reach a target value.',
    parameters: ['rate', 'pv', 'fv'],
  },
  PEARSON: {
    description:
      'Calculates the Pearson correlation coefficient for two data sets.',
    parameters: ['array1', 'array2'],
  },
  PERCENTILE: {
    description: 'Finds an inclusive percentile of a data set.',
    parameters: ['array', 'k'],
  },
  'PERCENTILE.INC': {
    description: 'Finds an inclusive percentile of a data set.',
    parameters: ['array', 'k'],
  },
  'PERCENTILE.EXC': {
    description: 'Finds an exclusive percentile of a data set.',
    parameters: ['array', 'k'],
  },
  PERCENTRANK: {
    description: 'Finds the inclusive percentile rank of a value.',
    parameters: ['array', 'x', '[significance]'],
  },
  'PERCENTRANK.INC': {
    description: 'Finds the inclusive percentile rank of a value.',
    parameters: ['array', 'x', '[significance]'],
  },
  'PERCENTRANK.EXC': {
    description: 'Finds the exclusive percentile rank of a value.',
    parameters: ['array', 'x', '[significance]'],
  },
  PERMUT: {
    description: 'Counts ordered arrangements without repetition.',
    parameters: ['number', 'number_chosen'],
  },
  PERMUTATIONA: {
    description: 'Counts ordered arrangements with repetition.',
    parameters: ['number', 'number_chosen'],
  },
  PHI: {
    description: 'Calculates the standard normal density at a value.',
    parameters: ['x'],
  },
  GROUPBY: {
    description:
      'Groups rows by fields and aggregates the values in each group.',
    parameters: [
      'row_fields',
      'values',
      'reduce_functions',
      '[field_headers]',
      '[flags]',
    ],
  },
  PIVOTBY: {
    description: 'Pivots rows and columns of grouped, aggregated values.',
    parameters: [
      'row_fields',
      'column_fields',
      'values',
      'reduce_functions',
      '[field_headers]',
      '[total_rows]',
      '[total_columns]',
      '[flags]',
    ],
  },
  PIESPARKLINE: {
    description: 'Displays parts of a whole as a compact pie chart.',
    parameters: ['percentage', '[color1]', '[color2]', '...'],
    repeatFrom: 1,
  },
  PMT: {
    description: 'Calculates the periodic payment for a loan or investment.',
    parameters: ['rate', 'nper', 'pv', '[fv]', '[type]'],
  },
  POISSON: {
    description: 'Calculates a Poisson probability or cumulative probability.',
    parameters: ['x', 'mean', 'cumulative'],
  },
  'POISSON.DIST': {
    description: 'Calculates a Poisson probability or cumulative probability.',
    parameters: ['x', 'mean', 'cumulative'],
  },
  POWER: {
    description: 'Raises a number to a power.',
    parameters: ['number', 'power'],
  },
  PPMT: {
    description: 'Calculates the principal portion of a periodic payment.',
    parameters: ['rate', 'per', 'nper', 'pv', '[fv]', '[type]'],
  },
  PRICE: {
    description: 'Calculates the price of a security paying periodic interest.',
    parameters: [
      'settlement',
      'maturity',
      'rate',
      'yld',
      'redemption',
      'frequency',
      '[basis]',
    ],
  },
  PRICEDISC: {
    description: 'Calculates the price of a discounted security.',
    parameters: ['settlement', 'maturity', 'discount', 'redemption', '[basis]'],
  },
  PRICEMAT: {
    description:
      'Calculates the price of a security paying interest at maturity.',
    parameters: ['settlement', 'maturity', 'issue', 'rate', 'yld', '[basis]'],
  },
  PROB: {
    description: 'Calculates the probability that values fall within limits.',
    parameters: ['x_range', 'prob_range', '[lower_limit]', '[upper_limit]'],
  },
  PRODUCT: {
    description: 'Multiplies numeric arguments together.',
    parameters: ['number1', '[number2]', '...'],
  },
  PROPER: {
    description: 'Capitalizes the first letter of each word in text.',
    parameters: ['text'],
  },
  PV: {
    description: 'Calculates the present value of an investment.',
    parameters: ['rate', 'nper', 'pmt', '[fv]', '[type]'],
  },
  QUERY: {
    description: 'Fetches rows from a Data Manager table into the worksheet.',
    parameters: ['tableAndRows', '[columns]', '[returnObject]'],
  },
  QUARTILE: {
    description: 'Finds an inclusive quartile of a data set.',
    parameters: ['array', 'quart'],
  },
  'QUARTILE.INC': {
    description: 'Finds an inclusive quartile of a data set.',
    parameters: ['array', 'quart'],
  },
  'QUARTILE.EXC': {
    description: 'Finds an exclusive quartile of a data set.',
    parameters: ['array', 'quart'],
  },
  QUOTIENT: {
    description: 'Finds the integer part of a division.',
    parameters: ['numerator', 'denominator'],
  },
  RADIANS: {
    description: 'Converts degrees to radians.',
    parameters: ['angle'],
  },
  RANDARRAY: {
    description: 'Generates an array of random numbers.',
    parameters: ['[rows]', '[columns]', '[min]', '[max]', '[whole_number]'],
  },
  RANDBETWEEN: {
    description: 'Generates a random integer within bounds.',
    parameters: ['bottom', 'top'],
  },
  RANK: {
    description: 'Finds the rank of a number in a list.',
    parameters: ['number', 'ref', '[order]'],
  },
  'RANK.EQ': {
    description: 'Finds the rank of a number in a list.',
    parameters: ['number', 'ref', '[order]'],
  },
  'RANK.AVG': {
    description: 'Finds the average rank of tied values in a list.',
    parameters: ['number', 'ref', '[order]'],
  },
  RATE: {
    description: 'Calculates the interest rate per period.',
    parameters: ['nper', 'pmt', 'pv', '[fv]', '[type]', '[guess]'],
  },
  RECEIVED: {
    description:
      'Calculates the amount received at maturity for an invested security.',
    parameters: ['settlement', 'maturity', 'investment', 'discount', '[basis]'],
  },
  REDUCE: {
    description: 'Reduces an array to one value using a lambda.',
    parameters: ['[initial_value]', 'array', 'lambda'],
  },
  REGEXEXTRACT: {
    description: 'Extracts text matching a regular expression.',
    parameters: ['text', 'pattern', '[return_mode]', '[case_sensitivity]'],
  },
  REGEXREPLACE: {
    description: 'Replaces text matching a regular expression.',
    parameters: [
      'text',
      'pattern',
      'replacement',
      '[occurrence]',
      '[case_sensitivity]',
    ],
  },
  REGEXTEST: {
    description: 'Tests text against a regular expression.',
    parameters: ['text', 'pattern', '[case_sensitivity]'],
  },
  // TASK 126: catalog entries for the aliases TASK 124 registered (autocomplete parity).
  REGEXMATCH: {
    description: 'Tests text against a regular expression.',
    parameters: ['text', 'pattern', '[case_sensitivity]'],
  },
  'GC.REGEXEXTRACT': {
    description: 'Extracts text matching a regular expression.',
    parameters: ['text', 'pattern', '[return_mode]'],
  },
  'GC.REGEXMATCH': {
    description: 'Tests text against a regular expression.',
    parameters: ['text', 'pattern', '[case_sensitivity]'],
  },
  'GC.REGEXREPLACE': {
    description: 'Replaces text matching a regular expression.',
    parameters: ['text', 'pattern', 'replacement', '[occurrence]'],
  },
  'SJS.REGEXEXTRACT': {
    description: 'Extracts text matching a regular expression.',
    parameters: ['text', 'pattern', '[return_mode]'],
  },
  'SJS.REGEXMATCH': {
    description: 'Tests text against a regular expression.',
    parameters: ['text', 'pattern', '[case_sensitivity]'],
  },
  'SJS.REGEXREPLACE': {
    description: 'Replaces text matching a regular expression.',
    parameters: ['text', 'pattern', 'replacement', '[occurrence]'],
  },
  'R.PAGESCOUNT': {
    description: "Counts the pages a report field's values span.",
    parameters: ['[field]'],
  },
  SERIES: {
    description:
      'Returns a value from a chart series for use in a dynamic array.',
    parameters: [
      'series_index',
      'chart_group',
      'name_or_empty',
      '[category]',
      '[value_index]',
    ],
  },
  SERIESDATALABELSRANGE: {
    description: 'Returns the data-label range of a chart series.',
    parameters: ['series_index'],
  },
  'SJS.DISTINCTCOUNT': {
    description: 'Counts the distinct values in a table expression.',
    parameters: ['expression1', '[expression2]', '[expression3]'],
  },
  TRIGGERFIELDVALUE: {
    description: "Returns the trigger row's value for a table field.",
    parameters: ['field', '[context]'],
  },
  WINDOWOVERDECONSTRUCT: {
    description: 'Applies a window expression to decomposed values.',
    parameters: ['expression', '[partition_by]', '[order_by]', '[frame]'],
  },
  REFRESH: {
    description:
      'Re-evaluates a referenced formula according to a chosen refresh mode.',
    parameters: ['formula', 'evaluateMode', '[interval]'],
  },
  REPLACE: {
    description: 'Replaces characters at a position in text.',
    parameters: ['old_text', 'start_num', 'num_chars', 'new_text'],
  },
  REPLACEB: {
    description: 'Replaces bytes at a position in text.',
    parameters: ['old_text', 'start_num', 'num_bytes', 'new_text'],
  },
  REPT: {
    description: 'Repeats text a specified number of times.',
    parameters: ['text', 'number_times'],
  },
  RIGHTB: {
    description: 'Takes bytes from the end of text.',
    parameters: ['text', '[num_bytes]'],
  },
  ROMAN: {
    description: 'Writes an integer as a Roman numeral.',
    parameters: ['number', '[form]'],
  },
  ROUND: {
    description: 'Rounds a number to a specified number of digits.',
    parameters: ['number', 'num_digits'],
  },
  ROUNDDOWN: {
    description: 'Rounds a number toward zero to a specified number of digits.',
    parameters: ['number', 'num_digits'],
  },
  ROUNDUP: {
    description:
      'Rounds a number away from zero to a specified number of digits.',
    parameters: ['number', 'num_digits'],
  },
  ROW: {
    description: 'Finds the row number of a reference.',
    parameters: ['[reference]'],
  },
  ROWS: {
    description: 'Counts rows in an array or reference.',
    parameters: ['array'],
  },
  RRI: {
    description:
      'Calculates the equivalent interest rate for investment growth.',
    parameters: ['nper', 'pv', 'fv'],
  },
  RSQ: {
    description:
      'Calculates the square of the Pearson correlation coefficient.',
    parameters: ["known_y's", "known_x's"],
  },
  SCAN: {
    description: 'Applies a lambda cumulatively across an array.',
    parameters: ['[initial_value]', 'array', 'lambda'],
  },
  SEARCH: {
    description: 'Finds text within other text without case sensitivity.',
    parameters: ['find_text', 'within_text', '[start_num]'],
  },
  SEARCHB: {
    description: 'Finds text within other text and reports its byte position.',
    parameters: ['find_text', 'within_text', '[start_num]'],
  },
  SEC: {
    description: 'Calculates the secant of an angle in radians.',
    parameters: ['number'],
  },
  SECH: {
    description: 'Calculates the hyperbolic secant of a number.',
    parameters: ['number'],
  },
  SECOND: {
    description: 'Extracts the seconds from a time.',
    parameters: ['serial_number'],
  },
  SEQUENCE: {
    description: 'Creates an array of sequential numbers.',
    parameters: ['rows', '[columns]', '[start]', '[step]'],
  },
  SERIESSUM: {
    description: 'Calculates a power series from coefficients.',
    parameters: ['x', 'n', 'm', 'coefficients'],
  },
  SHEET: {
    description: 'Finds the index of a sheet.',
    parameters: ['[value]'],
  },
  SHEETS: {
    description: 'Counts sheets in a reference.',
    parameters: ['[reference]'],
  },
  SIGN: {
    description: 'Finds whether a number is positive, negative or zero.',
    parameters: ['number'],
  },
  SIN: {
    description: 'Calculates the sine of an angle in radians.',
    parameters: ['number'],
  },
  SINH: {
    description: 'Calculates the hyperbolic sine of a number.',
    parameters: ['number'],
  },
  SKEW: {
    description: 'Calculates sample skewness for a data set.',
    parameters: ['number1', '[number2]', '...'],
  },
  'SKEW.P': {
    description: 'Calculates population skewness for a data set.',
    parameters: ['number1', '[number2]', '...'],
  },
  SLN: {
    description: 'Calculates straight-line depreciation for one period.',
    parameters: ['cost', 'salvage', 'life'],
  },
  SLOPE: {
    description: 'Calculates the slope of a linear regression line.',
    parameters: ["known_y's", "known_x's"],
  },
  SMALL: {
    description: 'Finds a value by its ascending rank in a data set.',
    parameters: ['array', 'k'],
  },
  SORT: {
    description: 'Sorts the rows or columns of an array.',
    parameters: ['array', '[sort_index]', '[sort_order]', '[by_col]'],
  },
  SORTBY: {
    description: 'Sorts an array using values from other arrays.',
    parameters: [
      'array',
      'by_array1',
      '[sort_order1]',
      '[by_array2]',
      '[sort_order2]',
      '...',
    ],
    repeatFrom: 3,
  },
  SQRT: {
    description: 'Calculates the positive square root of a number.',
    parameters: ['number'],
  },
  SQRTPI: {
    description: 'Calculates the square root of a number multiplied by pi.',
    parameters: ['number'],
  },
  STANDARDIZE: {
    description: 'Normalizes a value using a mean and standard deviation.',
    parameters: ['x', 'mean', 'standard_dev'],
  },
  STDEV: {
    description: 'Calculates sample standard deviation.',
    parameters: ['number1', '[number2]', '...'],
  },
  'STDEV.S': {
    description: 'Calculates sample standard deviation.',
    parameters: ['number1', '[number2]', '...'],
  },
  'STDEV.P': {
    description: 'Calculates population standard deviation.',
    parameters: ['number1', '[number2]', '...'],
  },
  STDEVP: {
    description: 'Calculates population standard deviation.',
    parameters: ['number1', '[number2]', '...'],
  },
  STDEVA: {
    description:
      'Calculates sample standard deviation including logical values and text.',
    parameters: ['value1', '[value2]', '...'],
  },
  STDEVPA: {
    description:
      'Calculates population standard deviation including logical values and text.',
    parameters: ['value1', '[value2]', '...'],
  },
  STEYX: {
    description:
      'Calculates the standard error of predicted y values in a regression.',
    parameters: ["known_y's", "known_x's"],
  },
  SUMPRODUCT: {
    description: 'Adds the products of corresponding array entries.',
    parameters: ['array1', '[array2]', '...'],
  },
  SUMSQ: {
    description: 'Adds the squares of numeric arguments.',
    parameters: ['number1', '[number2]', '...'],
  },
  SUMX2MY2: {
    description: 'Adds differences of squares of corresponding array entries.',
    parameters: ['array_x', 'array_y'],
  },
  SUMX2PY2: {
    description: 'Adds sums of squares of corresponding array entries.',
    parameters: ['array_x', 'array_y'],
  },
  SUMXMY2: {
    description: 'Adds squared differences of corresponding array entries.',
    parameters: ['array_x', 'array_y'],
  },
  SWITCH: {
    description:
      'Matches an expression against values and returns the corresponding result.',
    parameters: [
      'expression',
      'value1',
      'result1',
      '[default_or_value2]',
      '[result2]',
      '...',
    ],
    repeatFrom: 3,
  },
  SYD: {
    description: 'Calculates sum-of-years-digits depreciation for a period.',
    parameters: ['cost', 'salvage', 'life', 'per'],
  },
  T: {
    description: 'Returns text when the supplied value is text.',
    parameters: ['value'],
  },
  'T.DIST': {
    description: "Calculates a Student's t probability or density.",
    parameters: ['x', 'deg_freedom', 'cumulative'],
  },
  'T.DIST.2T': {
    description: "Calculates a two-tailed Student's t probability.",
    parameters: ['x', 'deg_freedom'],
  },
  'T.DIST.RT': {
    description: "Calculates a right-tailed Student's t probability.",
    parameters: ['x', 'deg_freedom'],
  },
  'T.INV': {
    description: "Finds a Student's t value for a cumulative probability.",
    parameters: ['probability', 'deg_freedom'],
  },
  'T.INV.2T': {
    description: "Finds a Student's t value for a two-tailed probability.",
    parameters: ['probability', 'deg_freedom'],
  },
  'T.TEST': {
    description: "Calculates a probability for a Student's t test.",
    parameters: ['array1', 'array2', 'tails', 'type'],
  },
  TTEST: {
    description: "Calculates a probability for a Student's t test.",
    parameters: ['array1', 'array2', 'tails', 'type'],
  },
  TAKE: {
    description: 'Selects rows or columns from the edges of an array.',
    parameters: ['array', 'rows', '[columns]'],
  },
  TAN: {
    description: 'Calculates the tangent of an angle in radians.',
    parameters: ['number'],
  },
  TANH: {
    description: 'Calculates the hyperbolic tangent of a number.',
    parameters: ['number'],
  },
  TBILLEQ: {
    description: 'Calculates the bond-equivalent yield of a Treasury bill.',
    parameters: ['settlement', 'maturity', 'discount'],
  },
  TBILLPRICE: {
    description: 'Calculates the price of a Treasury bill.',
    parameters: ['settlement', 'maturity', 'discount'],
  },
  TBILLYIELD: {
    description: 'Calculates the yield of a Treasury bill.',
    parameters: ['settlement', 'maturity', 'pr'],
  },
  TDIST: {
    description: "Calculates a Student's t probability for one or two tails.",
    parameters: ['x', 'deg_freedom', 'tails'],
  },
  TEXT: {
    description: 'Formats a value as text using a format code.',
    parameters: ['value', 'format_text'],
  },
  TEXTAFTER: {
    description: 'Returns text after a delimiter.',
    parameters: [
      'text',
      'delimiter',
      '[instance_num]',
      '[match_mode]',
      '[match_end]',
      '[if_not_found]',
    ],
  },
  TEXTBEFORE: {
    description: 'Returns text before a delimiter.',
    parameters: [
      'text',
      'delimiter',
      '[instance_num]',
      '[match_mode]',
      '[match_end]',
      '[if_not_found]',
    ],
  },
  TEXTJOIN: {
    description: 'Joins text values with a delimiter.',
    parameters: ['delimiter', 'ignore_empty', 'text1', '[text2]', '...'],
  },
  TEXTSPLIT: {
    description: 'Splits text into rows and columns using delimiters.',
    parameters: [
      'text',
      'col_delimiter',
      '[row_delimiter]',
      '[ignore_empty]',
      '[match_mode]',
      '[pad_with]',
    ],
  },
  TIME: {
    description: 'Constructs a time from hours, minutes and seconds.',
    parameters: ['hour', 'minute', 'second'],
  },
  TIMEVALUE: {
    description: 'Converts time text to a time serial number.',
    parameters: ['time_text'],
  },
  TINV: {
    description: "Finds a Student's t value for a two-tailed probability.",
    parameters: ['probability', 'deg_freedom'],
  },
  TOCOL: {
    description: 'Reshapes an array into a single column.',
    parameters: ['array', '[ignore]', '[scan_by_column]'],
  },
  TOROW: {
    description: 'Reshapes an array into a single row.',
    parameters: ['array', '[ignore]', '[scan_by_column]'],
  },
  TRANSPOSE: {
    description: 'Swaps rows and columns of an array.',
    parameters: ['array'],
  },
  TREND: {
    description: 'Predicts values along a linear trend.',
    parameters: ["known_y's", "[known_x's]", "[new_x's]", '[const]'],
  },
  TRIM: {
    description: 'Removes extra spaces from text.',
    parameters: ['text'],
  },
  TRIMMEAN: {
    description: 'Finds the mean after excluding a fraction of extreme values.',
    parameters: ['array', 'percent'],
  },
  TRIMRANGE: {
    description: 'Removes empty outer rows and columns from a range.',
    parameters: ['range', '[trim_rows]', '[trim_cols]'],
  },
  TRUE: { description: 'Provides the logical value true.', parameters: [] },
  TRUNC: {
    description: 'Removes fractional digits from a number.',
    parameters: ['number', '[num_digits]'],
  },
  TYPE: {
    description: 'Identifies the type of a value.',
    parameters: ['value'],
  },
  UNICHAR: {
    description: 'Finds the Unicode character represented by a code.',
    parameters: ['number'],
  },
  UNICODE: {
    description: 'Finds the Unicode code of the first character in text.',
    parameters: ['text'],
  },
  UNIQUE: {
    description: 'Extracts distinct rows or columns from an array.',
    parameters: ['array', '[by_col]', '[exactly_once]'],
  },
  UPPER: { description: 'Converts text to uppercase.', parameters: ['text'] },
  VALUE: {
    description: 'Converts numeric text to a number.',
    parameters: ['text'],
  },
  VALUETOTEXT: {
    description: 'Formats a value as text.',
    parameters: ['value', '[format]'],
  },
  VAR: {
    description: 'Calculates sample variance.',
    parameters: ['number1', '[number2]', '...'],
  },
  'VAR.S': {
    description: 'Calculates sample variance.',
    parameters: ['number1', '[number2]', '...'],
  },
  'VAR.P': {
    description: 'Calculates population variance.',
    parameters: ['number1', '[number2]', '...'],
  },
  VARP: {
    description: 'Calculates population variance.',
    parameters: ['number1', '[number2]', '...'],
  },
  VARA: {
    description:
      'Calculates sample variance including logical values and text.',
    parameters: ['value1', '[value2]', '...'],
  },
  VARPA: {
    description:
      'Calculates population variance including logical values and text.',
    parameters: ['value1', '[value2]', '...'],
  },
  VDB: {
    description: 'Calculates depreciation using a variable declining balance.',
    parameters: [
      'cost',
      'salvage',
      'life',
      'start_period',
      'end_period',
      '[factor]',
      '[no_switch]',
    ],
  },
  VSTACK: {
    description: 'Stacks arrays vertically.',
    parameters: ['array1', '[array2]', '...'],
  },
  WEBSERVICE: {
    description: 'Retrieves data from a web service URL.',
    parameters: ['url'],
  },
  WEEKDAY: {
    description: 'Finds the day of the week for a date.',
    parameters: ['serial_number', '[return_type]'],
  },
  WEEKNUM: {
    description: 'Finds the week number for a date.',
    parameters: ['serial_number', '[return_type]'],
  },
  WEIBULL: {
    description: 'Calculates a Weibull probability or density.',
    parameters: ['x', 'alpha', 'beta', 'cumulative'],
  },
  'WEIBULL.DIST': {
    description: 'Calculates a Weibull probability or density.',
    parameters: ['x', 'alpha', 'beta', 'cumulative'],
  },
  WORKDAY: {
    description: 'Finds a working date offset from a start date.',
    parameters: ['start_date', 'days', '[holidays]'],
  },
  'WORKDAY.INTL': {
    description: 'Finds a working date with a configurable weekend.',
    parameters: ['start_date', 'days', '[weekend]', '[holidays]'],
  },
  WRAPCOLS: {
    description: 'Wraps a vector into columns of a specified height.',
    parameters: ['vector', 'wrap_count', '[pad_with]'],
  },
  WRAPROWS: {
    description: 'Wraps a vector into rows of a specified width.',
    parameters: ['vector', 'wrap_count', '[pad_with]'],
  },
  XIRR: {
    description: 'Calculates the internal rate of return for dated cash flows.',
    parameters: ['values', 'dates', '[guess]'],
  },
  XLOOKUP: {
    description: 'Looks up a value and returns a corresponding result.',
    parameters: [
      'lookup_value',
      'lookup_array',
      'return_array',
      '[if_not_found]',
      '[match_mode]',
      '[search_mode]',
    ],
  },
  XMATCH: {
    description: 'Finds the position of a value in an array.',
    parameters: [
      'lookup_value',
      'lookup_array',
      '[match_mode]',
      '[search_mode]',
    ],
  },
  XNPV: {
    description: 'Calculates net present value for dated cash flows.',
    parameters: ['rate', 'values', 'dates'],
  },
  XOR: {
    description: 'Calculates the exclusive OR of logical arguments.',
    parameters: ['logical1', '[logical2]', '...'],
  },
  YEAR: {
    description: 'Extracts the year from a date.',
    parameters: ['serial_number'],
  },
  YEARFRAC: {
    description: 'Calculates the fraction of a year between two dates.',
    parameters: ['start_date', 'end_date', '[basis]'],
  },
  YIELD: {
    description: 'Calculates the yield of a security paying periodic interest.',
    parameters: [
      'settlement',
      'maturity',
      'rate',
      'pr',
      'redemption',
      'frequency',
      '[basis]',
    ],
  },
  YIELDDISC: {
    description: 'Calculates the annual yield of a discounted security.',
    parameters: ['settlement', 'maturity', 'pr', 'redemption', '[basis]'],
  },
  YIELDMAT: {
    description:
      'Calculates the annual yield of a security paying interest at maturity.',
    parameters: ['settlement', 'maturity', 'issue', 'rate', 'pr', '[basis]'],
  },
  'Z.TEST': {
    description: 'Calculates a one-tailed probability for a z test.',
    parameters: ['array', 'x', '[sigma]'],
  },
  ZTEST: {
    description: 'Calculates a one-tailed probability for a z test.',
    parameters: ['array', 'x', '[sigma]'],
  },

  FIRSTVALUE: {
    description: 'Gets the first value in a window frame.',
    parameters: ['value_function'],
  },
  FRAMEGROUPS: {
    description: 'Defines a window frame by groups of tied rows.',
    parameters: [
      'beginning_expression',
      '[ending_expression]',
      '[exclude_mode]',
    ],
  },
  FRAMERANGE: {
    description: 'Defines a window frame by ordered values.',
    parameters: [
      'beginning_expression',
      '[ending_expression]',
      '[exclude_mode]',
    ],
  },
  FRAMEROWS: {
    description: 'Defines a window frame by row positions.',
    parameters: [
      'beginning_expression',
      '[ending_expression]',
      '[exclude_mode]',
    ],
  },
  GAUGEKPISPARKLINE: {
    description: 'Displays a value and target in a compact gauge.',
    parameters: [
      'targetValue',
      'currentValue',
      'minValue',
      'maxValue',
      '[showLabel]',
      '[targetValueLabel]',
      '[currentValueLabel]',
      '[minValueLabel]',
      '[maxValueLabel]',
      '[fontArray]',
      '[minAngle]',
      '[maxAngle]',
      '[radiusRatio]',
      '[gaugeType]',
      '[colorRange]',
    ],
  },
  HISTOGRAMSPARKLINE: {
    description: 'Displays the distribution of values as a compact histogram.',
    parameters: [
      'dataRange',
      '[continuous]',
      '[paintLabel]',
      '[scale]',
      '[barWidth]',
      '[barColor]',
      '[labelFontStyle]',
      '[labelColor]',
      '[edgeColor]',
    ],
  },
  IMAGE: {
    description: 'Displays an image in a cell.',
    parameters: [
      'source',
      '[alt_text]',
      '[sizing]',
      '[height]',
      '[width]',
      '[clipY]',
      '[clipX]',
      '[clipHeight]',
      '[clipWidth]',
      '[vAlign]',
      '[hAlign]',
    ],
  },
  LAMBDA: {
    description: 'Defines a reusable calculation with named parameters.',
    parameters: ['[parameter1]', '[parameter2]', '...', 'calculation'],
  },
  LET: {
    description: 'Assigns names to values for use in a calculation.',
    parameters: [
      'name1',
      'name_value1',
      '[name2]',
      '[name_value2]',
      '...',
      'calculation',
    ],
  },
  LINEST: {
    description: 'Calculates statistics for a linear regression.',
    parameters: ["known_y's", "[known_x's]", '[const]', '[stats]'],
  },
  LOGEST: {
    description: 'Calculates statistics for an exponential regression.',
    parameters: ["known_y's", "[known_x's]", '[const]', '[stats]'],
  },
  LOLLIPOPVARISPARKLINE: {
    description:
      'Displays a planned and actual value as a compact variance chart.',
    parameters: [
      'plannedValue',
      'actualValue',
      'index',
      '[absolute]',
      '[reference]',
      '[mini]',
      '[maxi]',
      '[tickUnit]',
      '[legend]',
      '[colorPositive]',
      '[colorNegative]',
      '[lollipopHeaderColor]',
      '[vertical]',
    ],
  },
  MONTHSPARKLINE: {
    description: 'Displays daily values in a compact monthly calendar.',
    parameters: [
      'year',
      'month',
      'dataRange',
      'emptyColor',
      '[startColor]',
      '[middleColor]',
      '[endColor]',
    ],
  },
  ODDFPRICE: {
    description:
      'Calculates the price of a security with an odd first coupon period.',
    parameters: [
      'settlement',
      'maturity',
      'issue',
      'first_coupon',
      'rate',
      'yld',
      'redemption',
      'frequency',
      '[basis]',
    ],
  },
  ODDFYIELD: {
    description:
      'Calculates the yield of a security with an odd first coupon period.',
    parameters: [
      'settlement',
      'maturity',
      'issue',
      'first_coupon',
      'rate',
      'pr',
      'redemption',
      'frequency',
      '[basis]',
    ],
  },
  ODDLPRICE: {
    description:
      'Calculates the price of a security with an odd last coupon period.',
    parameters: [
      'settlement',
      'maturity',
      'last_interest',
      'rate',
      'yld',
      'redemption',
      'frequency',
      '[basis]',
    ],
  },
  ODDLYIELD: {
    description:
      'Calculates the yield of a security with an odd last coupon period.',
    parameters: [
      'settlement',
      'maturity',
      'last_interest',
      'rate',
      'pr',
      'redemption',
      'frequency',
      '[basis]',
    ],
  },
  ORDERASC: {
    description: 'Specifies ascending order for a window expression.',
    parameters: ['field_function'],
  },
  ORDERBY: {
    description: 'Sets the order of rows within a window partition.',
    parameters: ['field_function1', '[field_function2]', '...'],
  },
  ORDERDESC: {
    description: 'Specifies descending order for a window expression.',
    parameters: ['field_function'],
  },
  PARETOSPARKLINE: {
    description: 'Displays a value within a compact Pareto chart.',
    parameters: [
      'points',
      'pointIndex',
      '[colorRange]',
      '[target]',
      '[target2]',
      '[highlightPosition]',
      '[label]',
      '[vertical]',
      '[targetColor]',
      '[target2Color]',
      '[labelColor]',
      '[barSize]',
    ],
  },
  PARTITIONBY: {
    description: 'Divides rows into partitions for a window calculation.',
    parameters: ['field_function1', '[field_function2]', '...'],
  },
  PERCENTOF: {
    description: "Calculates a subset's percentage of a complete data set.",
    parameters: ['data_subset', 'data_all'],
  },
  'R.A': {
    description:
      'Marks an absolute spill offset for use as an R.V context argument.',
    parameters: ['cell', 'offset'],
  },
  'R.CUMULATIVE': {
    description: "Finds a report cell's cumulative value within a context.",
    parameters: ['ValueCell', '[ContextCell1]', '[ContextCell2]'],
  },
  'R.CURRENTPAGE': {
    description: 'Provides the current page number of the report.',
    parameters: ['[use_grouped_context]'],
  },
  'R.INDEX': {
    description: 'Finds the index of a spilled report cell within a context.',
    parameters: ['cell', '[context_cell]'],
  },
  'R.MOM': {
    description: "Calculates a report cell's month-over-month ratio.",
    parameters: ['ValueCell', '[ContextCell1]', '[ContextCell2]'],
  },
  'R.PAGECOUNT': {
    description: 'Provides the total number of pages in the report.',
    parameters: ['[use_grouped_context]'],
  },
  'R.PROPORTION': {
    description: "Calculates a report cell's share within a context.",
    parameters: ['ValueCell', '[ContextCell1]', '[ContextCell2]'],
  },
  'R.R': {
    description:
      'Marks a relative spill offset for use as an R.V context argument.',
    parameters: ['cell', 'offset'],
  },
  'R.RANK': {
    description: 'Finds the rank of a spilled report cell.',
    parameters: ['cell', '[context_cell]', '[order]', '[rank_mode]'],
  },
  'R.V': {
    description: 'Retrieves a spilled report cell value by offset or context.',
    parameters: ['cell', '[offset_or_context_cell]'],
  },
  'R.YOY': {
    description:
      'Compares a report value with the corresponding value one year back.',
    parameters: ['ValueCell', 'ContextCell1', '[ContextCell2]'],
  },
  RANGEBLOCKSPARKLINE: {
    description: 'Displays object data using a range template.',
    parameters: ['template_range', 'data_expression'],
  },
  STACKEDSPARKLINE: {
    description: 'Displays values as a compact stacked bar.',
    parameters: [
      'points',
      '[colorRange]',
      '[labelRange]',
      '[maximum]',
      '[targetRed]',
      '[targetGreen]',
      '[targetBlue]',
      '[targetYellow]',
      '[color]',
      '[highlightPosition]',
      '[vertical]',
      '[textOrientation]',
      '[textSize]',
    ],
  },
  VARISPARKLINE: {
    description: 'Displays a variance as a compact bar.',
    parameters: [
      'variance',
      '[reference]',
      '[mini]',
      '[maxi]',
      '[mark]',
      '[tickunit]',
      '[legend]',
      '[colorPositive]',
      '[colorNegative]',
      '[vertical]',
    ],
  },
  VBARSPARKLINE: {
    description: 'Displays a value as a compact vertical bar.',
    parameters: ['value', '[colorScheme]', '[axisVisible]', '[barWidth]'],
  },
  WINDOW: {
    description: 'Evaluates a function over a window of rows.',
    parameters: [
      'window_function',
      '[partitionby_function]',
      '[orderby_function]',
      '[frame_function]',
    ],
  },
  WINDOWDEF: {
    description:
      'Defines a reusable window that a later WINDOW call can apply.',
    parameters: ['[partition_by]', '[order_by]', '[frame_rows|range|groups]'],
  },
  WINLOSSSPARKLINE: {
    description: 'Displays a sequence of wins and losses as a compact chart.',
    parameters: [
      'data',
      'dataOrientation',
      '[dateAxisData]',
      '[dateAxisOrientation]',
      '[setting]',
    ],
  },
  YEARSPARKLINE: {
    description: 'Displays daily values in a compact yearly calendar.',
    parameters: [
      'year',
      'dataRange',
      'emptyColor',
      '[startColor]',
      '[middleColor]',
      '[endColor]',
    ],
  },

  CALCULATE: {
    description: 'Evaluates a summary formula in an expanded group context.',
    parameters: ['formula_string', 'expand_context'],
  },
  CHILDREN: {
    description:
      'Gets a field from descendants at a specified hierarchy offset.',
    parameters: ['levelOffset', 'fieldName'],
  },
  DATEPART: {
    description: 'Formats a selected part of a date for grouping.',
    parameters: ['date_value', 'format_string', '[week_num_type]'],
  },
  FILTERJSON: {
    description: 'Parses a JSON string into a value, object or array.',
    parameters: ['json_string'],
  },
  LEVEL: { description: 'Finds the current hierarchy level.', parameters: [] },
  LEVELROWNUMBER: {
    description: 'Finds the current row number within its parent.',
    parameters: [],
  },
  ONLYCHILDREN: {
    description: 'Gets a field from child records that are not parents.',
    parameters: ['fieldName'],
  },
  PARENT: {
    description:
      'Gets a field from an ancestor at a specified hierarchy offset.',
    parameters: ['levelOffset', 'fieldName'],
  },
  PROGRESSSPARKLINE: {
    description: 'Displays a progress ratio as a compact chart.',
    parameters: ['value', 'mode', '[barColor]', '[bandColor]', '[showValue]'],
  },
  PROPERTY: {
    description: 'Retrieves a property from an object by path.',
    parameters: ['data_expression', 'property_path'],
  },
  REMOVEFILTERS: {
    description: 'Expands the group context used by CALCULATE.',
    parameters: ['[group_field_string1]', '[group_field_string2]', '...'],
  },
  ROWNUMBER: {
    description: 'Finds the current row number within a window partition.',
    parameters: [],
  },
  'SJS.ENDWITH': {
    description: 'Tests whether text ends with the specified characters.',
    parameters: ['text', 'searchString', '[match_mode]'],
  },
  'SJS.FISCALYEAR': {
    description:
      'Finds the fiscal year containing a date, named for the calendar year in which it begins.',
    parameters: ['date', '[start_month]'],
  },
  'SJS.STARTWITH': {
    description: 'Tests whether text begins with the specified characters.',
    parameters: ['text', 'searchString', '[match_mode]'],
  },
  'SJS.TABLE': {
    description:
      'Runs what-if simulations by substituting input values and collecting the results.',
    parameters: [
      'result_reference',
      'inputs1',
      'input_cell1',
      '[inputs2]',
      '[input_cell2]',
      '...',
    ],
    repeatFrom: 3,
  },
  'SJS.UUID': {
    description:
      'Generates a random unique identifier, optionally without separators.',
    parameters: ['[number]'],
  },
  W_PERCENTRANK: {
    description:
      'Finds the relative rank of the current row in a window partition.',
    parameters: [],
  },
  W_RANK: {
    description:
      'Ranks the current row within a window partition with gaps for ties.',
    parameters: [],
  },
};
