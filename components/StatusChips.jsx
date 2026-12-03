import { ScrollView, Pressable, StyleSheet, Text } from "react-native";
import { theme } from "../constants/theme";

export const LIBRARY_FILTERS = [
  { value: "all", label: "All" },
  { value: "reading", label: "Reading" },
  { value: "read", label: "Read" },
  { value: "want_to_read", label: "Want to read" },
  { value: "owned", label: "Owned" },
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
            style={[
              styles.chip,
              selected && styles.selectedChip,
              disabled && styles.disabledChip,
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
    paddingBottom: 14,
    paddingRight: 20,
  },
  chip: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.borderStrong,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: "center",
    marginRight: 8,
    minHeight: 38,
    paddingHorizontal: 14,
  },
  selectedChip: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  disabledChip: {
    opacity: 0.6,
  },
  label: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    fontWeight: "600",
  },
  selectedLabel: {
    color: theme.colors.surface,
  },
});
