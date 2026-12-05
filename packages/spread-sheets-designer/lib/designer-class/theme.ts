import type { Designer } from "../designer.ts";
import React from "react";
import { ConfigProvider, type ThemeConfig } from "antd";
import type { DesignerConfigProviderTheme } from "../config-provider-theme.ts";
import { defaultTheme } from "../theme-default.ts";
import { themeToCss } from "../resolve.ts";
import { DesignerApp } from "../app.tsx";
import { compactDesignerTheme } from "./compact-theme.ts";
import { designerPrivateState } from "./private-state.ts";

export function designerRenderApp(designer: Designer, theme?: DesignerConfigProviderTheme): void {
  const state = designerPrivateState(designer);
  // Keep Ant Design's theme context mounted even when no override is set.
  // Changing between an absent and a present theme can remount its children.
  // The structural public contract accepts ThemeConfig without importing UI peer types;
  // narrow to the peer type only at this internal handoff to ConfigProvider.
  state.root.render(
    React.createElement(ConfigProvider, { theme: (theme as ThemeConfig | undefined) ?? compactDesignerTheme },
      React.createElement(DesignerApp, { designer: designer }),
    ),
  );
}

export function designerApplyThemeToHost(designer: Designer): void {
  const state = designerPrivateState(designer);
  // Retain explicit historical host overrides for custom extensions only.
  // Built-in React surfaces consume ConfigProvider tokens, not this palette.
  const css = themeToCss(state.theme);
  const defaults = themeToCss(defaultTheme);
  for (const [key, defaultValue] of Object.entries(defaults)) {
    const value = css[key];
    if (!value || value === defaultValue) designer.host.style.removeProperty(key);
    else designer.host.style.setProperty(key, value);
  }
  designer.host.dataset.theme =
    state.theme.colorBackground === "#1f1f1f" ||
    state.theme.colorBackground === "#252526"
      ? "dark"
      : "light";
}
