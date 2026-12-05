/** One cellButton for the cell-type style templates: a right-positioned button; `imageType` uses the
 *  core CellButton image enum numbering (clear=2, cancel=3, ok=4, dropdown=5); visibility: 0=always, 2=onEditing. */
const cellTypeButton = (
  command: string,
  imageType: number,
  position = 1,
  visibility = 0,
): Record<string, unknown> => ({ command, imageType, position, visibility });

/**
 * Definitions of the workbook-level named styles that the "Color, DateTime and Other Cell Type
 * Style" gallery tiles apply. A tile click registers the template as a named style and points the
 * selection's cell style `parentName` at it (same mechanism and ids as the official gallery,
 * observed through `getStyle().parentName` / `getNamedStyle().toJSON()`). Button `command` values
 * route through the designer cell-button command dispatcher.
 */
export function cellTypeStyleTemplate(
  name: string,
): Record<string, unknown> | null {
  const dropDownCalendar = (
    option: Record<string, unknown>,
  ): Record<string, unknown> => ({ type: 1, option });
  switch (name) {
    case 'colorPicker-cellbutton':
      return { name, cellButtons: [cellTypeButton('openColorPicker', 5)] };
    case 'datetimepicker-cellbutton':
      return {
        name,
        cellButtons: [cellTypeButton('openDateTimePicker', 5)],
        dropDowns: [
          dropDownCalendar({
            calendarPage: 3,
            showTime: true,
            showDateRange: false,
            startDay: 7,
          }),
        ],
      };
    case 'dateRangePicker-cellbutton':
      return {
        name,
        formatter:
          '=IF(ISBLANK(@), "", TEXT(@.start, "m/d/yyyy")&"~"&TEXT(@.end, "m/d/yyyy"))',
        cellButtons: [cellTypeButton('openDateTimePicker', 5)],
        dropDowns: [
          dropDownCalendar({
            calendarPage: 3,
            showTime: false,
            showDateRange: true,
            startDay: 7,
            showBuiltInDateRange: true,
          }),
        ],
      };
    case 'timepicker-cellbutton':
      return {
        name,
        cellButtons: [cellTypeButton('openTimePicker', 5)],
        dropDowns: [
          {
            type: 2,
            option: {
              min: {},
              max: { hour: 23, minute: 59, second: 59 },
              step: { hour: 1 },
              formatString: 'hh:mm',
              height: 200,
            },
          },
        ],
      };
    case 'calculator-cellbutton':
      return {
        name,
        cellButtons: [cellTypeButton('openCalculator', 5)],
        dropDowns: [],
      };
    case 'monthpicker-cellbutton': {
      const stopYear = new Date().getFullYear();
      return {
        name,
        cellButtons: [cellTypeButton('openMonthPicker', 5)],
        dropDowns: [
          {
            type: 3,
            option: { startYear: stopYear - 10, stopYear, height: 300 },
          },
        ],
      };
    }
    case 'slider-cellbutton':
      return {
        name,
        cellButtons: [cellTypeButton('openSlider', 5)],
        dropDowns: [
          {
            type: 5,
            option: {
              min: 0,
              max: 100,
              direction: 0,
              height: 350,
              width: 350,
              scaleVisible: false,
              step: 1,
            },
          },
        ],
      };
    case 'sliderRange-cellbutton':
      return {
        name,
        formatter: '=IF(ISBLANK(@), "", @.start&"~"&@.end)',
        cellButtons: [cellTypeButton('openSlider', 5)],
        dropDowns: [
          {
            type: 5,
            option: {
              min: 0,
              max: 100,
              direction: 0,
              height: 350,
              width: 350,
              scaleVisible: false,
              step: 1,
              showNumberRange: true,
            },
          },
        ],
      };
    case 'okcancel-cellbutton':
      return {
        name,
        cellButtons: [
          cellTypeButton('commitInputNavigationDown', 4, 1, 2),
          cellTypeButton('cancelInput', 3, 1, 2),
        ],
        dropDowns: [],
      };
    case 'clear-cellbutton':
      return { name, cellButtons: [cellTypeButton('clear', 2)], dropDowns: [] };
    default:
      return null;
  }
}

/** All cell-type style template names, in gallery tile order. */
export const cellTypeStyleTemplateNames = [
  'colorPicker-cellbutton',
  'datetimepicker-cellbutton',
  'dateRangePicker-cellbutton',
  'timepicker-cellbutton',
  'calculator-cellbutton',
  'monthpicker-cellbutton',
  'slider-cellbutton',
  'sliderRange-cellbutton',
  'okcancel-cellbutton',
  'clear-cellbutton',
];
