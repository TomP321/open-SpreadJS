import type { PivotTableStyle } from './theme-style.ts';
import type { PivotTableTheme } from './theme-container.ts';

export interface ThemeStyleSlots {
  blankRowStyle(): PivotTableStyle | undefined;
  blankRowStyle(value: PivotTableStyle): this;
  columnSubheading1Style(): PivotTableStyle | undefined;
  columnSubheading1Style(value: PivotTableStyle): this;
  columnSubheading2Style(): PivotTableStyle | undefined;
  columnSubheading2Style(value: PivotTableStyle): this;
  columnSubheading3Style(): PivotTableStyle | undefined;
  columnSubheading3Style(value: PivotTableStyle): this;
  firstColumnStripeStyle(): PivotTableStyle | undefined;
  firstColumnStripeStyle(value: PivotTableStyle): this;
  firstColumnStyle(): PivotTableStyle | undefined;
  firstColumnStyle(value: PivotTableStyle): this;
  firstHeaderCellStyle(): PivotTableStyle | undefined;
  firstHeaderCellStyle(value: PivotTableStyle): this;
  firstRowStripeStyle(): PivotTableStyle | undefined;
  firstRowStripeStyle(value: PivotTableStyle): this;
  grandTotalColumnStyle(): PivotTableStyle | undefined;
  grandTotalColumnStyle(value: PivotTableStyle): this;
  grandTotalRowStyle(): PivotTableStyle | undefined;
  grandTotalRowStyle(value: PivotTableStyle): this;
  headerRowStyle(): PivotTableStyle | undefined;
  headerRowStyle(value: PivotTableStyle): this;
  reportFilterLabelsStyle(): PivotTableStyle | undefined;
  reportFilterLabelsStyle(value: PivotTableStyle): this;
  reportFilterValuesStyle(): PivotTableStyle | undefined;
  reportFilterValuesStyle(value: PivotTableStyle): this;
  rowSubheading1Style(): PivotTableStyle | undefined;
  rowSubheading1Style(value: PivotTableStyle): this;
  rowSubheading2Style(): PivotTableStyle | undefined;
  rowSubheading2Style(value: PivotTableStyle): this;
  rowSubheading3Style(): PivotTableStyle | undefined;
  rowSubheading3Style(value: PivotTableStyle): this;
  secondColumnStripeStyle(): PivotTableStyle | undefined;
  secondColumnStripeStyle(value: PivotTableStyle): this;
  secondRowStripeStyle(): PivotTableStyle | undefined;
  secondRowStripeStyle(value: PivotTableStyle): this;
  subtotalColumn1Style(): PivotTableStyle | undefined;
  subtotalColumn1Style(value: PivotTableStyle): this;
  subtotalColumn2Style(): PivotTableStyle | undefined;
  subtotalColumn2Style(value: PivotTableStyle): this;
  subtotalColumn3Style(): PivotTableStyle | undefined;
  subtotalColumn3Style(value: PivotTableStyle): this;
  subtotalRow1Style(): PivotTableStyle | undefined;
  subtotalRow1Style(value: PivotTableStyle): this;
  subtotalRow2Style(): PivotTableStyle | undefined;
  subtotalRow2Style(value: PivotTableStyle): this;
  subtotalRow3Style(): PivotTableStyle | undefined;
  subtotalRow3Style(value: PivotTableStyle): this;
  wholeTableStyle(): PivotTableStyle | undefined;
  wholeTableStyle(value: PivotTableStyle): this;
}

export const themeStyleSlots = {
  blankRowStyle(value?: PivotTableStyle): unknown {
    return this._slot('blankRowStyle', value);
  },
  columnSubheading1Style(value?: PivotTableStyle): unknown {
    return this._slot('columnSubheading1Style', value);
  },
  columnSubheading2Style(value?: PivotTableStyle): unknown {
    return this._slot('columnSubheading2Style', value);
  },
  columnSubheading3Style(value?: PivotTableStyle): unknown {
    return this._slot('columnSubheading3Style', value);
  },
  firstColumnStripeStyle(value?: PivotTableStyle): unknown {
    return this._slot('firstColumnStripeStyle', value);
  },
  firstColumnStyle(value?: PivotTableStyle): unknown {
    return this._slot('firstColumnStyle', value);
  },
  firstHeaderCellStyle(value?: PivotTableStyle): unknown {
    return this._slot('firstHeaderCellStyle', value);
  },
  firstRowStripeStyle(value?: PivotTableStyle): unknown {
    return this._slot('firstRowStripeStyle', value);
  },
  grandTotalColumnStyle(value?: PivotTableStyle): unknown {
    return this._slot('grandTotalColumnStyle', value);
  },
  grandTotalRowStyle(value?: PivotTableStyle): unknown {
    return this._slot('grandTotalRowStyle', value);
  },
  headerRowStyle(value?: PivotTableStyle): unknown {
    return this._slot('headerRowStyle', value);
  },
  reportFilterLabelsStyle(value?: PivotTableStyle): unknown {
    return this._slot('reportFilterLabelsStyle', value);
  },
  reportFilterValuesStyle(value?: PivotTableStyle): unknown {
    return this._slot('reportFilterValuesStyle', value);
  },
  rowSubheading1Style(value?: PivotTableStyle): unknown {
    return this._slot('rowSubheading1Style', value);
  },
  rowSubheading2Style(value?: PivotTableStyle): unknown {
    return this._slot('rowSubheading2Style', value);
  },
  rowSubheading3Style(value?: PivotTableStyle): unknown {
    return this._slot('rowSubheading3Style', value);
  },
  secondColumnStripeStyle(value?: PivotTableStyle): unknown {
    return this._slot('secondColumnStripeStyle', value);
  },
  secondRowStripeStyle(value?: PivotTableStyle): unknown {
    return this._slot('secondRowStripeStyle', value);
  },
  subtotalColumn1Style(value?: PivotTableStyle): unknown {
    return this._slot('subtotalColumn1Style', value);
  },
  subtotalColumn2Style(value?: PivotTableStyle): unknown {
    return this._slot('subtotalColumn2Style', value);
  },
  subtotalColumn3Style(value?: PivotTableStyle): unknown {
    return this._slot('subtotalColumn3Style', value);
  },
  subtotalRow1Style(value?: PivotTableStyle): unknown {
    return this._slot('subtotalRow1Style', value);
  },
  subtotalRow2Style(value?: PivotTableStyle): unknown {
    return this._slot('subtotalRow2Style', value);
  },
  subtotalRow3Style(value?: PivotTableStyle): unknown {
    return this._slot('subtotalRow3Style', value);
  },
  wholeTableStyle(value?: PivotTableStyle): unknown {
    return this._slot('wholeTableStyle', value);
  },
} satisfies ThisType<PivotTableTheme>;
