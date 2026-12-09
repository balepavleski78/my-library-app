import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { theme } from "../constants/theme";

export default function AppButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  icon,
  variant = "primary",
}) {
  const isLight = variant === "secondary" || variant === "outline";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        pressed && styles.pressed,
        (disabled || loading) && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isLight ? theme.colors.primary : theme.colors.surface} />
      ) : (
        <>
          {icon ? (
            <Ionicons
              color={isLight ? theme.colors.primary : theme.colors.surface}
              name={icon}
              size={19}
            />
          ) : null}
          <Text style={[styles.title, isLight && styles.lightTitle]}>
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    borderRadius: theme.radius.round,
    flexDirection: "row",
    gap: 7,
    justifyContent: "center",
    minHeight: 48,
    paddingHorizontal: 20,
  },
  primary: {
    backgroundColor: theme.colors.primary,
  },
  secondary: {
    backgroundColor: theme.colors.primarySurface,
  },
  outline: {
    backgroundColor: "transparent",
    borderColor: theme.colors.borderStrong,
    borderWidth: theme.borders.width,
  },
  danger: {
    backgroundColor: theme.colors.danger,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.6,
  },
  title: {
    color: theme.colors.surface,
    fontSize: theme.typography.body,
    fontWeight: "600",
  },
  lightTitle: {
    color: theme.colors.primaryDark,
  },
});
