// TASK 80 split of table-theme-data.ts: the `light` theme family.
// Theme colour tokens resolve against the default Office palette (observed via the public TableThemes API).
import type { ThemeJSON } from './table-theme-types.ts';

export const TABLE_THEME_JSON_LIGHT: Record<string, ThemeJSON> = {
  light1: {
    firstColumnStripStyle: {
      backColor: 'Text 1 80',
    },
    firstRowStripStyle: {
      backColor: 'Text 1 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Text 1',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Text 1 -25',
    },
    headerRowStyle: {
      borderBottom: {
        color: 'Text 1',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Text 1 -25',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Text 1 -25',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Text 1 -25',
    },
    name: 'Light1',
    wholeTableStyle: {
      borderBottom: {
        color: 'Text 1',
        style: 1,
      },
      borderTop: {
        color: 'Text 1',
        style: 1,
      },
      foreColor: 'Text 1 -25',
    },
  },
  light10: {
    firstColumnStripStyle: {
      borderLeft: {
        color: 'Accent 2',
        style: 1,
      },
    },
    firstRowStripStyle: {
      borderTop: {
        color: 'Accent 2',
        style: 1,
      },
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 2',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      backColor: 'Accent 2',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    name: 'Light10',
    secondColumnStripStyle: {
      borderLeft: {
        color: 'Accent 2',
        style: 1,
      },
    },
    secondRowStripStyle: {
      borderTop: {
        color: 'Accent 2',
        style: 1,
      },
    },
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 2',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 2',
        style: 1,
      },
      borderRight: {
        color: 'Accent 2',
        style: 1,
      },
      borderTop: {
        color: 'Accent 2',
        style: 1,
      },
    },
  },
  light11: {
    firstColumnStripStyle: {
      borderLeft: {
        color: 'Accent 3',
        style: 1,
      },
    },
    firstRowStripStyle: {
      borderTop: {
        color: 'Accent 3',
        style: 1,
      },
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 3',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      backColor: 'Accent 3',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    name: 'Light11',
    secondColumnStripStyle: {
      borderLeft: {
        color: 'Accent 3',
        style: 1,
      },
    },
    secondRowStripStyle: {
      borderTop: {
        color: 'Accent 3',
        style: 1,
      },
    },
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 3',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 3',
        style: 1,
      },
      borderRight: {
        color: 'Accent 3',
        style: 1,
      },
      borderTop: {
        color: 'Accent 3',
        style: 1,
      },
    },
  },
  light12: {
    firstColumnStripStyle: {
      borderLeft: {
        color: 'Accent 4',
        style: 1,
      },
    },
    firstRowStripStyle: {
      borderTop: {
        color: 'Accent 4',
        style: 1,
      },
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 4',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      backColor: 'Accent 4',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    name: 'Light12',
    secondColumnStripStyle: {
      borderLeft: {
        color: 'Accent 4',
        style: 1,
      },
    },
    secondRowStripStyle: {
      borderTop: {
        color: 'Accent 4',
        style: 1,
      },
    },
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 4',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 4',
        style: 1,
      },
      borderRight: {
        color: 'Accent 4',
        style: 1,
      },
      borderTop: {
        color: 'Accent 4',
        style: 1,
      },
    },
  },
  light13: {
    firstColumnStripStyle: {
      borderLeft: {
        color: 'Accent 5',
        style: 1,
      },
    },
    firstRowStripStyle: {
      borderTop: {
        color: 'Accent 5',
        style: 1,
      },
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 5',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      backColor: 'Accent 5',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    name: 'Light13',
    secondColumnStripStyle: {
      borderLeft: {
        color: 'Accent 5',
        style: 1,
      },
    },
    secondRowStripStyle: {
      borderTop: {
        color: 'Accent 5',
        style: 1,
      },
    },
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 5',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 5',
        style: 1,
      },
      borderRight: {
        color: 'Accent 5',
        style: 1,
      },
      borderTop: {
        color: 'Accent 5',
        style: 1,
      },
    },
  },
  light14: {
    firstColumnStripStyle: {
      borderLeft: {
        color: 'Accent 6',
        style: 1,
      },
    },
    firstRowStripStyle: {
      borderTop: {
        color: 'Accent 6',
        style: 1,
      },
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 6',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      backColor: 'Accent 6',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    name: 'Light14',
    secondColumnStripStyle: {
      borderLeft: {
        color: 'Accent 6',
        style: 1,
      },
    },
    secondRowStripStyle: {
      borderTop: {
        color: 'Accent 6',
        style: 1,
      },
    },
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 6',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 6',
        style: 1,
      },
      borderRight: {
        color: 'Accent 6',
        style: 1,
      },
      borderTop: {
        color: 'Accent 6',
        style: 1,
      },
    },
  },
  light15: {
    firstColumnStripStyle: {
      backColor: 'Text 1 80',
    },
    firstRowStripStyle: {
      backColor: 'Text 1 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Text 1',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      borderBottom: {
        color: 'Text 1',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    name: 'Light15',
    wholeTableStyle: {
      borderBottom: {
        color: 'Text 1',
        style: 1,
      },
      borderHorizontal: {
        color: 'Text 1',
        style: 1,
      },
      borderLeft: {
        color: 'Text 1',
        style: 1,
      },
      borderRight: {
        color: 'Text 1',
        style: 1,
      },
      borderTop: {
        color: 'Text 1',
        style: 1,
      },
      borderVertical: {
        color: 'Text 1',
        style: 1,
      },
    },
  },
  light16: {
    firstColumnStripStyle: {
      backColor: 'Accent 1 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 1 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 1',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      borderBottom: {
        color: 'Accent 1',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    name: 'Light16',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 1',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 1',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 1',
        style: 1,
      },
      borderRight: {
        color: 'Accent 1',
        style: 1,
      },
      borderTop: {
        color: 'Accent 1',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 1',
        style: 1,
      },
    },
  },
  light17: {
    firstColumnStripStyle: {
      backColor: 'Accent 2 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 2 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 2',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      borderBottom: {
        color: 'Accent 2',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    name: 'Light17',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 2',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 2',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 2',
        style: 1,
      },
      borderRight: {
        color: 'Accent 2',
        style: 1,
      },
      borderTop: {
        color: 'Accent 2',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 2',
        style: 1,
      },
    },
  },
  light18: {
    firstColumnStripStyle: {
      backColor: 'Accent 3 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 3 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 3',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      borderBottom: {
        color: 'Accent 3',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    name: 'Light18',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 3',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 3',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 3',
        style: 1,
      },
      borderRight: {
        color: 'Accent 3',
        style: 1,
      },
      borderTop: {
        color: 'Accent 3',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 3',
        style: 1,
      },
    },
  },
  light19: {
    firstColumnStripStyle: {
      backColor: 'Accent 4 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 4 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 4',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      borderBottom: {
        color: 'Accent 4',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    name: 'Light19',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 4',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 4',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 4',
        style: 1,
      },
      borderRight: {
        color: 'Accent 4',
        style: 1,
      },
      borderTop: {
        color: 'Accent 4',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 4',
        style: 1,
      },
    },
  },
  light2: {
    firstColumnStripStyle: {
      backColor: 'Accent 1 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 1 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 1',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 1 -25',
    },
    headerRowStyle: {
      borderBottom: {
        color: 'Accent 1',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 1 -25',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 1 -25',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 1 -25',
    },
    name: 'Light2',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 1',
        style: 1,
      },
      borderTop: {
        color: 'Accent 1',
        style: 1,
      },
      foreColor: 'Accent 1 -25',
    },
  },
  light20: {
    firstColumnStripStyle: {
      backColor: 'Accent 5 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 5 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 5',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      borderBottom: {
        color: 'Accent 5',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    name: 'Light20',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 5',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 5',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 5',
        style: 1,
      },
      borderRight: {
        color: 'Accent 5',
        style: 1,
      },
      borderTop: {
        color: 'Accent 5',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 5',
        style: 1,
      },
    },
  },
  light21: {
    firstColumnStripStyle: {
      backColor: 'Accent 6 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 6 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 6',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      borderBottom: {
        color: 'Accent 6',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    name: 'Light21',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 6',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 6',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 6',
        style: 1,
      },
      borderRight: {
        color: 'Accent 6',
        style: 1,
      },
      borderTop: {
        color: 'Accent 6',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 6',
        style: 1,
      },
    },
  },
  light3: {
    firstColumnStripStyle: {
      backColor: 'Accent 2 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 2 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 2',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 2 -25',
    },
    headerRowStyle: {
      borderBottom: {
        color: 'Accent 2',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 2 -25',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 2 -25',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 2 -25',
    },
    name: 'Light3',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 2',
        style: 1,
      },
      borderTop: {
        color: 'Accent 2',
        style: 1,
      },
      foreColor: 'Accent 2 -25',
    },
  },
  light4: {
    firstColumnStripStyle: {
      backColor: 'Accent 3 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 3 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 3',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 3 -25',
    },
    headerRowStyle: {
      borderBottom: {
        color: 'Accent 3',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 3 -25',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 3 -25',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 3 -25',
    },
    name: 'Light4',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 3',
        style: 1,
      },
      borderTop: {
        color: 'Accent 3',
        style: 1,
      },
      foreColor: 'Accent 3 -25',
    },
  },
  light5: {
    firstColumnStripStyle: {
      backColor: 'Accent 4 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 4 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 4',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 4 -25',
    },
    headerRowStyle: {
      borderBottom: {
        color: 'Accent 4',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 4 -25',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 4 -25',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 4 -25',
    },
    name: 'Light5',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 4',
        style: 1,
      },
      borderTop: {
        color: 'Accent 4',
        style: 1,
      },
      foreColor: 'Accent 4 -25',
    },
  },
  light6: {
    firstColumnStripStyle: {
      backColor: 'Accent 5 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 5 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 5',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 5 -25',
    },
    headerRowStyle: {
      borderBottom: {
        color: 'Accent 5',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 5 -25',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 5 -25',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 5 -25',
    },
    name: 'Light6',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 5',
        style: 1,
      },
      borderTop: {
        color: 'Accent 5',
        style: 1,
      },
      foreColor: 'Accent 5 -25',
    },
  },
  light7: {
    firstColumnStripStyle: {
      backColor: 'Accent 6 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 6 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 6',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 6 -25',
    },
    headerRowStyle: {
      borderBottom: {
        color: 'Accent 6',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 6 -25',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 6 -25',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'Accent 6 -25',
    },
    name: 'Light7',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 6',
        style: 1,
      },
      borderTop: {
        color: 'Accent 6',
        style: 1,
      },
      foreColor: 'Accent 6 -25',
    },
  },
  light8: {
    firstColumnStripStyle: {
      borderLeft: {
        color: 'Text 1',
        style: 1,
      },
    },
    firstRowStripStyle: {
      borderTop: {
        color: 'Text 1',
        style: 1,
      },
    },
    footerRowStyle: {
      borderTop: {
        color: 'Text 1',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      backColor: 'Text 1',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    name: 'Light8',
    secondColumnStripStyle: {
      borderLeft: {
        color: 'Text 1',
        style: 1,
      },
    },
    secondRowStripStyle: {
      borderTop: {
        color: 'Text 1',
        style: 1,
      },
    },
    wholeTableStyle: {
      borderBottom: {
        color: 'Text 1',
        style: 1,
      },
      borderLeft: {
        color: 'Text 1',
        style: 1,
      },
      borderRight: {
        color: 'Text 1',
        style: 1,
      },
      borderTop: {
        color: 'Text 1',
        style: 1,
      },
    },
  },
  light9: {
    firstColumnStripStyle: {
      borderLeft: {
        color: 'Accent 1',
        style: 1,
      },
    },
    firstRowStripStyle: {
      borderTop: {
        color: 'Accent 1',
        style: 1,
      },
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 1',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      backColor: 'Accent 1',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    highlightLastColumnStyle: {
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    name: 'Light9',
    secondColumnStripStyle: {
      borderLeft: {
        color: 'Accent 1',
        style: 1,
      },
    },
    secondRowStripStyle: {
      borderTop: {
        color: 'Accent 1',
        style: 1,
      },
    },
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 1',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 1',
        style: 1,
      },
      borderRight: {
        color: 'Accent 1',
        style: 1,
      },
      borderTop: {
        color: 'Accent 1',
        style: 1,
      },
    },
  },
};
