import { ScrollView, Pressable, StyleSheet, Text } from "react-native";
import { theme } from "../constants/theme";

export const LIBRARY_FILTERS = [
  { value: "all", label: "All" },
  { value: "reading", label: "Currently reading" },
  { value: "read", label: "Read" },
  { value: "want_to_read", label: "Want to read" },
  { value: "owned", label: "Owned" },
  { value: "not_owned", label: "Not owned" },
];

export default function StatusChips({
  selectedValue,
  onSelect,
  options = LIBRARY_FILTERS,
  disabled = false,
}) {
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      horizontal
      showsHorizontalScrollIndicator={false}
    >
      {options.map((option) => {
        const selected = option.value === selectedValue;

        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected, disabled }}
            disabled={disabled}
            key={option.value}
            onPress={() => onSelect(option.value)}
            style={({ pressed }) => [
              styles.chip,
              selected && styles.selectedChip,
              disabled && styles.disabledChip,
              pressed && !disabled && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.label,
                selected && styles.selectedLabel,
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: theme.spacing.medium,
    paddingRight: theme.spacing.medium,
  },
  chip: {
    alignItems: "center",
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.round,
    justifyContent: "center",
    marginRight: theme.spacing.small,
    minHeight: 40,
    paddingHorizontal: theme.spacing.medium,
  },
  selectedChip: {
    backgroundColor: theme.colors.primary,
  },
  disabledChip: {
    opacity: 0.6,
  },
  label: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
    fontWeight: "600",
  },
  selectedLabel: {
    color: theme.colors.surface,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
});
