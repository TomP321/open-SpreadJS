// TASK 80 split of table-theme-data.ts: the `medium` theme family.
// Theme colour tokens resolve against the default Office palette (observed via the public TableThemes API).
import type { ThemeJSON } from './table-theme-types.ts';

export const TABLE_THEME_JSON_MEDIUM: Record<string, ThemeJSON> = {
  medium1: {
    firstColumnStripStyle: {
      backColor: 'Text 1 80',
    },
    firstRowStripStyle: {
      backColor: 'Text 1 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Text 1 20',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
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
    name: 'Medium1',
    wholeTableStyle: {
      borderBottom: {
        color: 'Text 1 20',
        style: 1,
      },
      borderHorizontal: {
        color: 'Text 1 20',
        style: 1,
      },
      borderLeft: {
        color: 'Text 1 20',
        style: 1,
      },
      borderRight: {
        color: 'Text 1 20',
        style: 1,
      },
      borderTop: {
        color: 'Text 1 20',
        style: 1,
      },
    },
  },
  medium10: {
    firstColumnStripStyle: {
      backColor: 'Accent 2 60',
    },
    firstRowStripStyle: {
      backColor: 'Accent 2 60',
    },
    footerRowStyle: {
      backColor: 'Accent 2',
      borderTop: {
        color: 'white',
        style: 2,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    headerRowStyle: {
      backColor: 'Accent 2',
      borderBottom: {
        color: 'white',
        style: 2,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 2',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 2',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Medium10',
    wholeTableStyle: {
      backColor: 'Accent 2 80',
      borderHorizontal: {
        color: 'white',
        style: 1,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
    },
  },
  medium11: {
    firstColumnStripStyle: {
      backColor: 'Accent 3 60',
    },
    firstRowStripStyle: {
      backColor: 'Accent 3 60',
    },
    footerRowStyle: {
      backColor: 'Accent 3',
      borderTop: {
        color: 'white',
        style: 2,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    headerRowStyle: {
      backColor: 'Accent 3',
      borderBottom: {
        color: 'white',
        style: 2,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 3',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 3',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Medium11',
    wholeTableStyle: {
      backColor: 'Accent 3 80',
      borderHorizontal: {
        color: 'white',
        style: 1,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
    },
  },
  medium12: {
    firstColumnStripStyle: {
      backColor: 'Accent 4 60',
    },
    firstRowStripStyle: {
      backColor: 'Accent 4 60',
    },
    footerRowStyle: {
      backColor: 'Accent 4',
      borderTop: {
        color: 'white',
        style: 2,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    headerRowStyle: {
      backColor: 'Accent 4',
      borderBottom: {
        color: 'white',
        style: 2,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 4',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 4',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Medium12',
    wholeTableStyle: {
      backColor: 'Accent 4 80',
      borderHorizontal: {
        color: 'white',
        style: 1,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
    },
  },
  medium13: {
    firstColumnStripStyle: {
      backColor: 'Accent 5 60',
    },
    firstRowStripStyle: {
      backColor: 'Accent 5 60',
    },
    footerRowStyle: {
      backColor: 'Accent 5',
      borderTop: {
        color: 'white',
        style: 2,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    headerRowStyle: {
      backColor: 'Accent 5',
      borderBottom: {
        color: 'white',
        style: 2,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 5',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 5',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Medium13',
    wholeTableStyle: {
      backColor: 'Accent 5 80',
      borderHorizontal: {
        color: 'white',
        style: 1,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
    },
  },
  medium14: {
    firstColumnStripStyle: {
      backColor: 'Accent 6 60',
    },
    firstRowStripStyle: {
      backColor: 'Accent 6 60',
    },
    footerRowStyle: {
      backColor: 'Accent 6',
      borderTop: {
        color: 'white',
        style: 2,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    headerRowStyle: {
      backColor: 'Accent 6',
      borderBottom: {
        color: 'white',
        style: 2,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 6',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 6',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Medium14',
    wholeTableStyle: {
      backColor: 'Accent 6 80',
      borderHorizontal: {
        color: 'white',
        style: 1,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
    },
  },
  medium15: {
    firstColumnStripStyle: {
      backColor: '#D3D3D3',
    },
    firstFooterCellStyle: {
      backColor: 'Text 1',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    firstRowStripStyle: {
      backColor: '#D3D3D3',
    },
    footerRowStyle: {
      borderTop: {
        style: 6,
      },
      foreColor: 'black',
    },
    headerRowStyle: {
      backColor: 'Text 1',
      borderBottom: {
        style: 2,
      },
      borderTop: {
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Text 1',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Text 1',
      foreColor: 'white',
    },
    lastFooterCellStyle: {
      backColor: 'Text 1',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Medium15',
    wholeTableStyle: {
      borderBottom: {
        style: 2,
      },
      borderHorizontal: {
        style: 1,
      },
      borderLeft: {
        style: 1,
      },
      borderRight: {
        style: 1,
      },
      borderTop: {
        style: 2,
      },
      borderVertical: {
        style: 1,
      },
    },
  },
  medium16: {
    firstColumnStripStyle: {
      backColor: '#D3D3D3',
    },
    firstFooterCellStyle: {
      backColor: 'Accent 1',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    firstRowStripStyle: {
      backColor: '#D3D3D3',
    },
    footerRowStyle: {
      borderTop: {
        style: 6,
      },
      foreColor: 'black',
    },
    headerRowStyle: {
      backColor: 'Accent 1',
      borderBottom: {
        style: 2,
      },
      borderTop: {
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 1',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 1',
      foreColor: 'white',
    },
    lastFooterCellStyle: {
      backColor: 'Accent 1',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Medium16',
    wholeTableStyle: {
      borderBottom: {
        style: 2,
      },
      borderLeft: {
        color: '#D3D3D3',
        style: 1,
      },
      borderRight: {
        color: '#D3D3D3',
        style: 1,
      },
      borderTop: {
        style: 2,
      },
      borderVertical: {
        color: '#D3D3D3',
        style: 1,
      },
    },
  },
  medium17: {
    firstColumnStripStyle: {
      backColor: '#D3D3D3',
    },
    firstFooterCellStyle: {
      backColor: 'Accent 2',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    firstRowStripStyle: {
      backColor: '#D3D3D3',
    },
    footerRowStyle: {
      borderTop: {
        style: 6,
      },
      foreColor: 'black',
    },
    headerRowStyle: {
      backColor: 'Accent 2',
      borderBottom: {
        style: 2,
      },
      borderTop: {
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 2',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 2',
      foreColor: 'white',
    },
    lastFooterCellStyle: {
      backColor: 'Accent 2',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Medium17',
    wholeTableStyle: {
      borderBottom: {
        style: 2,
      },
      borderLeft: {
        color: '#D3D3D3',
        style: 1,
      },
      borderRight: {
        color: '#D3D3D3',
        style: 1,
      },
      borderTop: {
        style: 2,
      },
      borderVertical: {
        color: '#D3D3D3',
        style: 1,
      },
    },
  },
  medium18: {
    firstColumnStripStyle: {
      backColor: '#D3D3D3',
    },
    firstFooterCellStyle: {
      backColor: 'Accent 3',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    firstRowStripStyle: {
      backColor: '#D3D3D3',
    },
    footerRowStyle: {
      borderTop: {
        style: 6,
      },
      foreColor: 'black',
    },
    headerRowStyle: {
      backColor: 'Accent 3',
      borderBottom: {
        style: 2,
      },
      borderTop: {
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 3',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 3',
      foreColor: 'white',
    },
    lastFooterCellStyle: {
      backColor: 'Accent 3',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Medium18',
    wholeTableStyle: {
      borderBottom: {
        style: 2,
      },
      borderLeft: {
        color: '#D3D3D3',
        style: 1,
      },
      borderRight: {
        color: '#D3D3D3',
        style: 1,
      },
      borderTop: {
        style: 2,
      },
      borderVertical: {
        color: '#D3D3D3',
        style: 1,
      },
    },
  },
  medium19: {
    firstColumnStripStyle: {
      backColor: '#D3D3D3',
    },
    firstFooterCellStyle: {
      backColor: 'Accent 4',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    firstRowStripStyle: {
      backColor: '#D3D3D3',
    },
    footerRowStyle: {
      borderTop: {
        style: 6,
      },
      foreColor: 'black',
    },
    headerRowStyle: {
      backColor: 'Accent 4',
      borderBottom: {
        style: 2,
      },
      borderTop: {
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 4',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 4',
      foreColor: 'white',
    },
    lastFooterCellStyle: {
      backColor: 'Accent 4',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Medium19',
    wholeTableStyle: {
      borderBottom: {
        style: 2,
      },
      borderLeft: {
        color: '#D3D3D3',
        style: 1,
      },
      borderRight: {
        color: '#D3D3D3',
        style: 1,
      },
      borderTop: {
        style: 2,
      },
      borderVertical: {
        color: '#D3D3D3',
        style: 1,
      },
    },
  },
  medium2: {
    firstColumnStripStyle: {
      backColor: 'Accent 1 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 1 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 1 20',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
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
    name: 'Medium2',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 1 20',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 1 20',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 1 20',
        style: 1,
      },
      borderRight: {
        color: 'Accent 1 20',
        style: 1,
      },
      borderTop: {
        color: 'Accent 1 20',
        style: 1,
      },
    },
  },
  medium20: {
    firstColumnStripStyle: {
      backColor: '#D3D3D3',
    },
    firstFooterCellStyle: {
      backColor: 'Accent 5',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    firstRowStripStyle: {
      backColor: '#D3D3D3',
    },
    footerRowStyle: {
      borderTop: {
        style: 6,
      },
      foreColor: 'black',
    },
    headerRowStyle: {
      backColor: 'Accent 5',
      borderBottom: {
        style: 2,
      },
      borderTop: {
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 5',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 5',
      foreColor: 'white',
    },
    lastFooterCellStyle: {
      backColor: 'Accent 5',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Medium20',
    wholeTableStyle: {
      borderBottom: {
        style: 2,
      },
      borderLeft: {
        color: '#D3D3D3',
        style: 1,
      },
      borderRight: {
        color: '#D3D3D3',
        style: 1,
      },
      borderTop: {
        style: 2,
      },
      borderVertical: {
        color: '#D3D3D3',
        style: 1,
      },
    },
  },
  medium21: {
    firstColumnStripStyle: {
      backColor: '#D3D3D3',
    },
    firstFooterCellStyle: {
      backColor: 'Accent 6',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    firstRowStripStyle: {
      backColor: '#D3D3D3',
    },
    footerRowStyle: {
      borderTop: {
        style: 6,
      },
      foreColor: 'black',
    },
    headerRowStyle: {
      backColor: 'Accent 6',
      borderBottom: {
        style: 2,
      },
      borderTop: {
        style: 2,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 6',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 6',
      foreColor: 'white',
    },
    lastFooterCellStyle: {
      backColor: 'Accent 6',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Medium21',
    wholeTableStyle: {
      borderBottom: {
        style: 2,
      },
      borderLeft: {
        color: '#D3D3D3',
        style: 1,
      },
      borderRight: {
        color: '#D3D3D3',
        style: 1,
      },
      borderTop: {
        style: 2,
      },
      borderVertical: {
        color: '#D3D3D3',
        style: 1,
      },
    },
  },
  medium22: {
    firstColumnStripStyle: {
      backColor: 'Text 1 60',
    },
    firstRowStripStyle: {
      backColor: 'Text 1 60',
    },
    footerRowStyle: {
      backColor: 'Text 1 80',
      borderBottom: {
        color: 'Text 1 40',
        style: 1,
      },
      borderLeft: {
        color: 'Text 1 40',
        style: 1,
      },
      borderRight: {
        color: 'Text 1 40',
        style: 1,
      },
      borderTop: {
        color: 'Text 1',
        style: 2,
      },
      borderVertical: {
        color: 'Text 1 40',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
    },
    headerRowStyle: {
      backColor: 'Text 1 80',
      borderBottom: {
        color: 'Text 1 40',
        style: 1,
      },
      borderLeft: {
        color: 'Text 1 40',
        style: 1,
      },
      borderRight: {
        color: 'Text 1 40',
        style: 1,
      },
      borderTop: {
        color: 'Text 1 40',
        style: 1,
      },
      borderVertical: {
        color: 'Text 1 40',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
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
    name: 'Medium22',
    wholeTableStyle: {
      backColor: 'Text 1 80',
      borderBottom: {
        color: 'Text 1 40',
        style: 1,
      },
      borderHorizontal: {
        color: 'Text 1 40',
        style: 1,
      },
      borderLeft: {
        color: 'Text 1 40',
        style: 1,
      },
      borderRight: {
        color: 'Text 1 40',
        style: 1,
      },
      borderTop: {
        color: 'Text 1 40',
        style: 1,
      },
      borderVertical: {
        color: 'Text 1 40',
        style: 1,
      },
    },
  },
  medium23: {
    firstColumnStripStyle: {
      backColor: 'Accent 1 60',
    },
    firstRowStripStyle: {
      backColor: 'Accent 1 60',
    },
    footerRowStyle: {
      backColor: 'Accent 1 80',
      borderBottom: {
        color: 'Accent 1 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 1 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 1 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 1',
        style: 2,
      },
      borderVertical: {
        color: 'Accent 1 40',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
    },
    headerRowStyle: {
      backColor: 'Accent 1 80',
      borderBottom: {
        color: 'Accent 1 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 1 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 1 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 1 40',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 1 40',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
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
    name: 'Medium23',
    wholeTableStyle: {
      backColor: 'Accent 1 80',
      borderBottom: {
        color: 'Accent 1 40',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 1 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 1 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 1 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 1 40',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 1 40',
        style: 1,
      },
    },
  },
  medium24: {
    firstColumnStripStyle: {
      backColor: 'Accent 2 60',
    },
    firstRowStripStyle: {
      backColor: 'Accent 2 60',
    },
    footerRowStyle: {
      backColor: 'Accent 2 80',
      borderBottom: {
        color: 'Accent 2 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 2 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 2 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 2',
        style: 2,
      },
      borderVertical: {
        color: 'Accent 2 40',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
    },
    headerRowStyle: {
      backColor: 'Accent 2 80',
      borderBottom: {
        color: 'Accent 2 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 2 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 2 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 2 40',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 2 40',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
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
    name: 'Medium24',
    wholeTableStyle: {
      backColor: 'Accent 2 80',
      borderBottom: {
        color: 'Accent 2 40',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 2 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 2 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 2 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 2 40',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 2 40',
        style: 1,
      },
    },
  },
  medium25: {
    firstColumnStripStyle: {
      backColor: 'Accent 3 60',
    },
    firstRowStripStyle: {
      backColor: 'Accent 3 60',
    },
    footerRowStyle: {
      backColor: 'Accent 3 80',
      borderBottom: {
        color: 'Accent 3 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 3 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 3 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 3',
        style: 2,
      },
      borderVertical: {
        color: 'Accent 3 40',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
    },
    headerRowStyle: {
      backColor: 'Accent 3 80',
      borderBottom: {
        color: 'Accent 3 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 3 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 3 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 3 40',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 3 40',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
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
    name: 'Medium25',
    wholeTableStyle: {
      backColor: 'Accent 3 80',
      borderBottom: {
        color: 'Accent 3 40',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 3 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 3 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 3 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 3 40',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 3 40',
        style: 1,
      },
    },
  },
  medium26: {
    firstColumnStripStyle: {
      backColor: 'Accent 4 60',
    },
    firstRowStripStyle: {
      backColor: 'Accent 4 60',
    },
    footerRowStyle: {
      backColor: 'Accent 4 80',
      borderBottom: {
        color: 'Accent 4 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 4 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 4 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 4',
        style: 2,
      },
      borderVertical: {
        color: 'Accent 4 40',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
    },
    headerRowStyle: {
      backColor: 'Accent 4 80',
      borderBottom: {
        color: 'Accent 4 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 4 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 4 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 4 40',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 4 40',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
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
    name: 'Medium26',
    wholeTableStyle: {
      backColor: 'Accent 4 80',
      borderBottom: {
        color: 'Accent 4 40',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 4 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 4 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 4 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 4 40',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 4 40',
        style: 1,
      },
    },
  },
  medium27: {
    firstColumnStripStyle: {
      backColor: 'Accent 5 60',
    },
    firstRowStripStyle: {
      backColor: 'Accent 5 60',
    },
    footerRowStyle: {
      backColor: 'Accent 5 80',
      borderBottom: {
        color: 'Accent 5 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 5 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 5 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 5',
        style: 2,
      },
      borderVertical: {
        color: 'Accent 5 40',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
    },
    headerRowStyle: {
      backColor: 'Accent 5 80',
      borderBottom: {
        color: 'Accent 5 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 5 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 5 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 5 40',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 5 40',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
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
    name: 'Medium27',
    wholeTableStyle: {
      backColor: 'Accent 5 80',
      borderBottom: {
        color: 'Accent 5 40',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 5 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 5 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 5 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 5 40',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 5 40',
        style: 1,
      },
    },
  },
  medium28: {
    firstColumnStripStyle: {
      backColor: 'Accent 6 60',
    },
    firstRowStripStyle: {
      backColor: 'Accent 6 60',
    },
    footerRowStyle: {
      backColor: 'Accent 6 80',
      borderBottom: {
        color: 'Accent 6 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 6 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 6 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 6',
        style: 2,
      },
      borderVertical: {
        color: 'Accent 6 40',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
    },
    headerRowStyle: {
      backColor: 'Accent 6 80',
      borderBottom: {
        color: 'Accent 6 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 6 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 6 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 6 40',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 6 40',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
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
    name: 'Medium28',
    wholeTableStyle: {
      backColor: 'Accent 6 80',
      borderBottom: {
        color: 'Accent 6 40',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 6 40',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 6 40',
        style: 1,
      },
      borderRight: {
        color: 'Accent 6 40',
        style: 1,
      },
      borderTop: {
        color: 'Accent 6 40',
        style: 1,
      },
      borderVertical: {
        color: 'Accent 6 40',
        style: 1,
      },
    },
  },
  medium3: {
    firstColumnStripStyle: {
      backColor: 'Accent 2 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 2 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 2 20',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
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
    name: 'Medium3',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 2 20',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 2 20',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 2 20',
        style: 1,
      },
      borderRight: {
        color: 'Accent 2 20',
        style: 1,
      },
      borderTop: {
        color: 'Accent 2 20',
        style: 1,
      },
    },
  },
  medium4: {
    firstColumnStripStyle: {
      backColor: 'Accent 3 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 3 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 3 20',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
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
    name: 'Medium4',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 3 20',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 3 20',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 3 20',
        style: 1,
      },
      borderRight: {
        color: 'Accent 3 20',
        style: 1,
      },
      borderTop: {
        color: 'Accent 3 20',
        style: 1,
      },
    },
  },
  medium5: {
    firstColumnStripStyle: {
      backColor: 'Accent 4 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 4 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 4 20',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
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
    name: 'Medium5',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 4 20',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 4 20',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 4 20',
        style: 1,
      },
      borderRight: {
        color: 'Accent 4 20',
        style: 1,
      },
      borderTop: {
        color: 'Accent 4 20',
        style: 1,
      },
    },
  },
  medium6: {
    firstColumnStripStyle: {
      backColor: 'Accent 5 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 5 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 5 20',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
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
    name: 'Medium6',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 5 20',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 5 20',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 5 20',
        style: 1,
      },
      borderRight: {
        color: 'Accent 5 20',
        style: 1,
      },
      borderTop: {
        color: 'Accent 5 20',
        style: 1,
      },
    },
  },
  medium7: {
    firstColumnStripStyle: {
      backColor: 'Accent 6 80',
    },
    firstRowStripStyle: {
      backColor: 'Accent 6 80',
    },
    footerRowStyle: {
      borderTop: {
        color: 'Accent 6 20',
        style: 6,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'black',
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
    name: 'Medium7',
    wholeTableStyle: {
      borderBottom: {
        color: 'Accent 6 20',
        style: 1,
      },
      borderHorizontal: {
        color: 'Accent 6 20',
        style: 1,
      },
      borderLeft: {
        color: 'Accent 6 20',
        style: 1,
      },
      borderRight: {
        color: 'Accent 6 20',
        style: 1,
      },
      borderTop: {
        color: 'Accent 6 20',
        style: 1,
      },
    },
  },
  medium8: {
    firstColumnStripStyle: {
      backColor: 'Text 1 60',
    },
    firstRowStripStyle: {
      backColor: 'Text 1 60',
    },
    footerRowStyle: {
      backColor: 'Text 1',
      borderTop: {
        color: 'white',
        style: 2,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    headerRowStyle: {
      backColor: 'Text 1',
      borderBottom: {
        color: 'white',
        style: 2,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Text 1',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Text 1',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Medium8',
    wholeTableStyle: {
      backColor: 'Text 1 80',
      borderHorizontal: {
        color: 'white',
        style: 1,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
    },
  },
  medium9: {
    firstColumnStripStyle: {
      backColor: 'Accent 1 60',
    },
    firstRowStripStyle: {
      backColor: 'Accent 1 60',
    },
    footerRowStyle: {
      backColor: 'Accent 1',
      borderTop: {
        color: 'white',
        style: 2,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    headerRowStyle: {
      backColor: 'Accent 1',
      borderBottom: {
        color: 'white',
        style: 2,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightFirstColumnStyle: {
      backColor: 'Accent 1',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    highlightLastColumnStyle: {
      backColor: 'Accent 1',
      font: 'bold 14.667px calibri',
      fontFamily: 'calibri',
      fontSize: '14.667px',
      fontWeight: 'bold',
      foreColor: 'white',
    },
    name: 'Medium9',
    wholeTableStyle: {
      backColor: 'Accent 1 80',
      borderHorizontal: {
        color: 'white',
        style: 1,
      },
      borderVertical: {
        color: 'white',
        style: 1,
      },
    },
  },
};
