import type { CommandState } from "../types.ts";
import type { DesignerApi as Designer } from "../designer-api.ts";
import { selectedShapes as insertSelectedShapes } from "../commands/insert.ts";

export function applyShapeState(commandName: string, state: CommandState, d: Designer): boolean {
  switch (commandName) {
    case "shapeGroup":
      state.enabled = d.selectedShapeCount() >= 2;
      break;
    case "shapeUnGroup":
      state.enabled = insertSelectedShapes(d).some(
        (shape) => String(shape.shapeType?.()) === "3" || !!shape.groupId?.(),
      );
      break;
    case "changeShape":
    case "shapeRotate":
    case "shapeAlign":
    case "shapeSize":
    case "shapeAltText":
    case "shapeFormatPane":
    case "shapeStyle1":
    case "shapeStyle2":
    case "shapeStyle3":
    case "shapeStyle4":
    case "shapeStyle5":
    case "shapeStyle6":
    case "shapeStyle7":
      state.enabled = d.hasSelectedShapes();
      break;
    default:
      return false;
  }
  return true;
}
