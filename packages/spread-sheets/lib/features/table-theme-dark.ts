// TASK 80 split of table-theme-data.ts: the `dark` theme family.
// Theme colour tokens resolve against the default Office palette (observed via the public TableThemes API).
import type { ThemeJSON } from './table-theme-types.ts';

export const TABLE_THEME_JSON_DARK: Record<string, ThemeJSON> = {
  dark1: {
    firstColumnStripStyle: {
      backColor: 'Text 1 25',
    },
    firstRowStripStyle: {
      backColor: 'Text 1 25',
    },
    footerRowStyle: {
      backColor: 'Text 1',
      borderTop: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    headerRowStyle: {
      backColor: 'black',
      borderBottom: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Text 1 25',
      borderRight: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Text 1 25',
      borderLeft: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Dark1',
    wholeTableStyle: {
      backColor: 'Text 1 50',
      foreColor: 'white',
    },
  },
  dark10: {
    firstColumnStripStyle: {
      backColor: 'Accent 3 60',
    },
    firstRowStripStyle: {
      backColor: 'Accent 3 60',
    },
    footerRowStyle: {
      backColor: 'Accent 3 80',
      borderTop: {
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      backColor: 'Accent 4',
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
    name: 'Dark10',
    wholeTableStyle: {
      backColor: 'Accent 3 80',
    },
  },
  dark11: {
    firstColumnStripStyle: {
      backColor: 'Accent 5 60',
    },
    firstRowStripStyle: {
      backColor: 'Accent 5 60',
    },
    footerRowStyle: {
      backColor: 'Accent 5 80',
      borderTop: {
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      backColor: 'Accent 6',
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
    name: 'Dark11',
    wholeTableStyle: {
      backColor: 'Accent 5 80',
    },
  },
  dark2: {
    firstColumnStripStyle: {
      backColor: 'Accent 1 -25',
    },
    firstRowStripStyle: {
      backColor: 'Accent 1 -25',
    },
    footerRowStyle: {
      backColor: 'Accent 1 -50',
      borderTop: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    headerRowStyle: {
      backColor: 'black',
      borderBottom: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 1 -25',
      borderRight: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 1 -25',
      borderLeft: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Dark2',
    wholeTableStyle: {
      backColor: 'Accent 1',
      foreColor: 'white',
    },
  },
  dark3: {
    firstColumnStripStyle: {
      backColor: 'Accent 2 -25',
    },
    firstRowStripStyle: {
      backColor: 'Accent 2 -25',
    },
    footerRowStyle: {
      backColor: 'Accent 2 -50',
      borderTop: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    headerRowStyle: {
      backColor: 'black',
      borderBottom: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 2 -25',
      borderRight: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 2 -25',
      borderLeft: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Dark3',
    wholeTableStyle: {
      backColor: 'Accent 2',
      foreColor: 'white',
    },
  },
  dark4: {
    firstColumnStripStyle: {
      backColor: 'Accent 3 -25',
    },
    firstRowStripStyle: {
      backColor: 'Accent 3 -25',
    },
    footerRowStyle: {
      backColor: 'Accent 3 -50',
      borderTop: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    headerRowStyle: {
      backColor: 'black',
      borderBottom: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 3 -25',
      borderRight: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 3 -25',
      borderLeft: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Dark4',
    wholeTableStyle: {
      backColor: 'Accent 3',
      foreColor: 'white',
    },
  },
  dark5: {
    firstColumnStripStyle: {
      backColor: 'Accent 4 -25',
    },
    firstRowStripStyle: {
      backColor: 'Accent 4 -25',
    },
    footerRowStyle: {
      backColor: 'Accent 4 -50',
      borderTop: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    headerRowStyle: {
      backColor: 'black',
      borderBottom: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 4 -25',
      borderRight: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 4 -25',
      borderLeft: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Dark5',
    wholeTableStyle: {
      backColor: 'Accent 4',
      foreColor: 'white',
    },
  },
  dark6: {
    firstColumnStripStyle: {
      backColor: 'Accent 5 -25',
    },
    firstRowStripStyle: {
      backColor: 'Accent 5 -25',
    },
    footerRowStyle: {
      backColor: 'Accent 5 -50',
      borderTop: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    headerRowStyle: {
      backColor: 'black',
      borderBottom: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 5 -25',
      borderRight: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 5 -25',
      borderLeft: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Dark6',
    wholeTableStyle: {
      backColor: 'Accent 5',
      foreColor: 'white',
    },
  },
  dark7: {
    firstColumnStripStyle: {
      backColor: 'Accent 6 -25',
    },
    firstRowStripStyle: {
      backColor: 'Accent 6 -25',
    },
    footerRowStyle: {
      backColor: 'Accent 6 -50',
      borderTop: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    headerRowStyle: {
      backColor: 'black',
      borderBottom: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 6 -25',
      borderRight: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 6 -25',
      borderLeft: {
        color: 'white',
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Dark7',
    wholeTableStyle: {
      backColor: 'Accent 6',
      foreColor: 'white',
    },
  },
  dark8: {
    firstColumnStripStyle: {
      backColor: 'Background 1 -35',
    },
    firstRowStripStyle: {
      backColor: 'Background 1 -35',
    },
    footerRowStyle: {
      backColor: 'Background 1 -15',
      borderTop: {
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      backColor: 'Text 1',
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
    name: 'Dark8',
    wholeTableStyle: {
      backColor: 'Background 1 -15',
    },
  },
  dark9: {
    firstColumnStripStyle: {
      backColor: 'Accent 1 60',
    },
    firstRowStripStyle: {
      backColor: 'Accent 1 60',
    },
    footerRowStyle: {
      backColor: 'Accent 1 80',
      borderTop: {
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
    },
    headerRowStyle: {
      backColor: 'Accent 2',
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
    name: 'Dark9',
    wholeTableStyle: {
      backColor: 'Accent 1 80',
    },
  },
};
