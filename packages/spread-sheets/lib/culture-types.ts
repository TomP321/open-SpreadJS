export interface NumberCulture {
  currencyDecimalSeparator?: string;
  currencyGroupSeparator?: string;
  currencySymbol?: string;
  numberDecimalSeparator?: string;
  numberGroupSeparator?: string;
  listSeparator?: string;
  arrayListSeparator?: string;
  arrayGroupSeparator?: string;
  [key: string]: unknown;
}
export interface DateCulture {
  abbreviatedDayNames?: string[];
  abbreviatedMonthGenitiveNames?: string[];
  abbreviatedMonthNames?: string[];
  amDesignator?: string;
  dayNames?: string[];
  fullDateTimePattern?: string;
  longDatePattern?: string;
  longTimePattern?: string;
  monthDayPattern?: string;
  monthGenitiveNames?: string[];
  monthNames?: string[];
  pmDesignator?: string;
  shortDatePattern?: string;
  shortTimePattern?: string;
  yearMonthPattern?: string;
  defaultDatePattern?: string;
  [key: string]: unknown;
}
