import type { DesignerApi as Designer } from "../designer-api.ts";

export function executeFormatDialog(d: Designer, name: string): boolean {
  switch (name) {
    case "formatMore":
      d.showFormatCells("number");
      return true;
    case "formatCellAlignment":
      d.showFormatCells("alignment");
      return true;
    case "moreBorder":
      /* TASK 135 battery (measured black-box): the official opens the Format Cells
       * dialog (title "Format Cells") on the Borders-tab launcher — no note box. */
      d.showFormatCells("border");
      return true;
    default:
      return false;
  }
}
