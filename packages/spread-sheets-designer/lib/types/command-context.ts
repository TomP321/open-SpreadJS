import type { Workbook } from "../core-internals.ts";
import type { ICommand, CommandState } from "./command.ts";
import type { IDesignerConfig } from "./config.ts";
import type { MessageBoxIcon, MessageBoxButtons } from "./message-box.ts";
import type { ITheme } from "./theme.ts";

/**
 * The Designer instance handed to command `getState`/`execute`/`init` callbacks
 * (the official d.ts types it as the Designer class). Declared structurally
 * here, covering the public command-facing members of the class, so this
 * public type file stays a dependency-free leaf (importing the class would
 * close a cycle through `designer.ts` -> `types.ts`). `DesignerApi` in
 * designer-api.ts extends this surface.
 */
export interface IDesignerCommandContext {
  getWorkbook(): Workbook;
  getConfig(): IDesignerConfig;
  getData(key: string): unknown;
  setData(key: string, value: unknown): void;
  activeRibbonTab(ribbonTabId?: string): string;
  refresh(): void;
  invalidate(): void;
  bind(type: string, fn?: (...args: never[]) => unknown): void;
  unbind(type: string, fn?: (...args: never[]) => unknown): void;
  getCommand(
    commandName?: string,
  ): ICommand | Record<string, ICommand> | undefined;
  executeCommand(
    commandName: string,
    propertyName?: string,
    value?: unknown,
  ): boolean;
  executeBuiltin(
    commandName: string,
    propertyName?: string,
    value?: unknown,
  ): void;
  executeSpecial(name: string, value: unknown, propertyName?: string): boolean;
  runUndoable(commandName: string, args: Record<string, unknown>): void;
  getCommandState(commandName: string): CommandState;
  setCommandState(commandName: string, state: CommandState): void;
  showDialog(
    templateName: string,
    bindingData: Record<string, unknown>,
    successCallback: (data: Record<string, unknown>) => void,
    errCallback?: (error: unknown) => void,
    validCallback?: (data: Record<string, unknown>) => boolean | void,
    popupElement?: HTMLElement,
  ): void;
  closeDialog(templateName: string, submitValue: boolean): void;
  showMessageBox(
    text: string,
    title: string,
    icon: MessageBoxIcon,
    successCallback?: (result: number) => void,
    errCallback?: () => void,
    buttons?: MessageBoxButtons,
  ): void;
  closeMessageBox(result: number): void;
  /** Returns the historical theme state, not Ant Design tokens. */
  getTheme(): ITheme;
  /** Merges or resets historical host overrides; does not restyle the Ant Design UI. */
  setTheme(theme: Partial<ITheme> | null): void;
  notImplementedPlugin(feature: string): void;
  insertFunctionText(name: string, suffix?: string): void;
}
