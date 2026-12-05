import type { Designer } from '../designer.ts';
import type { CommandState, ICommand, IDesignerConfig } from '../types.ts';
import { DefaultConfig, resolveRibbon } from '../config.ts';
import { mergeConfig } from '../config-merge.ts';
import { designerPrivateState } from './private-state.ts';

export function designerSetConfig(
  designer: Designer,
  config: IDesignerConfig,
): void {
  const state = designerPrivateState(designer);
  state.config = mergeConfig(DefaultConfig, config);
  const tabs = resolveRibbon(state.config).panels;
  if (!tabs.some((tab) => tab.id === designer.activeTab))
    designer.activeTab = tabs[0]?.id ?? 'home';
  state.updateGlobalCommands();
  designer.invalidate();
}

export function designerGetCommand(
  designer: Designer,
  commandName?: string,
): ICommand | Record<string, ICommand> | undefined {
  const state = designerPrivateState(designer);
  const map = state.config.commandMap ?? {};
  if (!commandName) return map;
  return map[commandName] ?? DefaultConfig.commandMap?.[commandName];
}

export function designerSetCommandState(
  designer: Designer,
  commandName: string,
  state: CommandState,
): void {
  // A named lookup returns the command, not the entire map; _state is an
  // internal override slot absent from the public ICommand contract. Keep mutating
  // the returned command rather than changing the public getCommand signature.
  const command = designer.getCommand(commandName) as
    (ICommand & { _state?: CommandState }) | undefined;
  if (command) command._state = state;
  designer.invalidate();
}
