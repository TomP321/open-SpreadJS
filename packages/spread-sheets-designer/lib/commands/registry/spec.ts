import type { ICommand } from "../../types.ts";

export interface Spec extends Omit<ICommand, "commandName"> {
  textKey?: string;
  titleKey?: string;
}
