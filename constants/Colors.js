import { theme } from "./theme";

const colors = {
  text: theme.colors.textSecondary,
  title: theme.colors.text,
  background: theme.colors.background,
  navBackground: theme.colors.surface,
  iconColor: theme.colors.textMuted,
  iconColorFocused: theme.colors.primary,
  uiBackground: theme.colors.surface,
};

export const Colors = {
  primary: theme.colors.primary,
  warning: theme.colors.danger,
  dark: colors,
  light: colors,
};
